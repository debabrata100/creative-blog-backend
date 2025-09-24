function log(level: string, msg: string, meta?: unknown) {
  const timestamp = new Date().toISOString();
  const baseLog = `[${timestamp}] [${level.toUpperCase()}]: ${msg}`;
  if (meta) {
    console.log(baseLog, meta);
  } else {
    console.log(baseLog);
  }
}

export const logger = {
  info: (msg: string, meta?: unknown) => log("info", msg, meta),
  warn: (msg: string, meta?: unknown) => log("warn", msg, meta),
  error: (msg: string, meta?: unknown) => log("error", msg, meta),
};
