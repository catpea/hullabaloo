const PROTECTED = new Set([
  'disposables', 'signals', 'region', 'features',
  'declare', 'when', 'unless', 'dispose',
  'on', 'off', 'once', 'emit', 'uuid',
]);

export default class Objects {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Objects: the value you passed to objects: should be a collection of named things, like this:\n\n` +
        `  objects: { app, options }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Make sure you are using curly braces { } and not square brackets [ ] or a single value.`
      );
      return;
    }

    for (const [key, value] of Object.entries(configuration)) {
      if (PROTECTED.has(key)) {
        console.error(
          `Objects: "${key}" is a special name that Hullabaloo already uses internally.\n` +
          `Please choose a different name for your object in:\n\n` +
          `  objects: { ${key}: ... }\n\n` +
          `Try something like "my${key[0].toUpperCase() + key.slice(1)}" instead.`
        );
        continue;
      }
      system[key] = value;
    }
  }

}
