# filters

Use `filters` to describe how data flows through your plugin — where it comes from,
how it gets transformed step by step, and where it ends up.

Each pipeline is one line inside the `filters:` array.

```js
filters: [
  ['say:hello', 'dumpPacket', 'new:event'],
]
```

This reads as: *"when `say:hello` fires, run it through `dumpPacket`, then fire `new:event`."*

---

## The three parts of a pipeline

```
[ source,  ...transforms,  destination ]
```

| Position | What it is | Examples |
|---|---|---|
| **First** | Where data comes from | `'say:hello'`, a Signal, `Filters.fromEvent(emitter, 'click')` |
| **Middle** | Steps that process the data | `'myMethod'`, `p => p.toUpperCase()`, `this.decorate` |
| **Last** | Where the result goes | `'new:event'`, a Signal |

---

## Sources

```js
// A system event — fires whenever this.emit('say:hello', data) is called
['say:hello', ...]

// A signal — fires whenever the signal's value changes
[this.signals.myValue, ...]

// Any other emitter, or this plugin itself
[Filters.fromEvent(someOtherThing, 'click'), ...]
```

## Transforms

Transforms receive the data, do something with it, and return the new data.
The return value becomes the input to the next step.
If a transform returns nothing, the pipeline stops there (useful for filtering).

```js
// Call a method on your plugin by name (most readable)
['say:hello', 'dumpPacket', 'new:event']

// Inline arrow function
['say:hello', p => p.toUpperCase(), 'new:event']

// Method reference — same as the string form, but typed
['say:hello', this.dumpPacket, 'new:event']

// Wrapped method with options
['say:hello', this.wrappedMultiplier({ factor: 5 }), 'new:event']

// Chain as many transforms as you like
['say:hello', 'clean', 'decorate', 'dumpPacket', 'new:event']
```

## Destinations

```js
// Fire a system event with the result
[..., 'new:event']

// Set a signal's value directly
[..., this.signals.myValue]
```

---

## Full example

```js
filters: [
  // When the user says hello, log it and fire a new event
  ['say:hello', 'dumpPacket', 'new:event'],

  // When the email input changes, turn it uppercase and show it
  [this.signals.exampleInputEmail1, p => p.toUpperCase(), 'print:text'],

  // Use a method factory to pass options
  [mySignal, this.wrappedMultiplier({ factor: 5 }), this.signals.result],
],
```

And the methods in your plugin look like this:

```js
async dumpPacket(packet) {
  console.log(packet);
  return packet; // always return the packet to keep the pipeline going
}
```

---

Think of each pipeline like an assembly line. Raw material comes in one end,
workers reshape it step by step, and the finished product comes out the other end.
You just describe the line — Hullabaloo runs it for you.
