# binding

Use `binding` to connect an input on the page to a signal so they always stay in sync.

```js
binding: { "#myInput": "myValue" }
```

After this runs:

- When a user types into `#myInput`, `this.myValue` updates automatically.
- When your code sets `this.myValue = "hello"`, the input on the page shows `"hello"` automatically.

They mirror each other. Change one and the other follows — no extra code needed.

```js
// Your code can read or write the signal directly:
console.log(this.myValue);  // whatever the user typed
this.myValue = 'prefilled'; // sets the input on the page too
```

There are no infinite loops to worry about. The signal is smart enough to know when a value
has not actually changed, and will quietly ignore the update.

Think of binding like tying a string between a puppet and your hand —
move your hand and the puppet moves, and if the puppet moves it pulls your hand too.
