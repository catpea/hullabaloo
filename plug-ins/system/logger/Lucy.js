import ConsoleOutput from './ConsoleOutput.js';
import LucyOutput from './LucyOutput.js';

function createPriorityMap(levels) {
  const priority = new Map();
  levels.forEach((level, index) => {
    priority.set(level, index);
  });
  return priority;
}

export default class Lucy {
  static get LEVELS() {
    return LucyOutput.LEVELS;
  }

  static get LEVEL_ALIASES() {
    return LucyOutput.LEVEL_ALIASES;
  }

  static canonicalLevel(level) {
    return LucyOutput.canonicalLevel(level, 'Lucy');
  }

  #priority = createPriorityMap(Lucy.LEVELS);
  #outputs;
  #disposed = false;

  constructor(options = {}) {
    this.#validateOptions(options);

    const outputs = this.#resolveOutputs(options.outputs);
    this.#outputs = outputs.map((output) => this.#normalizeOutput(output));

    this.#installLevelMethods();
  }

  get levels() {
    return [...Lucy.LEVELS];
  }

  log(level, ...args) {
    this.write(level, args);
  }

  write(level, args = []) {
    if (this.#disposed) return;

    const entryLevel = Lucy.canonicalLevel(level);
    const entry = {
      level: entryLevel,
      timestamp: new Date(),
      args,
      message: args[0]
    };

    for (const output of this.#outputs) {
      if (!this.#shouldWrite(entryLevel, output.level)) continue;
      this.#writeToOutput(output, entry);
    }
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;

    for (const output of this.#outputs) {
      if (typeof output?.dispose !== 'function') continue;
      try {
        output.dispose();
      } catch (error) {
        console.error(error);
      }
    }
  }

  #validateOptions(options) {
    if (options == null || typeof options !== 'object' || Array.isArray(options)) {
      throw new TypeError('Lucy: options must be an object');
    }

    if (Object.hasOwn(options, 'levels')) {
      throw new TypeError('Lucy: levels are fixed to POSIX syslog levels and cannot be configured');
    }
  }

  #resolveOutputs(outputs) {
    if (outputs == null) {
      return [ConsoleOutput()];
    }

    if (!Array.isArray(outputs)) {
      throw new TypeError('Lucy: outputs must be an array');
    }

    if (outputs.length === 0) {
      return [ConsoleOutput()];
    }

    return outputs;
  }

  #normalizeOutput(output) {
    const normalized = typeof output === 'function'
      ? { write: output }
      : output;

    if (!normalized || typeof normalized.write !== 'function') {
      throw new TypeError('Lucy: each output must be a function or object with write(entry)');
    }

    const level = Lucy.canonicalLevel(normalized.level ?? 'debug');

    if (typeof output === 'function') {
      return {
        write: output,
        level
      };
    }

    normalized.level = level;
    return normalized;
  }

  #shouldWrite(entryLevel, outputLevel) {
    const entryPriority = this.#priority.get(entryLevel);
    const outputPriority = this.#priority.get(outputLevel);
    if (entryPriority == null || outputPriority == null) return false;
    return entryPriority <= outputPriority;
  }

  #writeToOutput(output, entry) {
    try {
      const result = output.write.call(output, entry);
      if (result && typeof result.then === 'function') {
        result.catch((error) => console.error(error));
      }
    } catch (error) {
      console.error(error);
    }
  }

  #installLevelMethods() {
    for (const level of Lucy.LEVELS) {
      this[level] = (...args) => {
        this.write(level, args);
      };
    }

    for (const [alias, canonical] of Object.entries(Lucy.LEVEL_ALIASES)) {
      if (typeof this[alias] === 'function') continue;
      this[alias] = (...args) => {
        this.write(canonical, args);
      };
    }
  }
}
