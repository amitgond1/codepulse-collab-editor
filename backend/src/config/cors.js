const env = require("./env");

const configuredOrigins = env.clientOrigin
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const localhostPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

const isOriginAllowed = (origin) => {
  if (!origin) {
    return true;
  }

  if (configuredOrigins.includes(origin)) {
    return true;
  }

  if (env.nodeEnv !== "production" && localhostPattern.test(origin)) {
    return true;
  }

  return false;
};

module.exports = { configuredOrigins, isOriginAllowed };
