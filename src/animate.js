import {grid} from './field'
{
  const field = document.querySelector('.field')
  const plane = field.querySelector('div')
  const control = field.querySelector('button')
  const track = field.querySelector('.ascent')
  const point = field.querySelector('circle')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let summit = [point.cx.baseVal.value, point.cy.baseVal.value]
  let length
  let visible = false, paused = false, frame = 0, last = 0, elapsed = 0
  let x = 0, y = 0, tx = 0, ty = 0

  const svg = field.querySelector('svg')
  const launch = field.querySelector('.launch')
  const trace = field.querySelector('.trace')
  const output = field.querySelector('output')
  let trial = 0, mesh, exploring = false
  launch.hidden = false
  const preview = track.cloneNode()
  preview.removeAttribute('class')
  preview.setAttribute('stroke','var(--accent)')
  preview.setAttribute('stroke-width','2')
  preview.setAttribute('stroke-dasharray','3 5')
  preview.setAttribute('d','')
  svg.insertBefore(preview,trace)
  function climb(event, hint=false) {
    mesh ??= grid().flat()
    const size = Math.sqrt(mesh.length)
    let index
    if (event) {
      const cursor = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse())
      let distance = Infinity
      // Prefer the foreground vertex where projected samples overlap.
      mesh.forEach(([x,y],i) => {
        const d = (cursor.x-x)**2 + (cursor.y-y)**2
        if (d <= distance) { distance = d; index = i }
      })
    } else {
      index = [36*size+4, 38*size+30, 8*size+36, 16*size+12][trial++ % 4]
    }
    const route = [mesh[index]]
    while (true) {
      let next = index
      for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) {
        const col = index%size + dx
        const i = index + dy*size + dx
        if (col>=0 && col<size && mesh[i]?.[2] > mesh[next][2]) next = i
      }
      if (next === index) break
      index = next
      route.push(mesh[index])
    }
    const path = 'M'+route.map(([x,y])=>x+','+y).join('L')
    preview.setAttribute('d',hint ? path : '')
    if (hint) return
    summit = mesh[index]
    exploring = true
    track.setAttribute('d',path)
    trace.setAttribute('d',path)
    trace.style.animation = 'none'
    length = undefined
    launch.textContent = 'Try another start ↗'
    const steps = route.length-1
    output.textContent = steps+' steps · z '+route[0][2].toFixed(1)+' → '+summit[2].toFixed(1)
    elapsed = reduced.matches || paused || !steps ? 2400 : 450
    place(elapsed===2400 ? 1 : 0)
    sync()
  }
  svg.addEventListener('click',climb)
  svg.onpointermove = e => {
    if (e.pointerType === 'mouse' && elapsed >= 2400 && !paused) climb(e,true)
  }
  svg.onpointerleave = () => preview.setAttribute('d','')
  launch.onclick = () => climb()
  function place(t) {
    length ??= track.getTotalLength()
    if (exploring) trace.style.strokeDashoffset = String(1-t)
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
    frame = elapsed < 2400 || Math.abs(tx-x)+Math.abs(ty-y) > .005 ? requestAnimationFrame(tick) : 0
  }
  function sync() {
    cancelAnimationFrame(frame)
    last = frame = 0
    control.hidden = reduced.matches
    const run = visible && !document.hidden && !paused && !reduced.matches
    field.classList.toggle('running', run)
    if (reduced.matches) {
      plane.style.transform = ''
      if (exploring) trace.style.strokeDashoffset = '0'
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
