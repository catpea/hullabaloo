# capture

Use `capture` to listen for events and automatically save what happened into a signal.

```js
capture: { started: true, loaded: true }
```

After this runs, whenever you write `this.emit('started', true)` somewhere in your plugin,
the value `true` is automatically saved into `this.started`.

You can also use a function to pick exactly what to save:

```js
capture: { username: (value) => value.trim() }
```

Think of capture like a catcher's mitt — whenever an event comes flying in, it grabs it and holds onto it for you.
