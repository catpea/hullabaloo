import Signal from '../../Signal.js';

function ensureSignal(name, system) {
  if (system.signals[name] instanceof Signal) return system.signals[name];
  const signal = new Signal();
  system.signals[name] = signal;
  system.disposables.add(signal);
  Object.defineProperty(system, name, {
    get() { return this.signals[name].value; },
    set(v) { this.signals[name].value = v; },
    enumerable: true,
    configurable: true,
  });
  return signal;
}

export default class Content {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Content: the value you passed to content: should be a collection of signal names and region names, like this:\n\n` +
        `  content: { myValue: 'hello' }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `The left side is a signal name. The right side is a region name (defined in regions:).`
      );
      return;
    }

    for (const [signalName, regionName] of Object.entries(configuration)) {
      if (typeof regionName !== 'string' || regionName.trim() === '') {
        console.error(
          `Content: the region name for signal "${signalName}" should be a text string like "hello".\n` +
          `You passed: ${JSON.stringify(regionName)}\n\n` +
          `Check your declare({ content: { "${signalName}": "myRegionName" } }).`
        );
        continue;
      }

      if (!system.region || !system.region[regionName]) {
        console.error(
          `Content: there is no region called "${regionName}" to send "${signalName}" into.\n` +
          `Make sure you declare regions before content, and that the name matches exactly:\n\n` +
          `  regions: { ${regionName}: '#myElement' },\n` +
          `  content:  { ${signalName}: '${regionName}' }\n\n` +
          `Check your declare({ regions: { "${regionName}": ... } }) for typos.`
        );
        continue;
      }

      const signal = ensureSignal(signalName, system);
      const el = system.region[regionName];

      // When the signal's value changes, update the region's text content.
      const unsubscribe = signal.subscribe((value) => {
        el.textContent = String(value ?? '');
      });

      system.disposables.add(unsubscribe);
    }
  }

}
