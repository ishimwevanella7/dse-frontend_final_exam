import { describe, it, expect } from 'vitest'
import { canAccess } from './access'

describe('role-aware navigation', () => {
  it('lets attendants register vehicles but not view reports', () => {
    expect(canAccess('Attendant', 'entry')).toBe(true)
    expect(canAccess('Attendant', 'reports')).toBe(false)
  })
  it('limits settings to the owner', () => {
    expect(canAccess('Owner', 'settings')).toBe(true)
    expect(canAccess('Manager', 'settings')).toBe(false)
  })
  it('lets cashiers see reports but not slots', () => {
    expect(canAccess('Cashier', 'reports')).toBe(true)
    expect(canAccess('Cashier', 'slots')).toBe(false)
  })
})
