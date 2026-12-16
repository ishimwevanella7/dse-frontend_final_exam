require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../config/database");

async function seed() {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [facilities] = await connection.query(
      "SELECT id FROM parking_facilities LIMIT 1"
    );
    let facilityId;
    if (!facilities.length) {
      facilityId = "11111111-1111-4111-8111-111111111111";
      await connection.query(
        "INSERT INTO parking_facilities (id, name, address) VALUES (?, ?, ?)",
        [facilityId, "Kigali Main Parking", "KN 1 Road, Kigali"]
      );
    } else {
      facilityId = facilities[0].id;
    }

    for (const code of ["A01", "A02", "A03", "A04", "A05", "A06", "A07", "A08", "A09", "A10", "A11", "A12", "A13", "A14", "A15", "A16"]) {
      let type = "CAR";
      if (code === "A12") type = "TRUCK";
      if (code === "A15" || code === "A16") type = "MOTORBIKE";
      await connection.query(
        `INSERT IGNORE INTO parking_slots
         (id, facility_id, slot_code, status, slot_type)
         VALUES (?, ?, ?, 'AVAILABLE', ?)`,
        [`slot-${code}`, facilityId, code, type]
      );
    }
    for (const vehicleType of ["CAR", "MOTORBIKE", "MOTORCYCLE", "SUV", "VAN", "TRUCK", "EV"]) {
      const rates = { CAR: 500, MOTORBIKE: 300, MOTORCYCLE: 300, SUV: 600, VAN: 700, TRUCK: 1000, EV: 600 };
      await connection.query(
        `INSERT IGNORE INTO pricing_rules
         (id, facility_id, vehicle_type, hourly_rate, minimum_charge)
         VALUES (UUID(), ?, ?, ?, ?)`,
        [facilityId, vehicleType, rates[vehicleType], rates[vehicleType]]
      );
    }

    const ownerPassword = await bcrypt.hash("MarketDemo26", 12);
    const demoUsers = [
      ["22222222-2222-4222-8222-222222222222", "Eric Habimana", "owner@parkflow.rw", "+250788000001", "PARKING_OWNER"],
      ["33333333-3333-4333-8333-333333333333", "Jean Mugisha", "jean@parkflow.rw", "+250788000002", "MANAGER"],
      ["44444444-4444-4444-8444-444444444444", "Aline", "aline@parkflow.rw", "+250788000003", "ATTENDANT"],
      ["55555555-5555-4555-8555-555555555555", "Grace Uwase", "grace@parkflow.rw", "+250788000004", "CASHIER"]
    ];
    for (const user of demoUsers) {
      await connection.query(
        `INSERT IGNORE INTO users
         (id, full_name, email, phone, password_hash, role)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user[0], user[1], user[2], user[3], ownerPassword, user[4]]
      );
      await connection.query(
        `INSERT IGNORE INTO user_facility_access (user_id, facility_id)
         VALUES (?, ?)`,
        [user[0], facilityId]
      );
    }
    await connection.commit();
    console.log("Seed data inserted.");
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await db.end();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
