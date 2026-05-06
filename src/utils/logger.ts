export function log(message: string, level: 'info' | 'warn' | 'error' = 'info'): void {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const prefix = `[${timestamp}]`;

  switch (level) {
    case 'warn':
      console.warn(`${prefix} [WARN] ${message}`);
      break;
    case 'error':
      console.error(`${prefix} [ERROR] ${message}`);
      break;
    default:
      console.log(`${prefix} [INFO] ${message}`);
  }
}

export function logDebug(message: string): void {
  if (process.env.DEBUG) {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    console.log(`${timestamp} [DEBUG] ${message}`);
  }
}