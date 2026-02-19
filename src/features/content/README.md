# content

Use `content` to automatically send a signal's value into a region on the page.

```js
content: { myValue: 'hello' }
```

After this runs, whenever `this.myValue` changes, the text inside `this.region.hello`
updates on the page automatically. You don't have to do anything — it just happens.

This works beautifully together with `binding`:

```js
regions: { hello: '#helloRegion' },
binding: { "#myInput": "myValue" },  // user types → signal updates
content:  { myValue: 'hello' },      // signal updates → region updates
```

Now when a user types into `#myInput`, `#helloRegion` shows what they are typing — live.

The left side of `content:` is a signal name. The right side is a region name
from your `regions:` declaration.

Think of content like a live scoreboard — the moment the score changes,
everyone looking at the board sees the new number straight away.
