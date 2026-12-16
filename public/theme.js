const root = document.documentElement
try {root.dataset.theme=localStorage.theme || ''} catch {}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelector('#theme').onclick=()=>{
    const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches
    root.dataset.theme=dark?'light':'dark'
    try {localStorage.theme=root.dataset.theme} catch {}
  }
})
