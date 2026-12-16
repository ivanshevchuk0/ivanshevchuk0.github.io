const root = document.documentElement
try {root.dataset.theme=localStorage.theme || ''} catch {}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelector('#theme').onclick=()=>{
    const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches
    root.dataset.theme=dark?'light':'dark'
    try {localStorage.theme=root.dataset.theme} catch {}
  }
})

document.addEventListener('DOMContentLoaded', () => {
  const chart = document.querySelector('.chart')
  if (!chart) return
  const output = chart.querySelector('output')
  const hint = output.textContent
  let pinned
  function show(row = pinned) {
    output.textContent = row ? row.querySelector('.delta').textContent : hint
  }
  for (const row of chart.querySelectorAll('.bars')) {
    const button = row.querySelector('button')
    row.onmouseenter = button.onfocus = () => show(row)
    row.onmouseleave = button.onblur = () => show()
    button.onclick = () => {
      pinned?.querySelector('button').setAttribute('aria-pressed', 'false')
      pinned = pinned === row ? undefined : row
      button.setAttribute('aria-pressed', String(Boolean(pinned)))
      show()
    }
  }
  const controls = chart.querySelector('.workers')
  if (!controls) return
  const times = JSON.parse(controls.dataset.times)
  const rows = [...chart.querySelectorAll('.bars')]
  const caption = chart.querySelector('figcaption')
  const original = caption.textContent
  controls.hidden = false
  for (const choice of controls.querySelectorAll('button')) {
    choice.onclick = () => {
      const workers = choice.textContent
      const pairs = times[workers]
      const max = Math.max(...pairs.flat())
      controls.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false')
      choice.setAttribute('aria-pressed','true')
      caption.textContent = original.replace('16 workers',workers==='1'?'1 worker':workers+' workers')
      rows.forEach((row,i) => {
        const [a,b] = pairs[i]
        const button = row.querySelector('button')
        const delta = 'Heap · '+Math.abs(a-b).toFixed(2)+' ms '+(b>a?'slower':'faster')+' ('+Math.abs(100-b/a*100).toFixed(1)+'%)'
        row.querySelector('.delta').textContent = button.textContent+' · '+delta
        button.setAttribute('aria-label',button.textContent+' · Scan '+a.toFixed(2)+' ms, Min-heap '+b.toFixed(2)+' ms. '+delta)
        row.querySelectorAll('i').forEach((bar,j) => {
          bar.style.width = pairs[i][j]/max*100+'%'
          bar.nextElementSibling.textContent = pairs[i][j].toFixed(2)
        })
      })
      const fastest = Math.min(...pairs.flat())
      const best = pairs.findIndex(pair=>pair.includes(fastest))
      show()
      if (!pinned) output.textContent = 'Fastest · '+rows[best].querySelector('button').textContent+' partitions · '+fastest.toFixed(2)+' ms'
    }
  }
})
