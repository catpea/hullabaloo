import Signal from '../../Signal.js';

function matchesRule(value, rule) {
  if (typeof rule === 'function') return Boolean(rule(value));
  if (rule === undefined) return Boolean(value);
  return Object.is(value, rule);
}

function ensureSignal(name, system) {
  if (system.signals[name] instanceof Signal) return system.signals[name];
  const signal = new Signal();
  system.signals[name] = signal;
  system.disposables.add(signal);
  Object.defineProperty(system, name, {
    get() { return this.signals[name].value; },
    set(v) { this.signals[name].value = v; },
    enumerable: true,
    configurable: true,
  });
  return signal;
}

export default class Combine {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Combine: the value you passed to combine: should look like this:\n\n` +
        `  combine: { ready: { loaded: true, started: true } }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `The outer { } holds the name of the new signal. The inner { } lists the signals that must all match.`
      );
      return;
    }

    for (const [targetSignalName, rules] of Object.entries(configuration)) {
      if (rules === null || typeof rules !== 'object' || Array.isArray(rules)) {
        console.error(
          `Combine: the rules for "${targetSignalName}" should be an object listing signals and what values they need to have, like this:\n\n` +
          `  combine: { ${targetSignalName}: { loaded: true, started: true } }\n\n` +
          `You passed: ${JSON.stringify(rules)}\n` +
          `Make sure the inner value uses curly braces { } and not square brackets [ ] or a single value.`
        );
        continue;
      }

      const sourceEntries = Object.keys(rules).map((sourceName) => {
        return [sourceName, ensureSignal(sourceName, system)];
      });

      const combined = Signal.combineLatest(...sourceEntries.map(([, signal]) => signal));
      const target = system.signals[targetSignalName] instanceof Signal
        ? system.signals[targetSignalName]
        : ensureSignal(targetSignalName, system);

      const unsubscribe = combined.subscribe((values = []) => {
        const latest = {};
        sourceEntries.forEach(([sourceName], index) => {
          latest[sourceName] = values[index];
        });

        const isMatch = Object.entries(rules).every(([sourceName, rule]) => {
          return matchesRule(latest[sourceName], rule);
        });

        target.value = isMatch ? latest : null;
      });

      system.disposables.add(unsubscribe);
      system.disposables.add(combined);
    }
  }

}
