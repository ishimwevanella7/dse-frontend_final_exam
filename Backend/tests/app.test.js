jest.mock("../src/config/database", () => ({
  query: jest.fn(),
  getConnection: jest.fn()
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const db = require("../src/config/database");
const env = require("../src/config/env");
const app = require("../src/app");

const authenticatedAs = (id) => ({
  Authorization: `Bearer ${jwt.sign({ sub: id }, env.jwtSecret)}`
});

const userRow = (id, role = "ATTENDANT") => ({
  id,
  full_name: "Test User",
  email: "test@example.com",
  role,
  active: 1
});

describe("ParkFlow API", () => {
  beforeEach(() => {
    db.query.mockReset();
  });

  test("health endpoint is available without authentication", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe("ok");
  });

  test("private endpoints reject requests without a bearer token", async () => {
    const response = await request(app).get("/api/facilities");
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("registration validation rejects weak passwords", async () => {
    const response = await request(app).post("/api/auth/register").send({
      fullName: "Test User",
      email: "test@example.com",
      password: "short"
    });
    expect(response.status).toBe(422);
    expect(response.body.errors).toBeDefined();
  });

  test("team endpoint limits members to users sharing an assigned facility", async () => {
    db.query
      .mockResolvedValueOnce([[userRow("manager-1", "MANAGER")], []])
      .mockResolvedValueOnce([[
        {
          id: "attendant-1",
          full_name: "Assigned Attendant",
          email: "assigned@example.com",
          phone: null,
          role: "ATTENDANT",
          active: 1
        }
      ], []]);

    const response = await request(app)
      .get("/api/team")
      .set(authenticatedAs("manager-1"));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].email).toBe("assigned@example.com");
    expect(db.query.mock.calls[1][0]).toContain("JOIN user_facility_access");
    expect(db.query.mock.calls[1][0]).toContain("requester_access.user_id = ?");
    expect(db.query.mock.calls[1][1]).toEqual(["manager-1"]);
  });

  test("owners are also denied facility data when they lack an assignment", async () => {
    db.query
      .mockResolvedValueOnce([[userRow("owner-1", "PARKING_OWNER")], []])
      .mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get("/api/facilities/facility-unassigned/slots")
      .set(authenticatedAs("owner-1"));

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("No access to this parking facility");
    expect(db.query.mock.calls[1][1]).toEqual(["owner-1", "facility-unassigned"]);
  });

  test("dashboard aggregates are filtered by assigned facilities", async () => {
    db.query
      .mockResolvedValueOnce([[userRow("attendant-1")], []])
      .mockResolvedValueOnce([[{ totalSlots: 2, availableSlots: 2, occupiedSlots: 0 }], []])
      .mockResolvedValueOnce([[{ count: 0 }], []])
      .mockResolvedValueOnce([[{ count: 0 }], []])
      .mockResolvedValueOnce([[{ total: 0 }], []])
      .mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get("/api/dashboard")
      .set(authenticatedAs("attendant-1"));

    expect(response.status).toBe(200);
    const aggregateQueries = db.query.mock.calls.slice(1);
    expect(aggregateQueries).toHaveLength(5);
    for (const [sql, params] of aggregateQueries) {
      expect(sql).toContain("user_facility_access");
      expect(params).toEqual(["attendant-1"]);
    }
  });

  test("active sessions are restricted to assigned facilities without a facility filter", async () => {
    db.query
      .mockResolvedValueOnce([[userRow("attendant-1")], []])
      .mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get("/api/sessions")
      .set(authenticatedAs("attendant-1"));

    expect(response.status).toBe(200);
    expect(db.query.mock.calls[1][0]).toContain("user_facility_access");
    expect(db.query.mock.calls[1][1]).toEqual(["attendant-1"]);
  });

  test("report and audit endpoints include assigned-facility filters", async () => {
    db.query
      .mockResolvedValueOnce([[userRow("manager-1", "MANAGER")], []])
      .mockResolvedValueOnce([[{ total: 0, active: 0, completed: 0 }], []])
      .mockResolvedValueOnce([[], []]);

    const report = await request(app)
      .get("/api/dashboard/reports")
      .set(authenticatedAs("manager-1"));
    expect(report.status).toBe(200);
    expect(db.query.mock.calls.slice(1).every(([sql]) => sql.includes("user_facility_access"))).toBe(true);

    db.query.mockReset();
    db.query
      .mockResolvedValueOnce([[userRow("manager-1", "MANAGER")], []])
      .mockResolvedValueOnce([[], []]);

    const audit = await request(app)
      .get("/api/dashboard/audit")
      .set(authenticatedAs("manager-1"));
    expect(audit.status).toBe(200);
    expect(db.query.mock.calls[1][0]).toContain("user_facility_access");
    expect(db.query.mock.calls[1][1]).toEqual(["manager-1"]);
  });

  test("reports deny attendants while cashiers retain report access and audit is restricted", async () => {
    db.query.mockResolvedValueOnce([[userRow("attendant-1", "ATTENDANT")], []]);
    const attendantReport = await request(app)
      .get("/api/dashboard/reports")
      .set(authenticatedAs("attendant-1"));
    expect(attendantReport.status).toBe(403);
    expect(db.query).toHaveBeenCalledTimes(1);

    db.query.mockReset();
    db.query.mockResolvedValueOnce([[userRow("attendant-1", "ATTENDANT")], []]);
    const attendantAudit = await request(app)
      .get("/api/dashboard/audit")
      .set(authenticatedAs("attendant-1"));
    expect(attendantAudit.status).toBe(403);
    expect(db.query).toHaveBeenCalledTimes(1);

    db.query
      .mockReset()
      .mockResolvedValueOnce([[userRow("cashier-1", "CASHIER")], []])
      .mockResolvedValueOnce([[{ total: 0, active: 0, completed: 0 }], []])
      .mockResolvedValueOnce([[], []]);
    const cashierReport = await request(app)
      .get("/api/dashboard/reports")
      .set(authenticatedAs("cashier-1"));
    expect(cashierReport.status).toBe(200);
  });
});
