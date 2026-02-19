import Signal from '../../Signal.js';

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

export default class Capture {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Capture: the value you passed to capture: should be a collection of event names, like this:\n\n` +
        `  capture: { started: true, loaded: true }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Make sure you are using curly braces { } with event names on the left.`
      );
      return;
    }

    for (const [eventName, mapperOrRule] of Object.entries(configuration)) {
      if (mapperOrRule !== undefined && typeof mapperOrRule !== 'boolean' && typeof mapperOrRule !== 'function') {
        console.error(
          `Capture: the value for "${eventName}" should be true, false, or a function — but you passed: ${JSON.stringify(mapperOrRule)}\n\n` +
          `Here are the three ways to use capture:\n\n` +
          `  capture: { "${eventName}": true }           — stores true or false when the event fires\n` +
          `  capture: { "${eventName}": undefined }      — stores whatever value the event sends\n` +
          `  capture: { "${eventName}": (v) => v.name } — runs a function to pick what to store`
        );
        continue;
      }

      const signal = ensureSignal(eventName, system);
      const unsubscribe = system.on(eventName, (...args) => {
        const payload = args.length <= 1 ? args[0] : args;

        if (typeof mapperOrRule === 'function') {
          signal.value = mapperOrRule(payload, ...args);
          return;
        }

        if (mapperOrRule === undefined) {
          signal.value = payload;
          return;
        }

        signal.value = Object.is(payload, mapperOrRule);
      });
      system.disposables.add(unsubscribe);
    }
  }

}
