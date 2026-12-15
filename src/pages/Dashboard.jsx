import { useState } from 'react'
import { Stat, btnPrimary } from '../components/ui'
import SlotGrid, { StatusFilter } from '../components/SlotGrid'
import { canAccess } from '../access'
import { fmtTime, duration } from '../utils'

export default function Dashboard({ user, slots, sessions, go, onUseSlot }) {
  const [filter, setFilter] = useState('all')
  const canEnter = canAccess(user.role, 'entry')
  const shown = filter === 'all' ? slots : slots.filter((s) => s.status === filter)
  const c = (s) => slots.filter((x) => x.status === s).length
  const total = slots.length
  const pct = (n) => `${((n / total) * 100).toFixed(1).replace('.0', '')}%`
  const recent = sessions.slice(0, 3)
  const pts = [2, 3, 4, 5, 5.5, Math.max(c('occupied'), 1)]
  const line = pts.map((v, i) => `${i * 60 + 10},${110 - v * 12}`).join(' ')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand">Operations overview</p>
          <h1 className="text-2xl font-bold">Good morning, {user.name}</h1>
          <p className="text-sm text-slate-500">Track capacity and vehicle activity at Kigali City Market.</p>
        </div>
        {canEnter && <button className={btnPrimary} onClick={() => go('entry')}>Vehicle Entry</button>}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Total slots" value={total} note="Across Zone A" />
        <Stat label="Available" value={String(c('available')).padStart(2, '0')} tone="text-green-600" note={`${pct(c('available'))} of capacity`} />
        <Stat label="Occupied" value={String(c('occupied')).padStart(2, '0')} tone="text-red-600" note={`${pct(c('occupied'))} of capacity`} />
        <Stat label="Reserved" value={String(c('reserved')).padStart(2, '0')} tone="text-amber-600" note={`${pct(c('reserved'))} of capacity`} />
        <div className="col-span-2 lg:col-span-1"><Stat label="Active sessions" value={sessions.length} tone="text-brand" note="Vehicles parked now" /></div>
      </div>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-semibold">Parking slots</h2><p className="text-xs text-slate-500">Zone A · {slots.length} slots{canEnter ? ' · tap an available slot to register a vehicle' : ''}</p></div>
          <StatusFilter value={filter} onChange={setFilter} slots={slots} />
        </div>
        <SlotGrid slots={shown} cols="grid-cols-4 sm:grid-cols-6 lg:grid-cols-8" onSelect={canEnter ? onUseSlot : undefined} />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <h2 className="font-semibold">Occupancy trend</h2>
          <p className="text-xs text-slate-500">Occupied slots since opening</p>
          <svg viewBox="0 0 320 120" className="mt-3 h-40 w-full" role="img" aria-label="Occupancy trend line chart">
            {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="320" y1={110 - i * 36} y2={110 - i * 36} stroke="#e2e8f0" />)}
            <polyline points={line} fill="none" stroke="#2563eb" strokeWidth="2.5" />
          </svg>
          <div className="flex justify-between text-xs text-slate-400"><span>06:00</span><span>07:00</span><span>08:00</span><span>09:00</span></div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">Capacity breakdown</h2>
          <p className="mt-2 text-2xl font-bold">{c('occupied')} of {total} <span className="text-sm font-normal text-slate-500">slots occupied</span></p>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
            <div className="bg-green-500" style={{ width: `${(c('available') / total) * 100}%` }} />
            <div className="bg-red-400" style={{ width: `${(c('occupied') / total) * 100}%` }} />
            <div className="bg-amber-400" style={{ width: `${(c('reserved') / total) * 100}%` }} />
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            <li className="flex justify-between"><span>Available</span><b>{c('available')} slots</b></li>
            <li className="flex justify-between"><span>Occupied</span><b>{c('occupied')} slots</b></li>
            <li className="flex justify-between"><span>Reserved</span><b>{c('reserved')} slots</b></li>
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div><h2 className="font-semibold">Recent vehicle entries</h2><p className="text-xs text-slate-500">Latest active sessions at this lot</p></div>
          <button onClick={() => go('sessions')} className="text-sm font-semibold text-brand">All active sessions</button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs text-slate-500"><tr>{['Plate number', 'Ticket', 'Type', 'Slot', 'Entry time', 'Duration', 'Status'].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {recent.map((s) => (
                <tr key={s.ticket} className="border-t border-slate-100">
                  <td className="py-2.5 pr-3 font-semibold">{s.plate}</td><td className="pr-3">{s.ticket}</td><td className="pr-3">{s.type}</td>
                  <td className="pr-3">{s.slot}</td><td className="pr-3">{fmtTime(s.entry)}</td><td className="pr-3">{duration(s.entry)}</td>
                  <td><span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-brand">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
