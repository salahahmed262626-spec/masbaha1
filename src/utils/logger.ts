type LogLevel = 'info' | 'warn' | 'error';

const PREFIX = '[Misbaha]';

function log(level: LogLevel, message: string, data?: unknown): void {
  const timestamp = new Date().toISOString().slice(11, 19);
  const formatted = `${PREFIX}[${level.toUpperCase()}][${timestamp}] ${message}`;
  if (__DEV__) {
    switch (level) {
      case 'error':
        console.error(formatted, data ?? '');
        break;
      case 'warn':
        console.warn(formatted, data ?? '');
        break;
      default:
        console.log(formatted, data ?? '');
    }
  }
}

export const logger = {
  info: (message: string, data?: unknown) => log('info', message, data),
  warn: (message: string, data?: unknown) => log('warn', message, data),
  error: (message: string, data?: unknown) => log('error', message, data),
};
