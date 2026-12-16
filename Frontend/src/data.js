import { at, dayStr } from './utils'

export const LOTS = ['Kigali City Market', 'Nyarugenge Plaza']
export const PASSWORD = 'MarketDemo26'
export const USERS = [
  { email: 'owner@parkflow.rw', phone: '+250788000001', name: 'Eric Habimana', role: 'Owner' },
  { email: 'jean@parkflow.rw', phone: '+250788000002', name: 'Jean Mugisha', role: 'Manager' },
  { email: 'aline@parkflow.rw', phone: '+250788000003', name: 'Aline', role: 'Attendant' },
  { email: 'grace@parkflow.rw', phone: '+250788000004', name: 'Grace Uwase', role: 'Cashier' },
]

const P = (id, type, status, plate = '') => ({ id, type, status, plate })
export const initialSlots = [
  P('A01', 'Car', 'available'), P('A02', 'Car', 'occupied', 'RAB 123 C'), P('A03', 'Car', 'available'), P('A04', 'Car', 'reserved'),
  P('A05', 'Car', 'occupied', 'RAD 567 B'), P('A06', 'Car', 'available'), P('A07', 'Car', 'occupied', 'RAE 608 D'), P('A08', 'Car', 'occupied', 'RAH 246 C'),
  P('A09', 'Car', 'available'), P('A10', 'Car', 'available'), P('A11', 'Car', 'occupied', 'RAC 219 D'), P('A12', 'Truck', 'available'),
  P('A13', 'Car', 'reserved'), P('A14', 'Car', 'occupied', 'RAF 782 A'), P('A15', 'Motorbike', 'available'), P('A16', 'Motorbike', 'available'),
]

const S = (n, plate, slot, h, m) => ({ ticket: `PF-${n}`, plate, type: 'Car', phone: '', slot, entry: at(h, m), status: 'Parked', photo: null })
export const initialSessions = [
  S(1047, 'RAE 608 D', 'A07', 9, 39), S(1046, 'RAD 567 B', 'A05', 8, 43), S(1045, 'RAB 123 C', 'A02', 8, 17),
  S(1044, 'RAH 246 C', 'A08', 7, 55), S(1043, 'RAC 219 D', 'A11', 7, 20), S(1042, 'RAF 782 A', 'A14', 6, 48),
]

const H = (n, plate, type, slot, lot, off, entry, exit) => ({
  ticket: `PF-${n}`, plate, type, slot, lot, date: dayStr(off), entry, exit, status: 'Completed',
})
export const history = [
  H(1041, 'RAA 101 A', 'Car', 'A01', LOTS[0], -1, '08:05', '10:12'),
  H(1040, 'RAB 202 B', 'Motorbike', 'A15', LOTS[0], -1, '09:30', '11:00'),
  H(1039, 'RAC 303 C', 'Truck', 'A12', LOTS[0], -2, '07:45', '12:30'),
  H(1038, 'RAD 404 D', 'Car', 'A03', LOTS[0], -2, '10:15', '13:40'),
  H(1037, 'RAE 505 E', 'Car', 'A06', LOTS[0], -3, '11:20', '15:05'),
  H(1036, 'RAF 606 F', 'Car', 'A09', LOTS[0], -4, '08:50', '09:45'),
  H(1035, 'RAG 707 G', 'Motorbike', 'A16', LOTS[0], -5, '14:10', '16:00'),
  H(1034, 'RAH 808 H', 'Car', 'B02', LOTS[1], -1, '09:00', '11:30'),
  H(1033, 'RAJ 909 J', 'Car', 'B05', LOTS[1], -2, '12:10', '14:20'),
  H(1032, 'RAK 111 K', 'Truck', 'B07', LOTS[1], -3, '06:55', '10:10'),
  H(1031, 'RAL 222 L', 'Car', 'B01', LOTS[1], -6, '15:00', '17:35'),
]
