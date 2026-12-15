const ALL = ['Owner', 'Manager', 'Attendant', 'Cashier']

export const ACCESS = {
  dashboard: ALL,
  slots: ['Owner', 'Manager', 'Attendant'],
  entry: ['Manager', 'Attendant'],
  sessions: ALL,
  reports: ['Owner', 'Manager', 'Cashier'],
  team: ['Owner', 'Manager'],
  settings: ['Owner'],
  profile: ALL,
}

export const canAccess = (role, page) => Boolean(ACCESS[page]?.includes(role))
