const mongoose = require("mongoose");
const env = require("./env");

const connectDatabase = async () => {
  if (!env.useMongo) {
    return;
  }

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000
  });
};

const disconnectDatabase = async () => {
  if (!env.useMongo) {
    return;
  }

  await mongoose.disconnect();
};

module.exports = { connectDatabase, disconnectDatabase };
