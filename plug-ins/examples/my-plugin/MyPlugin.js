import { Hullabaloo } from '../../../index.js';

export default class MyPlugin extends Hullabaloo {
  constructor(options = {}, app) {
    super({app});

    // Feature Declaration Secion
    this.declare({

      objects: { app, options, colors: [] },
      signals: { loaded: false, started: false, ready: false },
      capture: { started: true, loaded: true },
      combine: { ready: { loaded: true, started: true } },

    });
  }

  hello(){
    this.app.log.info('Hello!');
    this.region.hello.innerText = 'Hello!';
  }

  async start() {
    if (this.started) return this;
    this.emit('loaded', true);
    this.emit('started', true);
    this.app.log.info('MyPlugin Started');
    return this;
  }

  async stop() {
    if (!this.started && !this.loaded) return this;
    this.emit('started', false);
    this.emit('loaded', false);
    return this;
  }

  dispose() {
    super.dispose();
  }
}
