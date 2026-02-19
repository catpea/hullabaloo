# objects

Use `objects` to attach things to your plugin so you can reach them later with `this.`

```js
objects: { app, options, colors: [] }
```

After this runs, you can write:

- `this.app` — the main application
- `this.options` — the settings passed into your plugin
- `this.colors` — an empty list you can fill up later

Think of it like putting your tools on your workbench so they are always within reach.
