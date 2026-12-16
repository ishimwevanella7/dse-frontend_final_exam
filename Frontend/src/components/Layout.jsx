import { canAccess } from '../access'

const OPS = [
  ['dashboard', 'Dashboard', '⌂', 'Home'],
  ['slots', 'Parking slots', '▦', 'Slots'],
  ['sessions', 'Active sessions', '☰', 'Sessions'],
  ['reports', 'Reports', '▤', 'Reports'],
]
const ADMIN = [['team', 'Team', '☺'], ['settings', 'Settings', '⚙']]

export default function Layout({ page, setPage, user, onLogout, children }) {
  const ops = OPS.filter((n) => canAccess(user.role, n[0]))
  const admin = ADMIN.filter((n) => canAccess(user.role, n[0]))
  const mobile = [...ops, ['profile', 'Profile', '●', 'Profile']]

  const item = (n) => (
    <button key={n[0]} onClick={() => setPage(n[0])} aria-current={page === n[0] ? 'page' : undefined}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/10 aria-[current=page]:bg-brand aria-[current=page]:text-white">
      <span aria-hidden>{n[2]}</span>{n[1]}
    </button>
  )

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-navy p-4 lg:sticky lg:top-0 lg:h-screen lg:flex">
        <div className="mb-6 flex items-center gap-2 text-xl font-bold text-white">
          <span className="grid size-8 place-items-center rounded-lg bg-brand">P</span> ParkFlow
        </div>
        <div className="mb-4 rounded-lg bg-white/10 p-3 text-white">
          <p className="text-xs text-slate-300">Workspace</p>
          <p className="text-sm font-semibold">Kigali City Market</p>
        </div>
        <p className="mb-2 px-3 text-xs font-semibold text-slate-400">Operations</p>
        <nav className="flex flex-col gap-1" aria-label="Main">{ops.map(item)}</nav>
        {admin.length > 0 && (
          <>
            <p className="mb-2 mt-5 px-3 text-xs font-semibold text-slate-400">Administration</p>
            <nav className="flex flex-col gap-1" aria-label="Administration">{admin.map(item)}</nav>
          </>
        )}
        <div className="mt-auto rounded-lg bg-white/10 p-3 text-white">
          <button onClick={() => setPage('profile')} className="block w-full text-left">
            <span className="block text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-slate-300">{user.role}</span>
          </button>
          <button onClick={onLogout} className="mt-2 min-h-9 w-full rounded-md border border-white/30 text-xs font-semibold hover:bg-white/10">Log out</button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-navy px-4 py-4 text-white lg:bg-transparent lg:px-8 lg:pt-6 lg:text-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-300 lg:text-slate-500">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <p className="text-lg font-bold lg:hidden">{user.name} · {user.role}</p>
            </div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Live lot data</span>
          </div>
        </header>
        <main className="flex-1 px-4 pb-28 pt-5 lg:px-8 lg:pb-10">{children}</main>
      </div>

      <nav aria-label="Primary" style={{ gridTemplateColumns: `repeat(${mobile.length}, minmax(0, 1fr))` }}
        className="fixed inset-x-0 bottom-0 z-20 grid border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {mobile.map((n) => (
          <button key={n[0]} onClick={() => setPage(n[0])} aria-current={page === n[0] ? 'page' : undefined}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-500 aria-[current=page]:text-brand">
            <span aria-hidden className="text-base">{n[2]}</span>{n[3]}
          </button>
        ))}
      </nav>
    </div>
  )
}
