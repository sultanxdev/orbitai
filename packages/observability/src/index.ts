export interface LogCorrelation {
  tenantId?: string;
  deploymentId?: string;
  callId?: string;
  workflowVersion?: string;
  toolInvocationId?: string;
}

export type LogLevel = "debug" | "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN = /(secret|token|password|api[-_]?key|authorization|signature|cookie)/i;
const PHONE_KEY_PATTERN = /^(phone|callerNumber|calledNumber|mobile|contactNumber)$/i;
const PHONE_VALUE_PATTERN = /(?:\+91[\s-]?)?[6-9]\d{9}|\+\d{8,15}/g;

/**
 * Redacts phone numbers and secret keys recursively before writing structured logs.
 */
export function redactLogPayload(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replace(PHONE_VALUE_PATTERN, "[REDACTED_PHONE]");
  }
  if (Array.isArray(value)) {
    return value.map(redactLogPayload);
  }
  if (value !== null && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        output[key] = "[REDACTED_SECRET]";
      } else if (PHONE_KEY_PATTERN.test(key) && typeof entry === "string") {
        output[key] = "[REDACTED_PHONE]";
      } else {
        output[key] = redactLogPayload(entry);
      }
    }
    return output;
  }
  return value;
}

export interface StructuredLogger {
  info(event: string, data?: Record<string, unknown>): void;
  warn(event: string, data?: Record<string, unknown>): void;
  error(event: string, data?: Record<string, unknown>): void;
}

export function createLogger(
  service: string,
  baseCorrelation: LogCorrelation = {},
  sink: (line: string) => void = (line) => console.log(line)
): StructuredLogger {
  const write = (level: LogLevel, event: string, data?: Record<string, unknown>) => {
    const entry = redactLogPayload({
      timestamp: new Date().toISOString(),
      level,
      service,
      event,
      ...baseCorrelation,
      ...(data ?? {})
    });
    sink(JSON.stringify(entry));
  };

  return {
    info: (event, data) => write("info", event, data),
    warn: (event, data) => write("warn", event, data),
    error: (event, data) => write("error", event, data)
  };
}
