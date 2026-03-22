const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const roomRoutes = require("./routes/roomRoutes");
const { isOriginAllowed } = require("./config/cors");
const { errorHandler, notFoundHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("tiny"));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

app.use("/api/rooms", roomRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
