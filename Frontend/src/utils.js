export const dayStr = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toLocaleDateString('en-CA')
}

export const at = (h, m) => {
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export const duration = (iso, now = new Date()) => {
  const mins = Math.max(0, Math.floor((now - new Date(iso)) / 60000))
  if (mins < 1) return 'Just now'
  const h = Math.floor(mins / 60)
  return h ? `${h}h ${mins % 60}m` : `${mins}m`
}

export const formatPlate = (v = '') => {
  const c = v.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const m = c.match(/^([A-Z]{3})(\d{3})([A-Z])$/)
  return m ? `${m[1]} ${m[2]} ${m[3]}` : v.trim().toUpperCase()
}

export const isValidPlate = (v) => /^[A-Z]{3} \d{3} [A-Z]$/.test(formatPlate(v))

export function validateEntry({ plate, type, phone, slot }, slots, sessions) {
  const e = {}
  if (!plate.trim()) e.plate = 'Enter a plate number to continue.'
  else if (!isValidPlate(plate)) e.plate = 'Use the format RAB 123 C.'
  else if (sessions.some((s) => s.status === 'Parked' && s.plate === formatPlate(plate)))
    e.plate = 'This vehicle already has an active session.'
  if (!type) e.type = 'Select a vehicle type.'
  if (phone && !/^\+?\d{9,13}$/.test(phone.replace(/\s/g, ''))) e.phone = 'Enter a valid phone number.'
  const s = slots.find((x) => x.id === slot)
  if (!slot) e.slot = 'Select a parking slot.'
  else if (!s || s.status !== 'available') e.slot = 'This slot is not available. Choose another.'
  return e
}

export const toCsv = (rows) => {
  const head = ['Ticket', 'Plate', 'Type', 'Slot', 'Lot', 'Date', 'Entry', 'Exit', 'Status']
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
  const lines = rows.map((r) => [r.ticket, r.plate, r.type, r.slot, r.lot, r.date, r.entry, r.exit, r.status].map(esc).join(','))
  return [head.join(','), ...lines].join('\n')
}

export const downloadCsv = (rows) => {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `parkflow-report-${dayStr(0)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
