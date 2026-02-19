const POSIX_LEVELS = Object.freeze([
  'emerg',
  'alert',
  'crit',
  'err',
  'warning',
  'notice',
  'info',
  'debug'
]);

const POSIX_LEVEL_SET = new Set(POSIX_LEVELS);

const LEVEL_ALIASES = Object.freeze({
  emergency: 'emerg',
  critical: 'crit',
  fatal: 'crit',
  error: 'err',
  warn: 'warning'
});

const CONSOLE_METHOD_BY_LEVEL = Object.freeze({
  emerg: 'error',
  alert: 'error',
  crit: 'error',
  err: 'error',
  warning: 'warn',
  notice: 'info',
  info: 'info',
  debug: 'debug'
});

export default class LucyOutput {
  static get LEVELS() {
    return POSIX_LEVELS;
  }

  static get LEVEL_ALIASES() {
    return LEVEL_ALIASES;
  }

  static get CONSOLE_METHOD_BY_LEVEL() {
    return CONSOLE_METHOD_BY_LEVEL;
  }

  static canonicalLevel(level, source = 'LucyOutput') {
    if (typeof level !== 'string' || level.trim() === '') {
      throw new TypeError(`${source}: level must be a non-empty string`);
    }

    const normalized = level.trim().toLowerCase();
    const canonical = LEVEL_ALIASES[normalized] ?? normalized;

    if (!POSIX_LEVEL_SET.has(canonical)) {
      throw new RangeError(
        `${source}: level must be one of ${POSIX_LEVELS.join(', ')}`
      );
    }

    return canonical;
  }

  static formatArg(value) {
    if (value instanceof Error) {
      return value.stack || `${value.name}: ${value.message}`;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number' || typeof value === 'boolean' || value == null) {
      return String(value);
    }

    try {
      const seen = new WeakSet();
      return JSON.stringify(value, (key, current) => {
        if (current instanceof Error) {
          return {
            name: current.name,
            message: current.message,
            stack: current.stack
          };
        }

        if (typeof current === 'object' && current !== null) {
          if (seen.has(current)) return '[Circular]';
          seen.add(current);
        }

        return current;
      });
    } catch {
      return String(value);
    }
  }

  static defaultFormatter(entry) {
    const message = entry.args.map((value) => LucyOutput.formatArg(value)).join(' ');
    return `${entry.timestamp.toISOString()} [${entry.level}] ${message}`;
  }

  constructor({ type = 'output', level = 'debug', format = LucyOutput.defaultFormatter } = {}, source = 'LucyOutput') {
    if (typeof type !== 'string' || type.trim() === '') {
      throw new TypeError(`${source}: type must be a non-empty string`);
    }

    if (typeof format !== 'function') {
      throw new TypeError(`${source}: format must be a function`);
    }

    this.type = type.trim();
    this.level = LucyOutput.canonicalLevel(level, source);
    this.format = format;
  }
}
