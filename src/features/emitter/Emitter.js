export default class Emitter {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Emitter: the value you passed to emitter: should be a collection of namespaces, like this:\n\n` +
        `  emitter: { say: { hello: () => this.hello() } }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Make sure you are using curly braces { } with a namespace name on the left and actions inside.`
      );
      return;
    }

    for (const [namespace, actions] of Object.entries(configuration)) {
      if (actions === null || typeof actions !== 'object' || Array.isArray(actions)) {
        console.error(
          `Emitter: the actions inside "${namespace}" should be a collection of named functions, like this:\n\n` +
          `  emitter: { ${namespace}: { hello: () => this.hello() } }\n\n` +
          `You passed: ${JSON.stringify(actions)}\n` +
          `Make sure the value of "${namespace}" uses curly braces { } with action names on the left and arrow functions on the right.`
        );
        continue;
      }

      for (const [action, handler] of Object.entries(actions)) {
        if (typeof handler !== 'function') {
          console.error(
            `Emitter: the handler for "${namespace}:${action}" should be a function, like () => this.${action}().\n` +
            `You passed: ${JSON.stringify(handler)}\n\n` +
            `Check your declare({ emitter: { ${namespace}: { ${action}: () => this.${action}() } } }).`
          );
          continue;
        }

        const event = `${namespace}:${action}`;
        const unsubscribe = system.on(event, handler);
        system.disposables.add(unsubscribe);
      }
    }
  }

}
