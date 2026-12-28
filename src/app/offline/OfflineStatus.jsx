import { useSyncExternalStore } from 'react'
import { Download, CircleCheck, WifiOff } from 'lucide-react'
import { subscribe, snapshot, install } from './service'

export default function OfflineStatus() {
  const { online, status, prompt, update, installFailed } = useSyncExternalStore(subscribe,snapshot)
  if (!import.meta.env.PROD) return null
  const ready = status === 'ready'
  return <div className="flex flex-wrap gap-3 items-center text-sm">
    <span role="status" className="flex gap-2 items-center">
      {!online ? <WifiOff size={17}/> : ready && <CircleCheck size={17} className="text-green-800"/>}
      {ready ? online ? 'Ready offline' : 'Working offline'
        : status === 'preparing' ? 'Preparing offline access…' : 'Offline access unavailable'}
    </span>
    {prompt && ready && <button className="flex items-center gap-2 rounded-lg border-2 px-3 py-2 bg-white font-bold hover:bg-amber-100"
      onClick={install}><Download size={16}/> Install app</button>}
    {installFailed && <span role="alert">Try installing from the browser menu.</span>}
    {update && <span>Update ready. Finish your work, then close all ExamLab windows and reopen.</span>}
  </div>
}
