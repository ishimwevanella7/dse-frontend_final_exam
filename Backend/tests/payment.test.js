jest.mock("../src/config/database", () => ({
  query: jest.fn(),
  getConnection: jest.fn()
}));
jest.mock("../src/utils/audit", () => jest.fn().mockResolvedValue());
jest.mock("../src/services/payment.service", () => ({
  confirmSimulatedMobileMoney: jest.fn()
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const db = require("../src/config/database");
const env = require("../src/config/env");
const paymentService = require("../src/services/payment.service");
const app = require("../src/app");

const facilityId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";

const authHeader = (id) => ({
  Authorization: `Bearer ${jwt.sign({ sub: id }, env.jwtSecret)}`
});

function prepareCheckout(role = "CASHIER", status = "SUCCESS") {
  const user = {
    id: "33333333-3333-4333-8333-333333333333",
    full_name: "Test Cashier",
    email: "cashier@example.test",
    role,
    active: 1
  };
  db.query
    .mockResolvedValueOnce([[user], []])
    .mockResolvedValueOnce([[{ facility_id: facilityId }], []]);

  const connection = {
    beginTransaction: jest.fn().mockResolvedValue(),
    commit: jest.fn().mockResolvedValue(),
    rollback: jest.fn().mockResolvedValue(),
    release: jest.fn(),
    query: jest.fn()
      .mockResolvedValueOnce([[
        {
          id: sessionId,
          status: "ACTIVE",
          slot_id: "slot-A01",
          entry_time: new Date(Date.now() - 60_000),
          vehicle_type: "CAR"
        }
      ], []])
      .mockResolvedValueOnce([[], []])
      .mockResolvedValueOnce([[{ hourly_rate: 500, minimum_charge: 500 }], []])
      .mockResolvedValueOnce([{ affectedRows: 1 }, []])
  };
  if (status === "SUCCESS") {
    connection.query
      .mockResolvedValueOnce([{ affectedRows: 1 }, []])
      .mockResolvedValueOnce([{ affectedRows: 1 }, []]);
  }
  db.getConnection.mockResolvedValue(connection);
  return connection;
}

describe("checkout payment confirmation", () => {
  beforeEach(() => {
    db.query.mockReset();
    db.getConnection.mockReset();
    paymentService.confirmSimulatedMobileMoney.mockReset();
  });

  test("only authorized cashiers and managers can process checkout", async () => {
    db.query.mockResolvedValueOnce([[
      {
        id: "attendant-id",
        full_name: "Test Attendant",
        email: "attendant@example.test",
        role: "ATTENDANT",
        active: 1
      }
    ], []]);

    const response = await request(app)
      .post(`/api/sessions/${sessionId}/checkout`)
      .set(authHeader("attendant-id"))
      .send({ facilityId, method: "CASH", amount: 500 });

    expect(response.status).toBe(403);
    expect(db.getConnection).not.toHaveBeenCalled();
  });

  test("cash confirmation completes session and releases slot in one transaction", async () => {
    const connection = prepareCheckout();
    const response = await request(app)
      .post(`/api/sessions/${sessionId}/checkout`)
      .set(authHeader("33333333-3333-4333-8333-333333333333"))
      .send({ facilityId, method: "CASH", amount: 500, status: "FAILED" });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("SUCCESS");
    expect(response.body.data.completed).toBe(true);
    expect(connection.commit).toHaveBeenCalledTimes(1);
    expect(connection.rollback).not.toHaveBeenCalled();
    expect(connection.query.mock.calls[3][1][6]).toBe("SUCCESS");
    expect(connection.query.mock.calls[4][0]).toContain("UPDATE parking_sessions");
    expect(connection.query.mock.calls[5][0]).toContain("UPDATE parking_slots");
    expect(paymentService.confirmSimulatedMobileMoney).not.toHaveBeenCalled();
  });

  test.each(["PENDING", "FAILED"])(
    "server-simulated %s Mobile Money result does not complete session or release slot",
    async (status) => {
      const connection = prepareCheckout("CASHIER", status);
      paymentService.confirmSimulatedMobileMoney.mockResolvedValue({
        status,
        reference: "SIM-MOMO-test-reference"
      });

      const response = await request(app)
        .post(`/api/sessions/${sessionId}/checkout`)
        .set(authHeader("33333333-3333-4333-8333-333333333333"))
        .send({ facilityId, method: "MOBILE_MONEY", amount: 500, status: "SUCCESS" });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe(status);
      expect(response.body.data.completed).toBe(false);
      expect(connection.commit).toHaveBeenCalledTimes(1);
      expect(connection.query.mock.calls).toHaveLength(4);
      expect(connection.query.mock.calls[3][1][6]).toBe(status);
      expect(connection.query.mock.calls.some(([sql]) => sql.includes("UPDATE parking_sessions"))).toBe(false);
      expect(connection.query.mock.calls.some(([sql]) => sql.includes("UPDATE parking_slots"))).toBe(false);
      expect(paymentService.confirmSimulatedMobileMoney).toHaveBeenCalledWith({ amount: 500 });
    }
  );

  test("successful Mobile Money confirmation is server-generated and transactional", async () => {
    const connection = prepareCheckout();
    paymentService.confirmSimulatedMobileMoney.mockResolvedValue({
      status: "SUCCESS",
      reference: "SIM-MOMO-server-confirmed"
    });

    const response = await request(app)
      .post(`/api/sessions/${sessionId}/checkout`)
      .set(authHeader("33333333-3333-4333-8333-333333333333"))
      .send({ facilityId, method: "MOBILE_MONEY", amount: 500, status: "FAILED" });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("SUCCESS");
    expect(response.body.data.completed).toBe(true);
    expect(connection.commit).toHaveBeenCalledTimes(1);
    expect(connection.query.mock.calls[3][1][5]).toBe("SIM-MOMO-server-confirmed");
    expect(connection.query.mock.calls[4][0]).toContain("UPDATE parking_sessions");
    expect(connection.query.mock.calls[5][0]).toContain("UPDATE parking_slots");
  });
});
