{
  const field = document.querySelector('.field')
  const plane = field.querySelector('div')
  const control = field.querySelector('button')
  const track = field.querySelector('.ascent')
  const point = field.querySelector('circle')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const summit = [point.getAttribute("cx"), point.getAttribute("cy")]
  let length
  let visible = false, paused = false, frame = 0, last = 0, elapsed = 0
  let x = 0, y = 0, tx = 0, ty = 0

  // Intersect a moving horizontal plane with each grid strip. Keeping paths
  // inside the original paint order lets nearer slopes hide the far side.
  const svg = plane.querySelector('svg')
  const rows = [...svg.querySelectorAll('polygon')]
  const strips = [...svg.querySelectorAll('.contours')]
  let terrain, timer, startTime, level = 232, target = null, sweep = false
  const trails = [[0,2.6,1],[9,1.8,.66],[18,1.35,.4],[27,1,.22]]
  function prepare() {
    const z = svg.dataset.heights.split(',').map(Number)
    const n = rows.length+1
    const vertices = z.map((h,i) => {
      const row = Math.floor(i/n), col = i%n
      const p = row===n-1 ? rows[row-1].points.getItem(2*n-1-col) : rows[row].points.getItem(col)
      return [p.x,p.y,h/10]
    })
    terrain = strips.map((strip,i) => {
      const cells = []
      for(let j=0;j<n-1;j++){
        const k=i*n+j
        const corners=[vertices[k],vertices[k+1],vertices[k+n+1],vertices[k+n]]
        const heights=corners.map(v=>v[2])
        cells.push({corners,low:Math.min(...heights),high:Math.max(...heights)})
      }
      const paths=trails.map(([,width,opacity])=>{
        const path=document.createElementNS(svg.namespaceURI,'path')
        path.setAttribute('stroke-width',width)
        path.setAttribute('opacity',opacity)
        strip.append(path)
        return path
      })
      const min=Math.min(...cells.map(c=>c.low))
      const max=Math.max(...cells.map(c=>c.high))
      return {cells,paths,min,max}
    })
  }
  function contour(height) {
    if (!terrain) prepare()
    for (const {cells,paths,min,max} of terrain) {
      for(let t=0;t<trails.length;t++){
        const h=height+trails[t][0]
        let d=''
        if(h>=min && h<max) for(const {corners,low,high} of cells){
          if(h<low || h>=high) continue
          let move=true
          for(let k=0;k<4;k++){
            const a=corners[k], b=corners[(k+1)%4]
            if((a[2]>h)===(b[2]>h)) continue
            const f=(h-a[2])/(b[2]-a[2])
            d+=(move?'M':'L')+(a[0]+f*(b[0]-a[0])).toFixed(2)+' '+(a[1]+f*(b[1]-a[1])).toFixed(2)
            move=!move
          }
        }
        const path=paths[t]
        if(d)path.setAttribute('d',d)
        else if(path.hasAttribute('d'))path.removeAttribute('d')
      }
    }
  }
  function schedule(delay) {
    clearTimeout(timer)
    timer=setTimeout(()=>{
      if(!field.classList.contains('running') || target!==null)return
      level=232
      startTime=elapsed
      sweep=true
      if(!frame)sync()
    },delay)
  }
  function scan(dt) {
    if(target!==null){
      level+=(target-level)*(1-Math.exp(-dt/110))
      contour(level)
      return Math.abs(target-level)>.1
    }
    if(!sweep)return false
    const t=Math.min(1,(elapsed-startTime)/3800)
    level=232-350*t
    contour(level)
    if(t===1){
      sweep=false
      schedule(7200)
    }
    return sweep
  }
  function scrub(e) {
    if(!field.classList.contains('running'))return
    const r=plane.getBoundingClientRect()
    target=Math.max(-48,Math.min(218,245-315*(e.clientY-r.top)/r.height))
    clearTimeout(timer)
    if(!frame)sync()
  }
  function release(){
    tx=ty=0
    if(target!==null){
      target=null
      startTime=elapsed-(232-level)*3800/350
      sweep=true
    }
    if(!frame)sync()
  }
  plane.onpointermove=scrub
  plane.onpointerdown=scrub
  plane.onpointerleave=release
  plane.onpointercancel=release
  plane.onpointerup=e=>{if(e.pointerType!=='mouse')release()}

  function place(t) {
    length ??= track.getTotalLength()
    const p = track.getPointAtLength(length * t)
    point.setAttribute('cx', p.x)
    point.setAttribute('cy', p.y)
  }
  function tick(now) {
    const dt = last ? Math.min(64, now - last) : 0
    elapsed += dt
    last = now
    if (elapsed < 2400) {
      const t = Math.max(0, Math.min(1, (elapsed - 450) / 1800))
      place(t * t * (3 - 2 * t))
    }
    const gain = 1 - Math.exp(-dt / 145)
    x += (tx - x) * gain
    y += (ty - y) * gain
    plane.style.transform = 'perspective(1000px) rotateX('+y+'deg) rotateY('+x+'deg)'
    frame = scan(dt) || elapsed < 2400 || Math.abs(tx-x)+Math.abs(ty-y) > .005 ? requestAnimationFrame(tick) : 0
  }
  function sync() {
    cancelAnimationFrame(frame)
    last = frame = 0
    control.hidden = reduced.matches
    const run = visible && !document.hidden && !paused && !reduced.matches
    field.classList.toggle('running', run)
    if(!run) {
      clearTimeout(timer)
      if(target!==null){
        target=null
        startTime=elapsed-(232-level)*3800/350
        sweep=true
      }
    }
    if(run && !sweep && target===null) schedule(elapsed<2400 ? 2050 : 7200)
    if (reduced.matches) {
      sweep=false
      target=null
      if(terrain)contour(232)
      plane.style.transform = ''
      point.setAttribute('cx', summit[0])
      point.setAttribute('cy', summit[1])
      elapsed = 2400
    } else if (run) frame = requestAnimationFrame(tick)
  }
  field.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !field.classList.contains('running')) return
    const r = field.getBoundingClientRect()
    tx = ((e.clientX-r.left)/r.width-.5)*8
    ty = (.5-(e.clientY-r.top)/r.height)*6
    if (!frame) sync()
  })
  field.onpointerleave = () => { tx = ty = 0; if (!frame) sync() }
  control.onclick = () => {
    paused = !paused
    control.textContent = paused ? '▷' : 'Ⅱ'
    control.setAttribute('aria-label',(paused?'Resume':'Pause')+' scalar field animation')
    sync()
  }
  reduced.onchange = sync
  document.addEventListener('visibilitychange', sync)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(field)
  field.querySelectorAll('.slice').forEach((row,i) => row.style.animationDelay = i*48+'ms')
  field.classList.add('ready')
}
