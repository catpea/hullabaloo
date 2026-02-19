import { Hullabaloo } from '../../../index.js';
import Lucy from './Lucy.js';

export function FileOutput(options = {}) {
  return Lucy.FileOutput(options);
}

export default class Logger extends Hullabaloo {

  constructor(options = {}, app) {
    super({ app });

    const lucy = new Lucy(options);
    this.disposables.add(lucy);

    this.declare({
      objects: { app, options, lucy },
      signals: { loaded: false, started: false, ready: false },
      capture: { started: true, loaded: true },
      combine: {
        ready: { loaded: true, started: true }
      }
    });

  }

  static Console(options = {}) {
    return Lucy.Console(options);
  }

  static FileOutput(options = {}) {
    return Lucy.FileOutput(options);
  }

  async start() {
    if (this.started) return this;

    this.app.log = this.lucy;

    this.emit('loaded', true);
    this.emit('started', true);
    return this;
  }

  async stop() {
    if (!this.started && !this.loaded) return this;

    this.emit('started', false);
    this.emit('loaded', false);
    return this;
  }

}
