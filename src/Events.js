export default class Events {
  constructor() {
    this.listeners = new Map();
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const handlers = this.listeners.get(event);
    handlers.add(handler);
    return () => this.off(event, handler);
  }

  once(event, handler) {
    const remove = this.on(event, (...args) => {
      remove();
      handler(...args);
    });
    return remove;
  }

  off(event, handler) {
    const handlers = this.listeners.get(event);
    if (!handlers) {
      return;
    }
    handlers.delete(handler);
    if (handlers.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit(event, ...args) {
    const handlers = this.listeners.get(event);
    if (!handlers || handlers.size === 0) {
      return false;
    }
    for (const handler of [...handlers]) {
      handler(...args);
    }
    return true;
  }

  removeAllListeners() {
    this.listeners.clear();
  }
}
