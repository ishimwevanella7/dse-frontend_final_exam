import { useState } from 'react'
import { Field, inputCls, btnPrimary, btnOutline } from '../components/ui'
import { validateEntry, formatPlate, fmtTime } from '../utils'

export default function Entry({ slots, sessions, presetSlot, onRegister, onCancel, onDone }) {
  const [f, setF] = useState({ plate: '', type: 'Car', phone: '', slot: presetSlot || '' })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [ticket, setTicket] = useState(null)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  const pick = (e) => {
    const file = e.target.files?.[0]
    if (file) setPhoto({ url: URL.createObjectURL(file), name: file.name })
  }
  const removePhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null) }

  const submit = async (e) => {
    e.preventDefault()
    const er = validateEntry(f, slots, sessions)
    setErrors(er)
    if (Object.keys(er).length) return
    try {
      setTicket(await onRegister({ ...f, plate: formatPlate(f.plate), photo: photo?.url || null }))
    } catch (error) {
      setErrors({ slot: error.message })
    }
  }
  const bad = (k) => (errors[k] ? 'border-red-400 bg-red-50' : '')

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-xs font-semibold tracking-wide text-brand">New parking session</p>
      <h1 className="text-2xl font-bold">Register a vehicle</h1>
      <p className="mb-4 text-sm text-slate-500">Fields marked * are required.</p>

      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Plate number *" htmlFor="plate" error={errors.plate}>
          <input id="plate" className={`${inputCls} ${bad('plate')}`} value={f.plate} onChange={(e) => set('plate', e.target.value)} placeholder="e.g. RAB 123 C" />
        </Field>
        <Field label="Vehicle type *" error={errors.type}>
          <div role="group" aria-label="Vehicle type" className="grid grid-cols-3 gap-2">
            {['Car', 'Motorbike', 'Truck'].map((t) => (
              <button type="button" key={t} aria-pressed={f.type === t} onClick={() => set('type', t)} className="min-h-11 rounded-lg border border-slate-300 bg-white text-sm font-semibold aria-pressed:border-brand aria-pressed:bg-blue-50 aria-pressed:text-brand">{t}</button>
            ))}
          </div>
        </Field>
        <Field label="Customer phone" optional htmlFor="phone" error={errors.phone}>
          <input id="phone" type="tel" className={`${inputCls} ${bad('phone')}`} value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+250 788 406 215" />
        </Field>
        <Field label="Parking slot *" htmlFor="slot" error={errors.slot}>
          <select id="slot" className={`${inputCls} ${bad('slot')}`} value={f.slot} onChange={(e) => set('slot', e.target.value)}>
            <option value="">Select a slot</option>
            {slots.map((s) => (
              <option key={s.id} value={s.id} disabled={s.status !== 'available'}>{s.id} · Zone A{s.status !== 'available' ? ` (${s.status})` : ''}</option>
            ))}
          </select>
        </Field>

        <Field label="Entry photo" optional>
          {photo ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <img src={photo.url} alt="Vehicle preview" className="h-48 w-full object-cover" />
              <div className="flex gap-2 p-2">
                <label className={`${btnOutline} flex-1 cursor-pointer`}>Retake<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} /></label>
                <button type="button" className={`${btnOutline} flex-1`} onClick={removePhoto}>Remove photo</button>
              </div>
            </div>
          ) : (
            <label className={`${btnOutline} w-full cursor-pointer`}>Take or choose photo<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} /></label>
          )}
        </Field>

        <div className="flex gap-3 pt-2">
          <button type="button" className={`${btnOutline} flex-1`} onClick={onCancel}>Cancel</button>
          <button className={`${btnPrimary} flex-[2]`}>Register Vehicle</button>
        </div>
      </form>

      {ticket && (
        <div role="dialog" aria-modal="true" aria-labelledby="tk" className="fixed inset-0 z-30 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center">
            <p className="text-3xl">✅</p>
            <h2 id="tk" className="mt-1 text-xl font-bold">Vehicle registered</h2>
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-4 text-left text-sm">
              <p className="text-2xl font-bold text-brand">{ticket.ticket}</p>
              <p className="mt-2"><b>Plate:</b> {ticket.plate}</p>
              <p><b>Type:</b> {ticket.type}</p>
              <p><b>Slot:</b> {ticket.slot} (now occupied)</p>
              <p><b>Entry:</b> {fmtTime(ticket.entry)}</p>
            </div>
            <button className={`${btnPrimary} mt-5 w-full`} onClick={onDone}>View active sessions</button>
          </div>
        </div>
      )}
    </div>
  )
}
