type LogLevel = 'info' | 'warn' | 'error'

type LogContext = Record<string, unknown>

function log(level: LogLevel, msg: string, context?: LogContext) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg,
    ...context,
  }

  if (process.env.NODE_ENV === 'production') {
    console[level](JSON.stringify(entry))
  } else {
    const prefix = level === 'error' ? '🔴' : level === 'warn' ? '🟡' : '🟢'
    console[level](`${prefix} [${entry.ts}] ${msg}`, context ?? '')
  }
}

export const logger = {
  info: (msg: string, context?: LogContext) => log('info', msg, context),
  warn: (msg: string, context?: LogContext) => log('warn', msg, context),
  error: (msg: string, context?: LogContext) => log('error', msg, context),
}
