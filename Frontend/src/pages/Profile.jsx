import { btnOutline } from '../components/ui'

export default function Profile({ user, onLogout }) {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-lg font-bold">{user.name}</p>
        <span className="mt-1 inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-brand">{user.role}</span>
        <p className="mt-3 text-sm text-slate-500">{user.email}</p>
        <p className="text-sm text-slate-500">{user.phone}</p>
        <p className="mt-2 text-sm">Workspace: Kigali City Market</p>
      </div>
      <button className={`${btnOutline} w-full`} onClick={onLogout}>Log out</button>
    </div>
  )
}
