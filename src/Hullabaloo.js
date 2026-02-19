import Events from './Events.js';
import Signal from './Signal.js';
import Disposable from './Disposable.js';

import Objects from './features/objects/Objects.js';
import Signals from './features/signals/Signals.js';
import Capture from './features/capture/Capture.js';
import Combine from './features/combine/Combine.js';
import Regions from './features/regions/Regions.js';
import Buttons from './features/buttons/Buttons.js';
import Emitter from './features/emitter/Emitter.js';
import Binding from './features/binding/Binding.js';
import Content from './features/content/Content.js';
import Filters from './features/filters/Filters.js';
import Persist from './features/persist/Persist.js';


export default class Hullabaloo extends Events {

  constructor({ app, autoSignal = false } = {}) {
    super();

    this.disposables = app
      ? app.disposables.branch(this.constructor.name + '-' + this.uuid())
      : new Disposable(this.constructor.name + '-' + this.uuid());

    if (autoSignal) {
      const system = this;
      this.signals = new Proxy({}, {
        get(target, name) {
          if (typeof name === 'string' && !(name in target) && !(name in Object.prototype)) {
            const signal = new Signal(null);
            target[name] = signal;
            system.disposables.add(signal);
            Object.defineProperty(system, name, {
              get() { return this.signals[name].value; },
              set(v) { this.signals[name].value = v; },
              enumerable: true,
              configurable: true,
            });
          }
          return target[name];
        },
      });
    } else {
      this.signals = {};
    }
  }

  #resolveSignal(signalOrName) {
    if (signalOrName instanceof Signal) return signalOrName;
    const signal = this.signals[signalOrName];
    if (!(signal instanceof Signal)) {
      throw new TypeError(`Signal "${signalOrName}" is not defined on ${this.constructor.name}`);
    }
    return signal;
  }

  features = {
    objects: Objects,
    signals: Signals,
    capture: Capture,
    combine: Combine,
    regions: Regions,
    buttons: Buttons,
    emitter: Emitter,
    binding: Binding,
    content: Content,
    filters: Filters,
    persist: Persist,
  };

  declare(specification = {}) {
    for (const [key, config] of Object.entries(specification)) {
      if (!(key in this.features)) {
        throw new TypeError(`Hullabaloo.declare: unknown feature "${key}"`);
      }
      new this.features[key](config, this);
    }
    return this;
  }

  when(signalName, fn) {
    const signal = this.#resolveSignal(signalName);
    const unsubscribe = signal.subscribe((value) => {
      if (value) fn(value);
    });
    this.disposables.add(unsubscribe);
    return unsubscribe;
  }

  unless(signalName, fn) {
    const signal = this.#resolveSignal(signalName);
    const unsubscribe = signal.subscribe((value) => {
      if (!value) fn(value);
    });
    this.disposables.add(unsubscribe);
    return unsubscribe;
  }

  uuid(){
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
  }

  dispose() {
    this.disposables.dispose();
    this.removeAllListeners();
  }
}
