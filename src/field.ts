// Rasterize the projected cells back to front, just like the wireframe.
// Each character shades a patch according to its slope and elevation.
function asciiField(points:number[][][]){
  const ramp='.:;+-=ox%#@'
  const grid=Array.from({length:45},()=>Array<string>(100).fill(' '))
  for(let i=1;i<points.length;i++)for(let j=1;j<points.length;j++){
    const a=points[i-1][j-1],b=points[i-1][j],c=points[i][j],d=points[i][j-1]
    const dx=(b[2]-a[2]+c[2]-d[2])/18,dy=(d[2]-a[2]+c[2]-b[2])/18
    const light=(dx-dy+.5)/Math.hypot(dx,dy,1)
    const shade=Math.round(4.5-3*light+a[2]/65)
    const glyph=ramp[Math.max(0,Math.min(ramp.length-1,shade))]
    const corners=[a,b,c,d]
    const ys=corners.map(v=>v[1])
    for(let y=Math.ceil((Math.min(...ys)-5)/10)*10+5;y<Math.max(...ys);y+=10){
      const cuts:number[]=[]
      corners.forEach((v,k)=>{
        const w=corners[(k+1)%4]
        if((v[1]>y)!==(w[1]>y))cuts.push(v[0]+(w[0]-v[0])*(y-v[1])/(w[1]-v[1]))
      })
      for(let x=Math.ceil((Math.min(...cuts)-3)/6);6*x+3<Math.max(...cuts);x++)grid[(y-5)/10][x]=glyph
    }
  }
  const lines=grid.map((row,i)=>{
    const line=row.join(''),text=line.trim()
    return text ? `<text x="${line.indexOf(text)*6}" y="${10*i+9}" textLength="${text.length*6}" lengthAdjust="spacingAndGlyphs">${text.replaceAll(' ','&#160;')}</text>` : ''
  }).join('')
  return `<defs><clipPath id="lens"><path/></clipPath></defs>
<g class="ascii" display="none" stroke="none" fill="var(--ink)" font-family="monospace" font-size="10" letter-spacing="0" style="white-space:pre">
<rect width="600" height="455" fill="var(--paper)"/>${lines}</g>`
}

export function drawField(ink:string,paper:string,red:string){
  const n=44
  const points=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>{
    const x=j/n*2-1,y=i/n*2-1
    const peak=(u:number,v:number,w:number)=>Math.exp(-((x-u)**2+(y-v)**2)*w)
    const z=198*peak(.12,-.16,4.7)+75*peak(-.77,.25,8)-69*peak(.42,.52,8)+30*Math.sin(4*x-2*y)
    return [Math.round(300+148*x-131*y),Math.round(260+73*x+69*y-z),z]
  }))
  // Discrete ascent on the original orange transect, x = 25/22 - 1.
  const section=points.map(row=>row[25])
  const summit=section.reduce((best,p,i)=>p[2]>section[best][2]?i:best,0)
  let start=summit
  while(start<n && section[start+1][2]<section[start][2])start++
  const xy=(p:number[])=>p.slice(0,2).join(',')
  const peak=xy(points.flat().reduce((a,b)=>a[1]<b[1]?a:b))
  const track=section.slice(summit,start+1).reverse().map(xy).join('L')
  const rows=points.slice(1).map((row,i)=>{
    const polygon=[...points[i],...row.toReversed()].map(xy).join(' ')
    const lines=row.map((p,j)=>'M'+xy(points[i][j])+'L'+xy(p)).join('')
    return `<polygon fill="${paper}" points="${polygon}"/><path d="${lines}"/>${ink.startsWith('var(') ? '<g class="contours" stroke="var(--red)" stroke-linecap="round"></g>' : ''}`
  })
  const bands = rows.map((row,i) => (i%4===0 ? '<g class="slice">' : '') + row + (i%4===3 ? '</g>' : ''))
  // The drawing and the isolines use the same height samples, before projection.
  const heights=ink.startsWith('var(') ? 'data-heights="'+points.flat().map(p=>Math.round(p[2]*10)).join(',')+'"' : ''
  return `<svg ${heights} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 455" fill="none" stroke="${ink}">
<g opacity=".5" stroke-dasharray="3 5"><path d="M25 260 316 406 582 266M316 406v-72M25 260V112M582 266V117"/><path d="M${peak}V6 M${peak}H539"/></g>
<g stroke-width="1.05" stroke-linejoin="round">${bands.join('')}</g>
${heights ? asciiField(points) : ''}
<path class="trace" pathLength="1" stroke="${red}" stroke-width="3" d="M${section.map(xy).join('L')}"/>
<path class="ascent" stroke="none" d="M${track}"/>
<circle cx="${section[summit][0]}" cy="${section[summit][1]}" r="6" fill="${red}" stroke="none"/>
<g fill="${ink}" stroke="none" font-size="14" font-family="monospace"><text x="20" y="286">y</text><text x="570" y="295">x</text><text x="${peak[0]+10}" y="14">z</text></g>
</svg>`
}
