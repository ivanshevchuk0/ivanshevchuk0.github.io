export function getStaticPaths(){
  return ['light','dark'].map(theme=>({params:{theme}}))
}
import type {APIRoute} from 'astro'
export const GET:APIRoute=({params})=>{
  const [ink,paper,red]=params.theme==='light'?['#191a19','#f9f9f6','#f1421c']:['#f7f6f1','#181918','#ff613f']
  const n=44
  const points=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>{
    const x=j/n*2-1,y=i/n*2-1
    const peak=(u:number,v:number,w:number)=>Math.exp(-((x-u)**2+(y-v)**2)*w)
    const z=198*peak(.12,-.16,4.7)+75*peak(-.77,.25,8)-69*peak(.42,.52,8)+30*Math.sin(4*x-2*y)
    return [Math.round(300+148*x-131*y),Math.round(260+73*x+69*y-z)]
  }))
  const peak=points.flat().reduce((a,b)=>a[1]<b[1]?a:b)
  const rows=points.slice(1).map((row,i)=>{
    const polygon=[...points[i],...row.toReversed()].join(' ')
    const lines=row.map((p,j)=>'M'+points[i][j]+'L'+p).join('')
    return `<polygon fill="${paper}" points="${polygon}"/><path d="${lines}"/>`
  })
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 455" fill="none" stroke="${ink}">
<g opacity=".5" stroke-dasharray="3 5"><path d="M25 260 316 406 582 266M316 406v-72M25 260V112M582 266V117"/><path d="M${peak}V6 M${peak}H539"/></g>
<g stroke-width="1.05" stroke-linejoin="round">${rows.join('')}</g>
<path stroke="${red}" stroke-width="3" d="M${points.map(r=>r[25]).join('L')}"/>
<circle cx="${peak[0]}" cy="${peak[1]}" r="6" fill="${red}" stroke="none"/>
<g fill="${ink}" stroke="none" font-size="14" font-family="monospace"><text x="20" y="286">y</text><text x="570" y="295">x</text><text x="${peak[0]+10}" y="14">z</text></g>
</svg>`,{headers:{'Content-Type':'image/svg+xml'}})
}
