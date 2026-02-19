import Hullabaloo from './Hullabaloo.js';

export default class Application extends Hullabaloo {
  constructor(options = {}) {
    super({ name: 'Application' });

    this.declare({
      objects: { options, plugins: [] },
      signals: { loaded: false, started: false, ready: false },
      capture: { started: true, loaded: true },
      combine: {
        ready: { loaded: true, started: true }
      }
    });
  }

  use(Plugin, options = {}) {
    if (this.started.value) throw new Error('Plugins cannot be added after the application has started');
    const instance = new Plugin(options, this);
    this.plugins.push(instance);
    this.disposables.add(instance);
    return instance;
  }

  async start() {
    if (this.started) return this;
    for (const instance of this.plugins) {
      if (typeof instance.start === 'function') {
        await instance.start();
      }
    }
    this.emit('loaded', true);
    this.emit('started', true);
    return this;
  }

  async stop() {
    if (!this.started && !this.loaded) return this;
    for (const instance of [...this.plugins].reverse()) {
      if (typeof instance.stop === 'function') {
        await instance.stop();
      }
    }
    this.emit('started', false);
    this.emit('loaded', false);
    this.dispose();
    return this;
  }
}
