const listeners = new Set()
let state = { online:navigator.onLine, status:'preparing', prompt:null, update:false }

function change(patch) {
  state = { ...state, ...patch }
  listeners.forEach(listener => listener())
}

export const snapshot = () => state
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function install() {
  const prompt = state.prompt
  if (!prompt) return
  change({ prompt:null })
  try { await prompt.prompt() }
  catch { change({ installFailed:true }) }
}

async function register() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    change({ status:'unavailable' })
    return
  }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', { scope:'./' })
    function watch() {
      const worker = registration.installing
      if (!worker) return
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && registration.active) change({ update:true })
        if (worker.state === 'redundant' && !registration.active) change({ status:'unavailable' })
      })
    }
    if (registration.waiting && registration.active) change({ update:true })
    registration.addEventListener('updatefound',watch)
    watch()
    await navigator.serviceWorker.ready
    change({ status:'ready' })
  } catch {
    change({ status:'unavailable' })
  }
}

// Register once, independent of dashboard mounts and the current practice route.
if (import.meta.env.PROD) {
  window.addEventListener('online',() => {
    change({ online:true })
    if (state.status === 'unavailable') register()
  })
  window.addEventListener('offline',() => change({ online:false }))
  window.addEventListener('beforeinstallprompt',event => {
    event.preventDefault()
    change({ prompt:event, installFailed:false })
  })
  window.addEventListener('appinstalled',() => change({ prompt:null, installFailed:false }))
  register()
}
