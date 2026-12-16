export const btnPrimary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50'
export const btnOutline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50'
export const inputCls = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm placeholder:text-slate-400'

export function Field({ label, optional, error, children, htmlFor }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <label htmlFor={htmlFor} className="font-semibold text-slate-700">{label}</label>
        {optional && <span className="text-slate-500">Optional</span>}
      </div>
      {children}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  )
}

export function Stat({ label, value, note, tone = 'text-slate-900' }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tone}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  )
}

export const slotTone = {
  available: 'border-green-300 bg-green-50 text-green-800',
  occupied: 'border-red-300 bg-red-50 text-red-800',
  reserved: 'border-amber-300 bg-amber-50 text-amber-800',
}

export function Empty({ title, text }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  )
}
