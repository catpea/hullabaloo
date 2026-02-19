import Signal from '../../Signal.js';

// ─────────────────────────────────────────────────────────────
// Source
// ─────────────────────────────────────────────────────────────

function subscribeToSource(source, handler, system, index) {
  // String event on the system: 'say:hello'
  if (typeof source === 'string') {
    return system.on(source, handler);
  }

  // Any Signal instance
  if (source instanceof Signal) {
    return source.subscribe(handler, false); // false = don't fire immediately on setup
  }

  // Filters.fromEvent(emitter, 'event') — any external emitter
  if (source && source._fromEvent === true) {
    const { emitter, event } = source;
    emitter.on(event, handler);
    return () => {
      if (typeof emitter.off === 'function')              emitter.off(event, handler);
      else if (typeof emitter.removeListener === 'function') emitter.removeListener(event, handler);
    };
  }

  console.error(
    `Filters: pipeline #${index + 1} — the first item (the source) must be an event string like 'say:hello',\n` +
    `a Signal, or Filters.fromEvent(emitter, 'event').\n` +
    `You passed: ${JSON.stringify(source)}`
  );
  return null;
}

// ─────────────────────────────────────────────────────────────
// Transforms
// ─────────────────────────────────────────────────────────────

// Checks whether a function is a method defined on the system (by reference).
// This lets the user write `this.myMethod` in a pipeline without calling it,
// and the pipeline will still call it with the correct `this` binding.
function findSystemMethod(fn, system) {
  const proto = Object.getPrototypeOf(system);
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (typeof proto[key] === 'function' && proto[key] === fn) return key;
  }
  for (const key of Object.getOwnPropertyNames(system)) {
    if (typeof system[key] === 'function' && system[key] === fn) return key;
  }
  return null;
}

async function applyTransform(step, packet, system) {
  // String → call system method by name
  if (typeof step === 'string') {
    if (typeof system[step] !== 'function') {
      console.error(
        `Filters: "${step}" is not a method on this plugin. Check the spelling.\n` +
        `The method must be defined in your plugin class, like:\n\n` +
        `  async ${step}(packet) {\n` +
        `    return packet;\n` +
        `  }`
      );
      return undefined;
    }
    return await system[step](packet);
  }

  // Function — either a direct method reference or an anonymous/arrow function
  if (typeof step === 'function') {
    const methodName = findSystemMethod(step, system);
    if (methodName) {
      // Preserve the correct `this` context for system methods
      return await system[methodName](packet);
    }
    // Arrow function, wrapped factory result, or other callable
    return await step(packet);
  }

  console.error(
    `Filters: each transform must be a string (method name) or a function — but got: ${JSON.stringify(step)}`
  );
  return undefined;
}

// ─────────────────────────────────────────────────────────────
// Destination
// ─────────────────────────────────────────────────────────────

function applyDestination(destination, packet, system) {
  // Signal target — set its value directly
  if (destination instanceof Signal) {
    destination.value = packet;
    return;
  }

  // Event string — fire it on the system
  if (typeof destination === 'string') {
    system.emit(destination, packet);
    return;
  }

  if (destination === undefined || destination === null) {
    console.error(
      `Filters: a destination is missing (it came through as ${destination}).\n` +
      `This usually happens when you write this.signals.myName inside declare({ filters: [...] })\n` +
      `but the signal has not been created yet when the list is built.\n\n` +
      `Fix: create the signal before the declare() call, then pass it in:\n\n` +
      `  const mySignal = new Signal(null);\n` +
      `  this.declare({ filters: [ [..., mySignal] ] });\n\n` +
      `Or use a prior this.declare({ signals: { myName: null } }) call first.`
    );
    return;
  }

  console.error(
    `Filters: the last item (the destination) must be an event string like 'new:event' or a Signal.\n` +
    `You passed: ${JSON.stringify(destination)}`
  );
}

// ─────────────────────────────────────────────────────────────
// Pipeline runner
// ─────────────────────────────────────────────────────────────

function buildRunner(transforms, destination, system) {
  return async (packet) => {
    let current = packet;
    try {
      for (const step of transforms) {
        const result = await applyTransform(step, current, system);
        // A transform that returns undefined or null stops the chain.
        // This lets methods act as filters — return nothing to drop the packet.
        if (result === undefined || result === null) return;
        current = result;
      }
      applyDestination(destination, current, system);
    } catch (err) {
      console.error(`Filters: a pipeline threw an unexpected error:\n`, err);
    }
  };
}

// ─────────────────────────────────────────────────────────────
// Feature class
// ─────────────────────────────────────────────────────────────

export default class Filters {

  // Lets you subscribe a pipeline to any external event emitter, not just the system.
  // Usage: Filters.fromEvent(someEmitter, 'event:name')
  // Inside the plugin: filters.fromEvent(this, 'say:hello') works too,
  // but writing 'say:hello' as a plain string is simpler for the system emitter.
  static fromEvent(emitter, event) {
    return { _fromEvent: true, emitter, event };
  }

  constructor(configuration, system) {
    if (!Array.isArray(configuration)) {
      console.error(
        `Filters: the value you passed to filters: should be an array of pipelines, like this:\n\n` +
        `  filters: [\n` +
        `    ['say:hello', 'myMethod', 'new:event'],\n` +
        `    [mySignal, p => p.toUpperCase(), 'print:text'],\n` +
        `  ]\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Each pipeline is its own [ ] inside the outer [ ].`
      );
      return;
    }

    configuration.forEach((pipeline, i) => {
      if (!Array.isArray(pipeline) || pipeline.length < 2) {
        console.error(
          `Filters: pipeline #${i + 1} must be an array with at least a source and a destination, like:\n\n` +
          `  ['say:hello', 'new:event']\n\n` +
          `You passed: ${JSON.stringify(pipeline)}`
        );
        return;
      }

      const source      = pipeline[0];
      const destination = pipeline[pipeline.length - 1];
      const transforms  = pipeline.slice(1, -1);

      const run = buildRunner(transforms, destination, system);
      const unsubscribe = subscribeToSource(source, run, system, i);
      if (unsubscribe) system.disposables.add(unsubscribe);
    });
  }

}
