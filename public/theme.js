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
})
