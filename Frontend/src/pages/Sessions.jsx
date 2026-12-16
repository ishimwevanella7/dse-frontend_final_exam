import { useState } from 'react'
import { Empty, inputCls } from '../components/ui'
import { fmtTime, duration } from '../utils'

export default function Sessions({ sessions }) {
  const [q, setQ] = useState('')
  const list = sessions.filter((s) => `${s.plate} ${s.ticket}`.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Active sessions</h1>
        <p className="text-sm text-slate-500">{sessions.length} active sessions · latest entry first</p>
      </div>
      <input aria-label="Search by plate or ticket" className={inputCls} placeholder="Search by plate or ticket" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length === 0 ? (
        <Empty title="No active sessions found" text={q ? 'Try a different plate or ticket number.' : 'Register a vehicle to start a session.'} />
      ) : (
        <ul className="space-y-3">
          {list.map((s) => (
            <li key={s.ticket} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              {s.photo ? <img src={s.photo} alt={`Vehicle ${s.plate}`} className="h-14 w-20 rounded-lg object-cover" /> : <div className="grid h-14 w-20 place-items-center rounded-lg bg-slate-100 text-xl" aria-hidden>🚗</div>}
              <div className="min-w-0 flex-1">
                <p className="font-bold">{s.plate}</p>
                <p className="text-xs text-slate-500">{s.ticket} · {s.type} · Slot {s.slot}</p>
                <p className="text-xs text-slate-500">Entered {fmtTime(s.entry)}</p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">{s.status}</span>
                <p className="mt-1 text-xs text-slate-500">{duration(s.entry)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
