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
<path class="trace" pathLength="1" stroke="${red}" stroke-width="3" d="M${section.map(xy).join('L')}"/>
<path class="ascent" stroke="none" d="M${track}"/>
<circle cx="${section[summit][0]}" cy="${section[summit][1]}" r="6" fill="${red}" stroke="none"/>
<g fill="${ink}" stroke="none" font-size="14" font-family="monospace"><text x="20" y="286">y</text><text x="570" y="295">x</text><text x="${peak[0]+10}" y="14">z</text></g>
</svg>`
}
