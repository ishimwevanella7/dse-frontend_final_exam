import { useMemo, useState } from 'react'
import { Stat, Empty, inputCls, btnPrimary } from '../components/ui'
import { LOTS, history } from '../data'
import { dayStr, fmtTime, downloadCsv } from '../utils'

export default function Reports({ sessions, slots }) {
  const [from, setFrom] = useState(dayStr(-7))
  const [to, setTo] = useState(dayStr(0))
  const [lot, setLot] = useState(LOTS[0])
  const [q, setQ] = useState('')

  const base = useMemo(() => {
    const live = sessions.map((s) => ({ ticket: s.ticket, plate: s.plate, type: s.type, slot: s.slot, lot: LOTS[0], date: dayStr(0), entry: fmtTime(s.entry), exit: '—', status: 'Active' }))
    return [...live, ...history].filter((r) => r.lot === lot && r.date >= from && r.date <= to)
  }, [sessions, lot, from, to])
  const rows = base.filter((r) => `${r.plate} ${r.ticket} ${r.slot}`.toLowerCase().includes(q.trim().toLowerCase()))

  const main = lot === LOTS[0]
  const capacity = main ? slots.length : 12
  const occupied = main ? slots.filter((s) => s.status === 'occupied').length : base.filter((r) => r.status === 'Active').length
  const reserved = main ? slots.filter((s) => s.status === 'reserved').length : 0
  const active = base.filter((r) => r.status === 'Active').length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-sm text-slate-500">Sessions and occupancy (mock data).</p>
        </div>
        <button className={btnPrimary} disabled={!rows.length} onClick={() => downloadCsv(rows)}>Export CSV</button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">From<input type="date" className={`${inputCls} mt-1`} value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm font-semibold">To<input type="date" className={`${inputCls} mt-1`} value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
        <label className="text-sm font-semibold">Parking lot
          <select className={`${inputCls} mt-1`} value={lot} onChange={(e) => setLot(e.target.value)}>{LOTS.map((l) => <option key={l}>{l}</option>)}</select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Total sessions" value={base.length} />
        <Stat label="Active sessions" value={active} tone="text-brand" />
        <Stat label="Available spaces" value={capacity - occupied - reserved} tone="text-green-600" />
        <Stat label="Occupied spaces" value={occupied} tone="text-red-600" />
        <Stat label="Occupancy" value={`${Math.round((occupied / capacity) * 100)}%`} />
      </div>

      <input aria-label="Search report" className={inputCls} placeholder="Search plate, ticket or slot" value={q} onChange={(e) => setQ(e.target.value)} />

      {rows.length === 0 ? (
        <Empty title="No records match" text="Change the date range, parking lot or search to see sessions." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Ticket', 'Plate', 'Type', 'Slot', 'Date', 'Entry', 'Exit', 'Status'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.ticket} className="border-t border-slate-100">
                  <td className="px-3 py-2">{r.ticket}</td><td className="px-3 font-semibold">{r.plate}</td><td className="px-3">{r.type}</td><td className="px-3">{r.slot}</td>
                  <td className="px-3">{r.date}</td><td className="px-3">{r.entry}</td><td className="px-3">{r.exit}</td>
                  <td className="px-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
