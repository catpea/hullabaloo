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

export default class Binding {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Binding: the value you passed to binding: should be a collection of selectors and signal names, like this:\n\n` +
        `  binding: { "#myInput": "myValue" }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `The left side is a CSS selector for an input on the page. The right side is the name of the signal to connect it to.`
      );
      return;
    }

    for (const [selector, signalName] of Object.entries(configuration)) {
      if (typeof signalName !== 'string' || signalName.trim() === '') {
        console.error(
          `Binding: the signal name for "${selector}" should be a text string like "myValue".\n` +
          `You passed: ${JSON.stringify(signalName)}\n\n` +
          `Check your declare({ binding: { "${selector}": "mySignalName" } }).`
        );
        continue;
      }

      let el;
      try {
        el = document.querySelector(selector);
      } catch {
        console.error(
          `Binding: "${selector}" is not a valid CSS selector.\n` +
          `Try something like "#myInput" or "input[name='email']".\n` +
          `Check your declare({ binding: { "${selector}": "${signalName}" } }) for typos.`
        );
        continue;
      }

      if (!el) {
        console.error(
          `Binding: could not find an element on the page matching "${selector}".\n` +
          `Make sure the HTML element exists before this plugin starts, and that the selector is spelled correctly.\n` +
          `Check your declare({ binding: { "${selector}": "${signalName}" } }).`
        );
        continue;
      }

      const signal = ensureSignal(signalName, system);

      // Signal → input: when the signal changes, update the input's displayed value.
      const unsubscribeSignal = signal.subscribe((value) => {
        el.value = String(value ?? '');
      });

      // Input → signal: when the user types, update the signal.
      // Signal.set uses Object.is internally, so if the value hasn't actually changed
      // the signal won't fire again — no loops possible.
      const inputHandler = () => { signal.value = el.value; };
      el.addEventListener('input', inputHandler);

      system.disposables.add(unsubscribeSignal);
      system.disposables.add(() => el.removeEventListener('input', inputHandler));
    }
  }

}
