require("dotenv").config();
const { randomBytes } = require("crypto");

const productionVariables = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
  "JWT_SECRET",
  "CORS_ORIGIN"
];

function createConfig(source = process.env) {
  const nodeEnv = source.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";
  const missing = productionVariables.filter(
    (name) => !source[name] || !source[name].trim()
  );
  if (isProduction && missing.length) {
    throw new Error(`Missing required production environment variables: ${missing.join(", ")}`);
  }

  const dbPort = Number(source.DB_PORT || 3306);
  const port = Number(source.PORT || 5000);
  if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error("DB_PORT must be an integer between 1 and 65535");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const jwtSecret = source.JWT_SECRET || randomBytes(32).toString("hex");
  if (
    isProduction &&
    (jwtSecret.length < 32 || /^(replace|change|your|generate)[-_ ]/i.test(jwtSecret))
  ) {
    throw new Error("JWT_SECRET must be a unique random value of at least 32 characters in production");
  }

  const corsOrigins = source.CORS_ORIGIN
    ? source.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
    : ["http://localhost:3000", "http://localhost:5173"];
  if (
    isProduction &&
    corsOrigins.some((origin) => {
      try {
        return !["http:", "https:"].includes(new URL(origin).protocol);
      } catch {
        return true;
      }
    })
  ) {
    throw new Error("CORS_ORIGIN must contain valid HTTP or HTTPS origins");
  }

  if (nodeEnv !== "test") {
    const missingDatabaseCredentials = ["DB_USER", "DB_PASSWORD"].filter(
      (name) =>
        source[name] === undefined ||
        !source[name].trim() && (isProduction || name === "DB_USER")
    );
    if (missingDatabaseCredentials.length) {
      throw new Error(`Missing required database environment variables: ${missingDatabaseCredentials.join(", ")}`);
    }
  }

  return {
    nodeEnv,
    port,
    dbHost: source.DB_HOST || "127.0.0.1",
    dbPort,
    dbUser: source.DB_USER,
    dbPassword: source.DB_PASSWORD,
    dbName: source.DB_NAME || "parkflow",
    jwtSecret,
    jwtExpiresIn: source.JWT_EXPIRES_IN || "8h",
    corsOrigins
  };
}

module.exports = createConfig();
module.exports.createConfig = createConfig;
