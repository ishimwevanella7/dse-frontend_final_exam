CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('PARKING_OWNER','MANAGER','ATTENDANT','CASHIER') NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

CREATE TABLE IF NOT EXISTS parking_facilities (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_facilities_name (name)
);

CREATE TABLE IF NOT EXISTS user_facility_access (
  user_id CHAR(36) NOT NULL,
  facility_id CHAR(36) NOT NULL,
  PRIMARY KEY (user_id, facility_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (facility_id) REFERENCES parking_facilities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS parking_slots (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  slot_code VARCHAR(30) NOT NULL,
  status ENUM('AVAILABLE','OCCUPIED','RESERVED','OUT_OF_SERVICE') NOT NULL DEFAULT 'AVAILABLE',
  slot_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL DEFAULT 'CAR',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_facility_slot (facility_id, slot_code),
  FOREIGN KEY (facility_id) REFERENCES parking_facilities(id) ON DELETE CASCADE,
  INDEX idx_slots_status (status)
);

CREATE TABLE IF NOT EXISTS pricing_rules (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  vehicle_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL,
  hourly_rate DECIMAL(12,2) NOT NULL,
  minimum_charge DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency VARCHAR(10) NOT NULL DEFAULT 'RWF',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_pricing (facility_id, vehicle_type),
  FOREIGN KEY (facility_id) REFERENCES parking_facilities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicles (
  id CHAR(36) PRIMARY KEY,
  registration_number VARCHAR(50) NOT NULL UNIQUE,
  vehicle_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL,
  phone VARCHAR(30),
  photo_reference VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_vehicle_registration (registration_number)
);

CREATE TABLE IF NOT EXISTS parking_sessions (
  id CHAR(36) PRIMARY KEY,
  ticket_number VARCHAR(50) NOT NULL UNIQUE,
  facility_id CHAR(36) NOT NULL,
  slot_id CHAR(36) NOT NULL,
  vehicle_id CHAR(36) NOT NULL,
  attendant_id CHAR(36) NOT NULL,
  status ENUM('ACTIVE','COMPLETED','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
  entry_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  exit_time TIMESTAMP NULL,
  duration_minutes INT UNSIGNED,
  fee_amount DECIMAL(12,2),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (facility_id) REFERENCES parking_facilities(id),
  FOREIGN KEY (slot_id) REFERENCES parking_slots(id),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (attendant_id) REFERENCES users(id),
  INDEX idx_sessions_status (status),
  INDEX idx_sessions_facility_status (facility_id, status),
  INDEX idx_sessions_entry_time (entry_time)
);

CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) PRIMARY KEY,
  session_id CHAR(36) NOT NULL,
  responsible_user_id CHAR(36) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method ENUM('CASH','MOBILE_MONEY') NOT NULL,
  reference VARCHAR(100),
  status ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
  receipt_number VARCHAR(50) UNIQUE,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES parking_sessions(id),
  FOREIGN KEY (responsible_user_id) REFERENCES users(id),
  INDEX idx_payments_status (status),
  INDEX idx_payments_created (created_at)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id CHAR(36),
  facility_id CHAR(36),
  details JSON,
  ip_address VARCHAR(45),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (facility_id) REFERENCES parking_facilities(id) ON DELETE SET NULL,
  INDEX idx_audit_action (action),
  INDEX idx_audit_created (created_at)
);

ALTER TABLE parking_slots
  MODIFY status ENUM('AVAILABLE','OCCUPIED','RESERVED','OUT_OF_SERVICE') NOT NULL DEFAULT 'AVAILABLE',
  MODIFY slot_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL DEFAULT 'CAR';

ALTER TABLE pricing_rules
  MODIFY vehicle_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL;

ALTER TABLE vehicles
  MODIFY vehicle_type ENUM('CAR','MOTORBIKE','MOTORCYCLE','TRUCK','SUV','VAN','EV') NOT NULL;
