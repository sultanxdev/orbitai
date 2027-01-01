export interface LogContext {
  requestId?: string;
  enquiryId?: string;
  callId?: string;
  roomName?: string;
  workspaceId?: string;
  projectId?: string;
  [key: string]: unknown;
}

export type LogLevel = "debug" | "info" | "warn" | "error";

function emit(level: LogLevel, message: string, context?: LogContext) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...(context ?? {}),
  };

  const line = JSON.stringify(payload);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export function createLogger(baseContext: LogContext = {}) {
  const write = (level: LogLevel, message: string, extra?: LogContext) => {
    emit(level, message, extra ? { ...baseContext, ...extra } : baseContext);
  };

  return {
    debug: (message: string, extra?: LogContext) => write("debug", message, extra),
    info: (message: string, extra?: LogContext) => write("info", message, extra),
    warn: (message: string, extra?: LogContext) => write("warn", message, extra),
    error: (message: string, extra?: LogContext) => write("error", message, extra),
    child: (extra: LogContext) => createLogger({ ...baseContext, ...extra }),
  };
}

export const logger = createLogger({ service: "orbitai" });
