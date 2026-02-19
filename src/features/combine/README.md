# combine

Use `combine` to create a signal that only becomes true when several other signals all have the right values at the same time.

```js
combine: { ready: { loaded: true, started: true } }
```

After this runs, `this.ready` will only be truthy when both `this.loaded` is `true` AND `this.started` is `true`. The moment either one changes away from `true`, `this.ready` goes back to `null`.

Think of it like a launchpad checklist — the rocket only launches when every single item on the list is checked off.
