# signals

Use `signals` to create values that your plugin can watch and react to.

```js
signals: { loaded: false, started: false, count: 0, name: 'Ada' }
```

After this runs, for each name you declared:

- `this.loaded` — reads the current value (`false` to start)
- `this.loaded = true` — changes the value and tells everyone who is watching
- `this.signals.loaded` — the Signal itself, if you want to subscribe to changes directly

Think of a signal like a scoreboard at a sports game — everyone can see it,
and the moment it changes, everyone notices.

---

## Subscribing to changes

```js
this.signals.loaded.subscribe(value => {
  console.log('loaded changed to:', value);
});
```

Or use the built-in helpers on your plugin:

```js
this.when('loaded', value => {
  console.log('loaded became truthy:', value);
});

this.unless('loaded', value => {
  console.log('loaded became falsy:', value);
});
```

---

## `autoSignal` — signals created automatically on demand

If you pass `autoSignal: true` when constructing your plugin, you never have to pre-declare
a signal before using it. Accessing any `this.signals.anything` that does not exist yet
will quietly create a `Signal(null)` for you right then and there.

```js
class MyPlugin extends Hullabaloo {
  constructor(options = {}, app) {
    super({ app, autoSignal: true }); // ← turn it on here

    this.declare({
      // Now this.signals.email is available immediately,
      // even before any feature has run — perfect for use
      // as a source or destination in filters:
      filters: [
        [this.signals.email, p => p.trim(), 'email:ready'],
      ],
    });
  }
}
```

Without `autoSignal`, `this.signals.email` inside a `declare({})` argument would be
`undefined` because signals have not been created yet when the list is built.
`autoSignal: true` solves this — any name you touch becomes a real Signal instantly.

**When to use it:** turn it on when you want to use `this.signals.name` as a source
or destination inside `filters:`, or when you prefer a style where signals come into
existence naturally as you use them rather than being listed up front.

**When to leave it off:** the default (`autoSignal: false`) is more explicit — every signal
must be declared in `signals:` before it can be used, which makes it easy to see at a glance
exactly what signals your plugin has.
