# buttons

Use `buttons` to wire up clicks on the page to actions in your plugin.

```js
buttons: { 'button#hello': 'say:hello' }
```

After this runs, whenever someone clicks the `<button id="hello">` on the page,
your plugin will automatically fire the `say:hello` event.

You can wire up as many buttons as you like:

```js
buttons: {
  'button#hello':  'say:hello',
  'button#goodbye':'say:goodbye',
  '.reset-btn':    'app:reset',
}
```

The left side is a CSS selector pointing to a button on the page.
The right side is the event to fire, written as `namespace:action`.

Think of buttons like light switches — you connect the switch to the light once,
and after that anyone can flip it.
