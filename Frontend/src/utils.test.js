import { describe, it, expect } from 'vitest'
import { formatPlate, isValidPlate, validateEntry, toCsv, duration } from './utils'

const slots = [
  { id: 'A01', status: 'available' },
  { id: 'A02', status: 'occupied' },
]
const sessions = [{ plate: 'RAB 123 C', status: 'Parked' }]

describe('plates', () => {
  it('formats and validates', () => {
    expect(formatPlate('rab123c')).toBe('RAB 123 C')
    expect(isValidPlate('RAB 123 C')).toBe(true)
    expect(isValidPlate('12345')).toBe(false)
  })
})

describe('validateEntry', () => {
  it('requires plate', () => {
    expect(validateEntry({ plate: '', type: 'Car', phone: '', slot: 'A01' }, slots, sessions).plate).toBeTruthy()
  })
  it('blocks duplicate vehicles and occupied slots', () => {
    const e = validateEntry({ plate: 'rab123c', type: 'Car', phone: '', slot: 'A02' }, slots, sessions)
    expect(e.plate).toMatch(/already/)
    expect(e.slot).toMatch(/not available/)
  })
  it('accepts a valid entry', () => {
    expect(validateEntry({ plate: 'RAG 824 F', type: 'Car', phone: '+250 788 406 215', slot: 'A01' }, slots, sessions)).toEqual({})
  })
})

describe('helpers', () => {
  it('builds CSV with header', () => {
    const csv = toCsv([{ ticket: 'PF-1', plate: 'RAB 123 C', type: 'Car', slot: 'A01', lot: 'L', date: 'd', entry: 'e', exit: 'x', status: 'Active' }])
    expect(csv.split('\n')[0]).toContain('Ticket')
    expect(csv.split('\n')).toHaveLength(2)
  })
  it('formats duration', () => {
    const now = new Date()
    expect(duration(new Date(now - 84 * 60000).toISOString(), now)).toBe('1h 24m')
  })
})
