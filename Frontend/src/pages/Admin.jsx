import { useEffect, useState } from 'react'
import { USERS } from '../data'
import { api } from '../lib/api'

export function Team() {
  const [users, setUsers] = useState(USERS)
  useEffect(() => {
    let active = true
    api.team().then((rows) => {
      if (active) setUsers(rows)
    }).catch(() => {})
    return () => { active = false }
  }, [])
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Team</h1>
      <p className="text-sm text-slate-500">People with access to Kigali City Market.</p>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {users.map((u) => (
          <li key={u.email} className="flex items-center justify-between gap-3 p-4">
            <div><p className="font-semibold">{u.name}</p><p className="text-sm text-slate-500">{u.email}</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">{u.role}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Settings() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">Parking lot: Kigali City Market</p>
        <p className="mt-1">Zone A · Ground floor · 16 slots. Lot settings will connect to the backend in a later phase.</p>
      </div>
    </div>
  )
}
