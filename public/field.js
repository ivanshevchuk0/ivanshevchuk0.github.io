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
