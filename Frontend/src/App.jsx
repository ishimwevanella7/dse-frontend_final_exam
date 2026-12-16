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
import { api } from './lib/api'

const TITLES = { dashboard: 'Dashboard', slots: 'Parking slots', entry: 'Vehicle entry', sessions: 'Active sessions', reports: 'Reports', team: 'Team', settings: 'Settings', profile: 'Profile' }

export default function App() {
  const [user, setUser] = useState(null)
  const [rawPage, setPage] = useState('dashboard')
  const [slots, setSlots] = useState(initialSlots)
  const [sessions, setSessions] = useState(initialSessions)
  const [selected, setSelected] = useState(null)
  const [facilityId, setFacilityId] = useState('11111111-1111-4111-8111-111111111111')

  const page = user && canAccess(user.role, rawPage) ? rawPage : 'dashboard'

  useEffect(() => {
    document.title = `${user ? TITLES[page] : 'Log in'} | ParkFlow`
  }, [page, user])

  useEffect(() => {
    if (!user) return
    let active = true
    const load = async () => {
      try {
        const facilities = await api.facilities()
        const facility = facilities[0]
        if (!facility || !active) return
        setFacilityId(facility.id)
        const [slotRows, sessionRows] = await Promise.all([
          api.slots(facility.id),
          api.sessions()
        ])
        if (!active) return
        setSlots(slotRows)
        setSessions(
          sessionRows.map((row) => ({
            ticket: row.ticket_number,
            plate: row.registration_number,
            type: row.vehicle_type === 'MOTORBIKE'
              ? 'Motorbike'
              : row.vehicle_type === 'SUV'
                ? 'SUV'
                : row.vehicle_type === 'VAN'
                  ? 'Van'
                  : row.vehicle_type === 'TRUCK'
                    ? 'Truck'
                    : 'Car',
            phone: row.phone || '',
            slot: row.slot_code,
            entry: row.entry_time,
            status: 'Parked',
            photo: null
          }))
        )
      } catch (error) {
        console.error(error)
      }
    }
    load()
    return () => { active = false }
  }, [user])

  if (!user) return <Login onLogin={(u) => { setPage('dashboard'); setUser(u) }} />

  const register = async (data) => {
    const result = await api.registerVehicle(facilityId, data)
    const session = {
      ticket: result.ticketNumber,
      plate: result.registrationNumber,
      type: data.type,
      phone: data.phone,
      slot: result.slotId,
      entry: new Date().toISOString(),
      status: 'Parked',
      photo: data.photo
    }
    setSessions((previous) => [session, ...previous])
    setSlots((previous) => previous.map((slot) =>
      slot.id === data.slot ? { ...slot, status: 'occupied', plate: data.plate } : slot
    ))
    return session
  }
  const go = (p) => { if (p !== 'entry') setSelected(null); setPage(p) }
  const useSlot = (id) => { setSelected(id); setPage('entry') }
  const logout = () => { api.logout(); setUser(null); setPage('dashboard'); setSelected(null) }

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
