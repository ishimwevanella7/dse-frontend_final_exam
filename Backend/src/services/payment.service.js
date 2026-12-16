const { randomUUID } = require("crypto");

exports.confirmSimulatedMobileMoney = async () => ({
  status: "SUCCESS",
  reference: `SIM-MOMO-${randomUUID()}`
});
