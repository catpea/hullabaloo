# emitter

Use `emitter` to define what your plugin does when events are fired.

```js
emitter: {
  say: {
    hello:   () => this.hello(),
    goodbye: () => this.goodbye(),
  }
}
```

After this runs, whenever `say:hello` is fired (by a button, by code, by anything),
your plugin will call `this.hello()`.

Events are written as `namespace:action` — the namespace is the group name,
and the action is the specific thing that happened.

This works beautifully together with `buttons`:

```js
buttons: { 'button#hello': 'say:hello' },   // click fires the event
emitter: { say: { hello: () => this.hello() } }, // event runs the function
```

Think of the emitter like a telephone switchboard — it connects incoming calls to the right person.
