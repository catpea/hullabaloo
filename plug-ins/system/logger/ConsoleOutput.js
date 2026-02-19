import LucyOutput from './LucyOutput.js';

export class ConsoleOutput extends LucyOutput {
  constructor({ level = 'info', format = LucyOutput.defaultFormatter } = {}) {
    super(
      {
        type: 'console',
        level,
        format
      },
      'ConsoleOutput'
    );
  }

  write(entry) {
    const line = this.format(entry);
    const methodName = LucyOutput.CONSOLE_METHOD_BY_LEVEL[entry.level] ?? 'log';
    const method = typeof console[methodName] === 'function' ? console[methodName] : console.log;
    method.call(console, line);
  }
}

export default function createConsoleOutput(options = {}) {
  return new ConsoleOutput(options);
}
