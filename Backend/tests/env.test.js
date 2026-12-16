const { createConfig } = require("../src/config/env");

describe("environment configuration", () => {
  test("rejects production startup when required configuration is missing", () => {
    expect(() => createConfig({ NODE_ENV: "production" })).toThrow(
      /Missing required production environment variables/
    );
  });

  test("accepts valid production configuration without exposing values", () => {
    const config = createConfig({
      NODE_ENV: "production",
      DB_HOST: "db.example.test",
      DB_PORT: "3306",
      DB_USER: "parkflow",
      DB_PASSWORD: "not-a-real-password",
      DB_NAME: "parkflow",
      JWT_SECRET: "a-valid-test-only-secret-that-is-long-enough",
      CORS_ORIGIN: "https://parkflow.example.test"
    });

    expect(config.nodeEnv).toBe("production");
    expect(config.dbHost).toBe("db.example.test");
    expect(config.corsOrigins).toEqual(["https://parkflow.example.test"]);
  });

  test("rejects weak or placeholder production secrets and invalid ports", () => {
    const valid = {
      NODE_ENV: "production",
      DB_HOST: "db.example.test",
      DB_PORT: "3306",
      DB_USER: "parkflow",
      DB_PASSWORD: "not-a-real-password",
      DB_NAME: "parkflow",
      JWT_SECRET: "short",
      CORS_ORIGIN: "https://parkflow.example.test"
    };

    expect(() => createConfig(valid)).toThrow(/unique random value/);
    expect(() => createConfig({ ...valid, JWT_SECRET: "replace-with-at-least-32-random-characters" })).toThrow(
      /unique random value/
    );
    expect(() =>
      createConfig({ ...valid, JWT_SECRET: "a-valid-test-only-secret-that-is-long-enough", DB_PORT: "invalid" })
    ).toThrow(/DB_PORT/);
  });
});
