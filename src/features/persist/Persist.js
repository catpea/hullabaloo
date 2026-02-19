import Signal from '../../Signal.js';

// ─────────────────────────────────────────────────────────────
// Signal helper
// ─────────────────────────────────────────────────────────────

function ensureSignal(name, system) {
  if (system.signals[name] instanceof Signal) return system.signals[name];
  const signal = new Signal(null);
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

// ─────────────────────────────────────────────────────────────
// localStorage backend
// ─────────────────────────────────────────────────────────────

// Keys are prefixed so they are easy to spot in the browser DevTools.
// Example: hlb:exampleInputEmail1
function storageKey(name) {
  return `hlb:${name}`;
}

function readStorage(name) {
  try {
    const raw = localStorage.getItem(storageKey(name));
    if (raw === null) return undefined; // nothing saved yet
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function writeStorage(name, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(storageKey(name));
    } else {
      localStorage.setItem(storageKey(name), JSON.stringify(value));
    }
  } catch {
    console.error(
      `Persist: could not save "${name}" to localStorage.\n` +
      `Storage might be full, or the browser is blocking it (e.g. private mode with restrictions).\n` +
      `The signal will still work — it just won't be remembered after the page closes.`
    );
  }
}

function setupLocalStorage(config, system) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    console.error(
      `Persist: the value of localStorage: should be a collection of signal names and options, like this:\n\n` +
      `  persist: {\n` +
      `    localStorage: { myValue: { load: true, tabs: true } }\n` +
      `  }\n\n` +
      `You passed: ${JSON.stringify(config)}`
    );
    return;
  }

  if (typeof localStorage === 'undefined') {
    console.error(
      `Persist: localStorage is not available in this environment.\n` +
      `This feature only works inside a web browser.\n` +
      `If you are running this in Node.js or a test environment, remove the persist: section for now.`
    );
    return;
  }

  for (const [signalName, options] of Object.entries(config)) {
    if (options === null || typeof options !== 'object' || Array.isArray(options)) {
      console.error(
        `Persist: the options for "${signalName}" should look like this:\n\n` +
        `  localStorage: { "${signalName}": { load: true, tabs: true } }\n\n` +
        `You passed: ${JSON.stringify(options)}\n` +
        `Both load and tabs are optional — set the ones you need to true.`
      );
      continue;
    }

    const { load = false, tabs = false } = options;
    const signal = ensureSignal(signalName, system);

    // load: true — fill the signal from storage as soon as the plugin sets up.
    // This runs before the write subscription so the load itself is not re-written needlessly.
    if (load) {
      const stored = readStorage(signalName);
      if (stored !== undefined) signal.value = stored;
    }

    // Subscribe to future signal changes and write them to localStorage.
    // autorun=false so we do not immediately re-write the value we just loaded.
    const unsubscribeWrite = signal.subscribe((value) => {
      writeStorage(signalName, value);
    }, false);
    system.disposables.add(unsubscribeWrite);

    // tabs: true — accept updates from other browser tabs.
    // The browser fires the storage event on every tab *except* the one that wrote,
    // so there is no loop: Tab A writes → Tab B gets the event → Tab B's signal updates
    // → Tab B writes → Tab A gets the event → and so on only if the user acts in Tab B.
    if (tabs) {
      const key = storageKey(signalName);
      const tabHandler = (event) => {
        if (event.key !== key) return;
        try {
          const value = event.newValue === null ? null : JSON.parse(event.newValue);
          signal.value = value;
        } catch {
          console.error(
            `Persist: could not read the updated value for "${signalName}" that arrived from another tab.\n` +
            `The value in that tab may not have been saved correctly.`
          );
        }
      };
      window.addEventListener('storage', tabHandler);
      system.disposables.add(() => window.removeEventListener('storage', tabHandler));
    }
  }
}

// ─────────────────────────────────────────────────────────────
// Feature class
// ─────────────────────────────────────────────────────────────

const BACKENDS = {
  localStorage: setupLocalStorage,
};

export default class Persist {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Persist: the value you passed to persist: should name a storage backend, like this:\n\n` +
        `  persist: {\n` +
        `    localStorage: { myValue: { load: true, tabs: true } }\n` +
        `  }\n\n` +
        `You passed: ${JSON.stringify(configuration)}`
      );
      return;
    }

    for (const [backend, config] of Object.entries(configuration)) {
      if (!(backend in BACKENDS)) {
        console.error(
          `Persist: "${backend}" is not a supported storage backend.\n` +
          `The storage backends available right now are: ${Object.keys(BACKENDS).join(', ')}.\n` +
          `Check your declare({ persist: { "${backend}": ... } }) for typos.`
        );
        continue;
      }
      BACKENDS[backend](config, system);
    }
  }

}
