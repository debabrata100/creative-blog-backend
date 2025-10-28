import winston, { createLogger, format, transports } from "winston";
import path from "path";

const { combine, timestamp, printf, colorize, errors, json } = format;

const customLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
  },
  colors: {
    error: "red",
    warn: "yellow",
    info: "green",
    http: "magenta",
    debug: "blue",
  },
};

winston.addColors(customLevels.colors);

const logFormat = printf(({ level, message, timestamp, stack, requestId }) => {
  return `[${timestamp}] [${level.toUpperCase()}]${
    requestId ? ` [req:${requestId}]` : ""
  }: ${stack || message}`;
});

const logger = createLogger({
  levels: customLevels.levels,
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
    errors({ stack: true }),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    process.env.NODE_ENV === "production" ? json() : colorize({ all: true }),
    logFormat
  ),
  transports: [
    new transports.Console(),
    new transports.File({
      filename: path.join("logs", "error.log"),
      level: "error",
    }),
    new transports.File({
      filename: path.join("logs", "combined.log"),
    }),
  ],
});

logger.add(
  new transports.File({
    filename: path.join("logs", "http.log"),
    level: "http",
  })
);

export { logger };
