import Signal from '../../Signal.js';

export default class Signals {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Signals: the value you passed to signals: should be a collection of names and starting values, like this:\n\n` +
        `  signals: { loaded: false, count: 0, name: 'Ada' }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Make sure you are using curly braces { } with names on the left and starting values on the right.`
      );
      return;
    }

    for (const [name, initialValue] of Object.entries(configuration)) {
      if (system.signals[name] instanceof Signal) {
        system.signals[name].value = initialValue;
      } else {
        const signal = new Signal(initialValue);
        system.signals[name] = signal;
        system.disposables.add(signal);
        Object.defineProperty(system, name, {
          get() { return this.signals[name].value; },
          set(v) { this.signals[name].value = v; },
          enumerable: true,
          configurable: true,
        });
      }
    }
  }

}
