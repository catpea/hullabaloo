# persist

Use `persist` to remember a signal's value so it is still there the next time someone opens the page.

```js
persist: {
  localStorage: {
    exampleInputEmail1: {
      load: true,  // read the saved value and put it in the signal right away
      tabs: true,  // if the user has two tabs open, keep them in sync
    }
  }
}
```

---

## Options

| Option | What it does |
|--------|-------------|
| `load: true` | When the plugin starts, reads the last saved value from the browser and puts it straight into the signal. If nothing was ever saved, the signal keeps its current value. |
| `tabs: true` | If the user has your page open in two tabs and changes something in one, the other tab will automatically update too — like magic. |

Both options are optional. You can use either, both, or neither.

---

## How it works

Every time the signal's value changes, `persist` quietly saves it to the browser's
built-in storage. The next time the page loads, `load: true` reads it back.

You can see the saved values yourself: open your browser's DevTools, go to
**Application → Local Storage**, and look for keys starting with `hlb:`.

```
hlb:exampleInputEmail1  →  "hello@example.com"
```

---

## Works together with `binding`

```js
binding: { "#emailInput": "exampleInputEmail1" },
persist: {
  localStorage: {
    exampleInputEmail1: { load: true, tabs: true }
  }
}
```

Now the email input remembers what the user typed — even after they close and reopen the page.

---

## Adding more storage backends (coming soon)

The `persist:` feature is designed to support more places to save data in the future:

```js
persist: {
  localStorage: { ... },   // ✅ available now
  sessionStorage: { ... }, // 🔜 coming soon — forgets when the tab closes
  indexedDB: { ... },      // 🔜 coming soon — for larger data
}
```

---

Think of `persist` like a notebook your plugin carries around.
Every time something important changes, it writes it down.
When it wakes up again, it reads its notes and picks up right where it left off.
