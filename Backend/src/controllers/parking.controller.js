const db = require("../config/database");
const { randomUUID } = require("crypto");
const audit = require("../utils/audit");
const paymentService = require("../services/payment.service");
const { hasFacilityAccess } = require("../middleware/auth");
const { sendSuccess, sendError } = require("../utils/response");

exports.enter = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { facilityId, slotId, registrationNumber, vehicleType, phone, photoReference } =
      req.body;

    const typeMap = {
      Car: "CAR",
      Motorbike: "MOTORBIKE",
      Truck: "TRUCK",
      SUV: "SUV",
      Van: "VAN",
      MOTORCYCLE: "MOTORBIKE"
    };
    const normalizedVehicleType = typeMap[vehicleType] || vehicleType;

    const [slots] = await connection.query(
      `SELECT id, status, facility_id
       FROM parking_slots
       WHERE facility_id = ? AND (id = ? OR slot_code = ?) FOR UPDATE`,
      [facilityId, slotId, slotId]
    );
    if (!slots.length) throw Object.assign(new Error("Parking slot not found"), { statusCode: 404 });
    if (slots[0].facility_id !== facilityId) {
      throw Object.assign(new Error("Slot does not belong to this facility"), { statusCode: 422 });
    }
    if (slots[0].status !== "AVAILABLE") {
      throw Object.assign(new Error("Parking slot is not available"), { statusCode: 409 });
    }
    const resolvedSlotId = slots[0].id;

    const normalizedRegistration = registrationNumber.trim().toUpperCase();
    const [vehicles] = await connection.query(
      "SELECT id FROM vehicles WHERE registration_number = ?",
      [normalizedRegistration]
    );
    let vehicleId;
    if (vehicles.length) {
      vehicleId = vehicles[0].id;
      await connection.query(
        "UPDATE vehicles SET vehicle_type = ?, phone = COALESCE(?, phone), photo_reference = COALESCE(?, photo_reference) WHERE id = ?",
        [normalizedVehicleType, phone || null, photoReference || null, vehicleId]
      );
      const [active] = await connection.query(
        "SELECT id FROM parking_sessions WHERE vehicle_id = ? AND status = 'ACTIVE'",
        [vehicleId]
      );
      if (active.length) {
        throw Object.assign(new Error("Vehicle already has an active parking session"), {
          statusCode: 409
        });
      }
    } else {
      vehicleId = randomUUID();
      await connection.query(
        `INSERT INTO vehicles
         (id, registration_number, vehicle_type, phone, photo_reference)
         VALUES (?, ?, ?, ?, ?)`,
        [vehicleId, normalizedRegistration, normalizedVehicleType, phone || null, photoReference || null]
      );
    }

    const sessionId = randomUUID();
    const ticketNumber = `PF-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
    await connection.query(
      `INSERT INTO parking_sessions
       (id, ticket_number, facility_id, slot_id, vehicle_id, attendant_id, status)
       VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')`,
      [sessionId, ticketNumber, facilityId, resolvedSlotId, vehicleId, req.user.id]
    );
    await connection.query(
      "UPDATE parking_slots SET status = 'OCCUPIED' WHERE id = ?",
      [resolvedSlotId]
    );
    await connection.commit();

    await audit({
      userId: req.user.id,
      action: "VEHICLE_ENTRY",
      entityType: "PARKING_SESSION",
      entityId: sessionId,
      facilityId,
      details: { ticketNumber, registrationNumber: normalizedRegistration, slotId: resolvedSlotId },
      ip: req.ip
    });
    return sendSuccess(
      res,
      { id: sessionId, ticketNumber, registrationNumber: normalizedRegistration, slotId, status: "ACTIVE" },
      "Vehicle parked successfully",
      201
    );
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};

exports.listActive = async (req, res, next) => {
  try {
    const values = [req.user.id];
    let where = `WHERE ps.status = 'ACTIVE'
                 AND ps.facility_id IN (
                   SELECT facility_id FROM user_facility_access WHERE user_id = ?
                 )`;
    if (req.query.facilityId) {
      if (!(await hasFacilityAccess(req.user.id, req.query.facilityId))) {
        return sendError(res, 403, "No access to this parking facility");
      }
      where += " AND ps.facility_id = ?";
      values.push(req.query.facilityId);
    }
    if (req.query.search) {
      where += " AND (v.registration_number LIKE ? OR ps.ticket_number LIKE ?)";
      values.push(`%${req.query.search}%`, `%${req.query.search}%`);
    }
    const [rows] = await db.query(
      `SELECT ps.id, ps.ticket_number, ps.entry_time, ps.status,
              v.registration_number, v.vehicle_type, v.phone,
              ps.slot_id, s.slot_code, ps.facility_id, f.name AS facility_name
       FROM parking_sessions ps
       JOIN vehicles v ON v.id = ps.vehicle_id
       JOIN parking_slots s ON s.id = ps.slot_id
       JOIN parking_facilities f ON f.id = ps.facility_id
       ${where}
       ORDER BY ps.entry_time DESC`,
      values
    );
    return sendSuccess(res, rows);
  } catch (error) {
    return next(error);
  }
};

exports.checkout = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { sessionId } = req.params;
    const { facilityId, method, amount, reference } = req.body;
    const [sessions] = await connection.query(
      `SELECT ps.*, v.vehicle_type
       FROM parking_sessions ps JOIN vehicles v ON v.id = ps.vehicle_id
       WHERE ps.id = ? AND ps.facility_id = ? FOR UPDATE`,
      [sessionId, facilityId]
    );
    if (!sessions.length) throw Object.assign(new Error("Parking session not found"), { statusCode: 404 });
    const session = sessions[0];
    if (session.status !== "ACTIVE") throw Object.assign(new Error("Parking session is already closed"), { statusCode: 409 });

    const [existingSuccess] = await connection.query(
      "SELECT id FROM payments WHERE session_id = ? AND status = 'SUCCESS'",
      [sessionId]
    );
    if (existingSuccess.length) throw Object.assign(new Error("Payment was already successful"), { statusCode: 409 });

    const [rules] = await connection.query(
      "SELECT hourly_rate, minimum_charge FROM pricing_rules WHERE facility_id = ? AND vehicle_type = ? AND active = TRUE",
      [facilityId, session.vehicle_type]
    );
    const hourlyRate = rules.length ? Number(rules[0].hourly_rate) : 500;
    const minimumCharge = rules.length ? Number(rules[0].minimum_charge) : 500;
    const durationMinutes = Math.max(1, Math.ceil((Date.now() - new Date(session.entry_time).getTime()) / 60000));
    const fee = Math.max(minimumCharge, Math.ceil(durationMinutes / 60) * hourlyRate);
    const paidAmount = Number(amount);
    if (paidAmount !== fee) throw Object.assign(new Error(`Payment amount must equal ${fee}`), { statusCode: 422 });

    const confirmation =
      method === "MOBILE_MONEY"
        ? await paymentService.confirmSimulatedMobileMoney({ amount: paidAmount })
        : { status: "SUCCESS", reference: reference || null };
    const { status, reference: paymentReference } = confirmation;
    if (!["PENDING", "SUCCESS", "FAILED"].includes(status)) {
      throw Object.assign(new Error("Invalid payment confirmation status"), { statusCode: 502 });
    }

    const paymentId = randomUUID();
    const receiptNumber =
      status === "SUCCESS" ? `RCT-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 5).toUpperCase()}` : null;
    await connection.query(
      `INSERT INTO payments
       (id, session_id, responsible_user_id, amount, method, reference, status, receipt_number, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        paymentId,
        sessionId,
        req.user.id,
        paidAmount,
        method,
        paymentReference,
        status,
        receiptNumber,
        status === "SUCCESS" ? new Date() : null
      ]
    );

    if (status === "SUCCESS") {
      await connection.query(
        `UPDATE parking_sessions
         SET status = 'COMPLETED', exit_time = NOW(), duration_minutes = ?, fee_amount = ?
         WHERE id = ?`,
        [durationMinutes, fee, sessionId]
      );
      await connection.query("UPDATE parking_slots SET status = 'AVAILABLE' WHERE id = ?", [session.slot_id]);
    }
    await connection.commit();

    await audit({
      userId: req.user.id,
      action: status === "SUCCESS" ? "PAYMENT_AND_CHECKOUT" : "PAYMENT_RECORDED",
      entityType: "PAYMENT",
      entityId: paymentId,
      facilityId,
      details: { sessionId, amount: paidAmount, method, status, receiptNumber },
      ip: req.ip
    });
    return sendSuccess(
      res,
      {
        paymentId,
        sessionId,
        status,
        amount: paidAmount,
        durationMinutes,
        fee,
        receiptNumber,
        completed: status === "SUCCESS"
      },
      status === "SUCCESS" ? "Payment successful and session completed" : "Payment recorded"
    );
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};
