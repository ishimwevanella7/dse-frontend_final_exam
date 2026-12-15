import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Slots from './pages/Slots'
import Entry from './pages/Entry'
import Sessions from './pages/Sessions'
import Reports from './pages/Reports'
import Profile from './pages/Profile'
import { Team, Settings } from './pages/Admin'
import { initialSlots, initialSessions } from './data'
import { canAccess } from './access'

const TITLES = { dashboard: 'Dashboard', slots: 'Parking slots', entry: 'Vehicle entry', sessions: 'Active sessions', reports: 'Reports', team: 'Team', settings: 'Settings', profile: 'Profile' }

export default function App() {
  const [user, setUser] = useState(null)
  const [rawPage, setPage] = useState('dashboard')
  const [slots, setSlots] = useState(initialSlots)
  const [sessions, setSessions] = useState(initialSessions)
  const [selected, setSelected] = useState(null)

  const page = user && canAccess(user.role, rawPage) ? rawPage : 'dashboard'

  useEffect(() => {
    document.title = `${user ? TITLES[page] : 'Log in'} | ParkFlow`
  }, [page, user])

  if (!user) return <Login onLogin={(u) => { setPage('dashboard'); setUser(u) }} />

  const register = (data) => {
    const n = Math.max(...sessions.map((s) => Number(s.ticket.slice(3)))) + 1
    const session = { ...data, ticket: `PF-${n}`, entry: new Date().toISOString(), status: 'Parked' }
    setSessions((p) => [session, ...p])
    setSlots((p) => p.map((s) => (s.id === data.slot ? { ...s, status: 'occupied', plate: data.plate } : s)))
    return session
  }
  const go = (p) => { if (p !== 'entry') setSelected(null); setPage(p) }
  const useSlot = (id) => { setSelected(id); setPage('entry') }
  const logout = () => { setUser(null); setPage('dashboard'); setSelected(null) }

  return (
    <Layout page={page} setPage={go} user={user} onLogout={logout}>
      {page === 'dashboard' && <Dashboard user={user} slots={slots} sessions={sessions} go={go} onUseSlot={useSlot} />}
      {page === 'slots' && <Slots slots={slots} selected={selected} setSelected={setSelected} onUse={useSlot} canUse={canAccess(user.role, 'entry')} />}
      {page === 'entry' && <Entry slots={slots} sessions={sessions} presetSlot={selected} onRegister={register} onCancel={() => go('dashboard')} onDone={() => go('sessions')} />}
      {page === 'sessions' && <Sessions sessions={sessions} />}
      {page === 'reports' && <Reports sessions={sessions} slots={slots} />}
      {page === 'team' && <Team />}
      {page === 'settings' && <Settings />}
      {page === 'profile' && <Profile user={user} onLogout={logout} />}
    </Layout>
  )
}
