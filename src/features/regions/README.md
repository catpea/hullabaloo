# regions

Use `regions` to connect your plugin to parts of the page so you can change what people see.

```js
regions: { hello: '#helloRegion', sidebar: '.sidebar' }
```

After this runs:

- `this.region.hello` — the HTML element with `id="helloRegion"`
- `this.region.sidebar` — the HTML element with the class `sidebar`

Then you can do things like:

```js
this.region.hello.textContent = 'Hello!'
this.region.sidebar.style.display = 'none'
```

Any CSS selector works on the right side — `#id`, `.class`, `section > p`, anything you can use in a stylesheet.

Think of regions like giving nicknames to parts of your page so your plugin knows exactly where to look.
