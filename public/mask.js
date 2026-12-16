{
  const lab = document.querySelector('.lab')
  const canvas = lab.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const [gap, filter] = lab.querySelectorAll('input')
  const buttons = [...lab.querySelectorAll('button')]
  const counts = lab.querySelectorAll('dd')
  const mask = new Uint8Array(10000)
  const expanded = new Uint8Array(10000)
  const temp = new Uint16Array(10000)
  const alpha = new Uint8Array(10000)
  const kernel = [1,4,6,4,1]
  let cursorX=50,cursorY=50
  let mode = 0, pending = false, previous

  function square(x,y,size) {
    for(let i=Math.max(y,0);i<Math.min(100,y+size);i++)
      mask.fill(255,i*100+Math.max(0,x),i*100+Math.min(100,x+size))
  }
  // Two 3x3 dilations followed by the separable 5x5 Gaussian, reflect-101 border.
  const reflect = i => i<0 ? -i : i>99 ? 198-i : i
  function soften() {
    expanded.fill(0)
    for(let i=0;i<mask.length;i++) if(mask[i]) {
      const x=i%100, y=Math.floor(i/100)
      for(let j=Math.max(0,y-2);j<=Math.min(99,y+2);j++)
        expanded.fill(255,j*100+Math.max(0,x-2),j*100+Math.min(100,x+3))
    }
    for(let i=0;i<10000;i++){
      const x=i%100
      let sum=0
      for(let k=0;k<5;k++) sum+=kernel[k]*expanded[i-x+reflect(x+k-2)]
      temp[i]=sum
    }
    for(let i=0;i<10000;i++){
      let sum=0
      for(let k=0;k<5;k++) sum+=kernel[k]*temp[100*reflect(Math.floor(i/100)+k-2)+i%100]
      alpha[i]=Math.round(sum/256)
    }
  }
  function render(){
    pending=false
    if(mode!==3) mask.fill(0)
    if(mode===0){
      const offset=Math.floor((80-gap.valueAsNumber)/2)
      square(offset,45,10)
      square(offset+10+gap.valueAsNumber,45,10)
    }
    if(mode===1) square(45,45,10)
    if(mode===2) for(let i=0;i<100;i++) mask[i*101]=255
    if(filter.checked) soften()
    else alpha.set(mask)
    const style=getComputedStyle(lab)
    const color=key=>style.getPropertyValue('--'+key).trim()
    ctx.fillStyle=color('paper')
    ctx.fillRect(0,0,500,500)
    ctx.fillStyle=color('line')
    for(let i=0;i<=500;i+=25){ctx.fillRect(i,0,1,500);ctx.fillRect(0,i,500,1)}
    let left=100,right=-1,top=100,bottom=-1,input=0,active=0
    ctx.fillStyle=color('ink')
    for(let i=0;i<10000;i++){
      if(mask[i])input++
      if(!alpha[i])continue
      const x=i%100,y=Math.floor(i/100)
      active++
      left=Math.min(x,left);right=Math.max(x,right)
      top=Math.min(y,top);bottom=Math.max(y,bottom)
      ctx.globalAlpha=alpha[i]/255
      ctx.fillRect(x*5,y*5,5,5)
    }
    ctx.globalAlpha=1
    const width=right-left+1,height=bottom-top+1
    const area=active?width*height:0
    if(active){
      ctx.strokeStyle=ctx.fillStyle=color('red')
      ctx.globalAlpha=.1
      ctx.fillRect(left*5,top*5,width*5,height*5)
      ctx.globalAlpha=1
      ctx.lineWidth=3
      ctx.strokeRect(left*5+1.5,top*5+1.5,width*5-3,height*5-3)
    }
    if(canvas.matches(':focus-visible')){
      ctx.strokeStyle=color('accent')
      ctx.lineWidth=2
      ctx.strokeRect(cursorX*5-6,cursorY*5-6,17,17)
    }
    ;[input,active,area].forEach((v,i)=>counts[i].textContent=v.toLocaleString('en-US'))
    lab.querySelector('output').textContent=(area/100).toFixed(2)+'% of frame blended'
  }
  function update(){
    if(!pending)requestAnimationFrame(render)
    pending=true
  }
  function select(index){
    mode=index
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    canvas.style.touchAction=index===3?'none':'pan-y'
    gap.disabled=index!==0
    if(index===3)mask.fill(0)
    lab.querySelector('p').textContent=[
      'Move the squares apart or select Draw to paint.',
      'Now try Diagonal. Both masks contain 100 pixels.',
      'Just 100 pixels span the entire frame.',
      'Draw more strokes. Select Draw again to clear.'
    ][index]
    update()
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i))
  gap.oninput=filter.onchange=update
  function paint(e){
    const r=canvas.getBoundingClientRect()
    const pos=v=>Math.max(0,Math.min(99,Math.floor(v*100)))
    const x=pos((e.clientX-r.left)/r.width),y=pos((e.clientY-r.top)/r.height)
    const [a,b]=previous||[x,y]
    const n=Math.max(1,Math.abs(x-a),Math.abs(y-b))
    for(let i=1;i<=n;i++)square(Math.round(a+(x-a)*i/n)-1,Math.round(b+(y-b)*i/n)-1,3)
    previous=[x,y]
    update()
  }
  canvas.onfocus=canvas.onblur=update
  canvas.onkeydown=e=>{
    const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
    if(e.key===' '){
      if(mode!==3)select(3)
      square(cursorX-1,cursorY-1,3)
    }else if(moves[e.key]){
      const [x,y]=moves[e.key]
      cursorX=Math.min(99,Math.max(0,cursorX+x))
      cursorY=Math.min(99,Math.max(0,cursorY+y))
    }else return
    e.preventDefault()
    update()
  }
  canvas.onpointerdown=e=>{
    if(e.pointerType==='touch' && mode!==3)return
    if(!e.isPrimary||e.button!==0)return
    if(mode!==3)select(3)
    canvas.setPointerCapture(e.pointerId)
    previous=null
    paint(e)
  }
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))paint(e)}
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  matchMedia('(prefers-color-scheme: dark)').onchange=update
  lab.hidden=false
  render()
}
