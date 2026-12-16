import {drawField} from '../field'
export function getStaticPaths(){
  return ['light','dark'].map(theme=>({params:{theme}}))
}
import type {APIRoute} from 'astro'
export const GET:APIRoute=({params})=>{
  const [ink,paper,red]=params.theme==='light'?['#191a19','#f9f9f6','#f1421c']:['#f7f6f1','#181918','#ff613f']
  return new Response(drawField(ink,paper,red),{headers:{'Content-Type':'image/svg+xml'}})
}
