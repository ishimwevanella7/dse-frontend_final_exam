import { useState } from 'react'
import { btnPrimary } from '../components/ui'
import SlotGrid, { StatusFilter } from '../components/SlotGrid'

const TYPES = ['Car', 'Motorbike', 'Truck']

export default function Slots({ slots, selected, setSelected, onUse, canUse }) {
  const [type, setType] = useState('Car')
  const [status, setStatus] = useState('all')
  const ofType = slots.filter((s) => s.type === type)
  const list = status === 'all' ? ofType : ofType.filter((s) => s.status === status)
  const sel = slots.find((s) => s.id === selected)

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <p className="text-xs font-semibold text-brand">Live slot map</p>
        <h1 className="text-2xl font-bold">Zone A · Ground floor</h1>
        <p className="text-sm text-slate-500">{slots.filter((s) => s.status === 'available').length} available</p>
      </div>
      <div role="group" aria-label="Vehicle type" className="grid grid-cols-3 gap-2">
        {TYPES.map((t) => (
          <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className="min-h-11 rounded-lg border border-slate-300 bg-white text-sm font-semibold aria-pressed:border-brand aria-pressed:bg-blue-50 aria-pressed:text-brand">{t}</button>
        ))}
      </div>
      <StatusFilter value={status} onChange={setStatus} slots={ofType} />
      <SlotGrid slots={list} selected={selected} onSelect={setSelected} />
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold text-brand">Selected slot</p>
        {sel ? (
          <>
            <p className="mt-1 text-lg font-bold">{sel.id} · {sel.type}</p>
            {canUse && <button className={`${btnPrimary} mt-3 w-full`} onClick={() => onUse(sel.id)}>Use slot {sel.id}</button>}
          </>
        ) : <p className="mt-1 text-sm text-slate-500">Select an available slot to continue. Occupied and reserved slots cannot be selected.</p>}
      </div>
    </div>
  )
}
