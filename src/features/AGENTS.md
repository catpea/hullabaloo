# Instructions for AI Agents — Hullabaloo Features

Hullabaloo is a declarative programming framework aimed at young and beginner programmers.
Features are the heart of the system. Read this file carefully before adding or modifying any feature.

---

## What a feature is

A feature is a plain ES6 class that lives in its own directory inside `src/features/`.
Each feature directory contains exactly two files:

```
src/features/my-feature/
  MyFeature.js   — the implementation
  README.md      — a beginner-friendly explanation
```

Features are registered in `src/Hullabaloo.js` in the `features` object and invoked via `declare()`.

---

## How a feature is called

When a plugin calls `this.declare({ myFeature: { ... } })`, Hullabaloo does:

```js
new this.features['myFeature'](config, this);
```

So every feature class receives exactly two arguments in its constructor:

| Argument        | Type                | What it is                                     |
|-----------------|---------------------|------------------------------------------------|
| `configuration` | plain object        | The value the user passed for this feature key |
| `system`        | Hullabaloo instance | The plugin that called `declare()`             |

The feature sets things up on `system` and then its job is done.
Features do not need to return anything.

---

## What a feature can use on `system`

| Property / method             | What it does                                          |
|-------------------------------|-------------------------------------------------------|
| `system.signals`              | Namespace for Signal instances (may be a Proxy — see autoSignal below) |
| `system.region`               | Plain object namespace — store DOM element references |
| `system.disposables`          | Disposable — register cleanup with `.add()`           |
| `system.on(event, handler)`   | Subscribe to an event; returns an unsubscribe fn      |
| `system.emit(event, ...args)` | Fire an event                                         |
| `system[name] = value`        | Attach anything directly to the plugin instance       |

Never overwrite `disposables`, `signals`, `features`, `declare`, `when`, `unless`,
`dispose`, `on`, `off`, `once`, `emit`, or `uuid`. These are Hullabaloo internals.

---

## Rules for writing a new feature

### 1. One directory, one class, one README

```
src/features/my-feature/MyFeature.js
src/features/my-feature/README.md
```

### 2. Register it in `src/Hullabaloo.js`

Add the import at the top alongside the others:

```js
import MyFeature from './features/my-feature/MyFeature.js';
```

Add it to the `features` object:

```js
features = {
  // ... existing features ...
  myFeature: MyFeature,
};
```

The key name must exactly match what users will write in `declare({ myFeature: ... })`.

### 3. Validate configuration immediately — with kind errors

The very first thing a feature constructor does is check that `configuration` is the right shape.
If it is not, call `console.error()` with a message that:

- Says which feature had the problem (`Buttons:`, `Regions:`, etc.)
- Shows what the user passed
- Shows a correct example using the exact `declare({ ... })` syntax
- Does **not** use technical jargon the user would not understand
- Then `return` — do not crash, do not throw

For individual bad entries inside the configuration, use `console.error()` and `continue` so
the rest of the entries still work.

Example pattern:

```js
constructor(configuration, system) {
  if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
    console.error(
      `MyFeature: the value you passed to myFeature: should look like this:\n\n` +
      `  myFeature: { name: 'value' }\n\n` +
      `You passed: ${JSON.stringify(configuration)}\n` +
      `Make sure you are using curly braces { }.`
    );
    return;
  }

  for (const [key, value] of Object.entries(configuration)) {
    if (/* something is wrong with this entry */) {
      console.error(/* kind explanation */);
      continue;
    }
    // do the actual work
  }
}
```

### 4. Register cleanup in disposables

Any event subscriptions, DOM event listeners, or other resources must be registered
with `system.disposables.add(...)` so they are cleaned up automatically when the plugin stops.

```js
// event subscription
const unsubscribe = system.on('something', handler);
system.disposables.add(unsubscribe);

// DOM listener
el.addEventListener('click', handler);
system.disposables.add(() => el.removeEventListener('click', handler));

// objects with a dispose() method
system.disposables.add(myResource);
```

### 5. Signals belong in `system.signals`, with a getter/setter on the system

When a feature creates a Signal, store it in `system.signals[name]` and define a
getter/setter on the system so users can write `this.loaded` instead of `this.signals.loaded.value`:

```js
const signal = new Signal(initialValue);
system.signals[name] = signal;
system.disposables.add(signal);
Object.defineProperty(system, name, {
  get() { return this.signals[name].value; },
  set(v) { this.signals[name].value = v; },
  enumerable: true,
  configurable: true,
});
```

Use this helper (copy it into the feature file, do not import from a shared file):

```js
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
```

### 6. Features that work with signals should use `ensureSignal`

If a feature needs a signal that the user may not have declared explicitly in `signals:`,
use the `ensureSignal` helper (copied locally into the feature file) rather than checking
and throwing. This lets features work in any declaration order.

The `binding` and `content` features are a good example — `content` may be listed before
`binding` in the declaration, yet both share the same signal. `ensureSignal` in each means
whichever runs first creates the signal, and whichever runs second simply finds it.

**Important:** when `autoSignal: true` is active (see below), `system.signals` is a Proxy and
`system.signals[name]` will auto-create a signal if one does not exist. The `ensureSignal`
helper still works correctly in this case — the `instanceof Signal` check returns true immediately.

### 7. The `autoSignal` constructor option

Plugins can be constructed with `super({ app, autoSignal: true })` to wrap `system.signals`
in a Proxy. When `autoSignal` is enabled:

- Accessing any `system.signals[name]` that does not yet exist **automatically creates**
  `Signal(null)`, registers it with disposables, and defines the getter/setter on `system`.
- This solves the evaluation-order problem: `this.signals.myName` inside a `declare({})` argument
  is evaluated before any features run, so without `autoSignal` it would be `undefined`. With
  `autoSignal: true` it is always a live Signal.
- The Proxy only intercepts string property names and ignores anything in `Object.prototype`
  (so `toString`, `valueOf`, etc. are never accidentally turned into signals).

When `autoSignal: false` (the default), `system.signals` is a plain `{}` — no magic, no Proxy.
Existing plugins that do not opt in are completely unaffected.

### 8. The `filters` feature — pipeline convention

The `filters` feature is special: it is also exported from `index.js` as both `Filters` and `filters`
so users can call `Filters.fromEvent(emitter, 'event')` in their declarations.

Every pipeline is `[source, ...transforms, destination]`:
- **Source**: a string event (`'say:hello'`), a Signal, or `Filters.fromEvent(emitter, event)`
- **Transforms**: strings (system method names), anonymous functions, system method references
  (`this.myMethod`), or factory results (`this.wrapper({ option: value })`)
- **Destination**: a string event (calls `system.emit`) or a Signal (sets `.value`)

Transforms are called with `await` — they may be async. A transform that returns `undefined`
or `null` drops the packet and stops the pipeline (useful for conditional filtering).

System method references are detected by comparing `fn === system[methodName]` across
the prototype chain, so the correct `this` context is always preserved.

### 9. The `persist` feature — backend convention

The `persist` feature uses a two-level configuration: backend name → signal name → options.

```js
persist: {
  localStorage: {              // backend name
    mySignal: {                // signal name
      load: true,              // read saved value into signal on startup
      tabs: true,              // sync across browser tabs via storage event
    }
  }
}
```

When adding a new backend (e.g. `sessionStorage`, `indexedDB`):

1. Write a `setupBackendName(config, system)` function in `Persist.js`
2. Add it to the `BACKENDS` map at the bottom of the file
3. The outer loop in `Persist` will call it automatically when that key appears in the config
4. Document it in `persist/README.md`

Storage keys use the prefix `hlb:` (e.g. `hlb:mySignal`) so they are easy to spot in DevTools.
Values are serialised with `JSON.stringify` / `JSON.parse`.
Always wrap storage reads and writes in try/catch — storage can be unavailable (private mode,
storage full, non-browser environment).

### 10. DOM features are browser-only

Features that use `document` (`regions`, `buttons`) or `window` (`persist`) only work in a browser.
That is fine — this framework targets web apps. Do not add Node.js fallbacks.

---

## Writing the README.md

Every feature directory needs a `README.md` written for a beginner. It must include:

1. **One sentence** explaining what the feature does in plain English
2. **A code example** showing exactly how to use it in `declare({ ... })`
3. **What it gives you** — list the properties or behaviors available after declaring it
4. **An analogy** — compare it to something from everyday life

Keep it short. Avoid words like "reactive", "subscription", "instance", or "lifecycle".
Write as if you are explaining it to a curious 12-year-old who loves making things.

---

## The tone rule — most important of all

This framework is HyperCard for a new generation.
Every error message, every README, every comment is a teaching moment.

Be warm. Be clear. Never make the reader feel stupid.
Show the correct code. Point exactly to what is wrong.
Assume the reader is smart and just hasn't seen this before.
