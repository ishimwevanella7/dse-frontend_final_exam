import { slotTone } from './ui'

export const STATUS_FILTERS = ['all', 'available', 'occupied']

export function StatusFilter({ value, onChange, slots }) {
  const count = (f) => (f === 'all' ? slots.length : slots.filter((s) => s.status === f).length)
  return (
    <div role="group" aria-label="Filter slots" className="flex gap-2">
      {STATUS_FILTERS.map((f) => (
        <button key={f} onClick={() => onChange(f)} aria-pressed={value === f}
          className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold capitalize aria-pressed:border-brand aria-pressed:bg-blue-50 aria-pressed:text-brand sm:flex-none">
          {f} ({count(f)})
        </button>
      ))}
    </div>
  )
}

export default function SlotGrid({ slots, selected, onSelect, cols = 'grid-cols-4' }) {
  if (!slots.length) return <p className="rounded-lg bg-white p-4 text-sm text-slate-500">No slots match this filter.</p>
  return (
    <div className={`grid gap-2 sm:gap-3 ${cols}`}>
      {slots.map((s) => {
        const free = s.status === 'available'
        return (
          <button key={s.id} disabled={!free || !onSelect} onClick={() => onSelect?.(s.id)} aria-pressed={selected === s.id}
            aria-label={`Slot ${s.id}, ${s.status}${s.plate ? `, ${s.plate}` : ''}`}
            className={`min-h-[4.5rem] rounded-lg border p-1 text-center text-xs disabled:cursor-not-allowed aria-pressed:ring-2 aria-pressed:ring-brand ${slotTone[s.status]}`}>
            <span className="block text-sm font-bold">{s.id}</span>
            <span className="block text-[10px] font-bold uppercase">{s.status}</span>
            {s.plate && <span className="block truncate">{s.plate}</span>}
          </button>
        )
      })}
    </div>
  )
}
