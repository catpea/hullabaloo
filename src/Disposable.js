function disposeOne(value) {
  try {
    if (typeof value?.dispose === 'function') {
      value.dispose();
      return;
    }
    if (typeof value === 'function') {
      value();
    }
  } catch (error) {
    console.error(error);
  }
}
function canDispose(value) {
  return typeof value === 'function' || typeof value?.dispose === 'function';
}

function normalizeDisposable(value) {
  if (typeof value === 'function') {
    return { dispose: value };
  }
  return value;
}
export default class Disposable {
  #parent;
  #disposed = false;

  constructor(name = 'disposables', parent = null) {
    this.name = name;
    this.disposables = new Set();
    this.children = new Set();
    this.#parent = parent;
  }

  get parent() {
    return this.#parent;
  }

  get root() {
    let node = this;
    while (node.#parent) node = node.#parent;
    return node;
  }

  get size() {
    return this.disposables.size + [...this.children].reduce((count, child) => count + child.size, 0);
  }

  add(...input) {
    if (this.#disposed) {
      throw new Error(`Disposable "${this.name}" is already disposed`);
    }

    const flattened = input.flat(Infinity);
    for (const candidate of flattened) {
      if (candidate == null) continue;
      const disposable = normalizeDisposable(candidate);
      if (!canDispose(disposable)) {
        throw new TypeError('Disposable.add: value must be a function or an object with dispose()');
      }
      this.disposables.add(disposable);
    }

    return this;
  }

  branch(name = 'branch') {
    if (this.#disposed) {
      throw new Error(`Disposable "${this.name}" is already disposed`);
    }

    const child = new Disposable(name, this);
    this.children.add(child);
    return child;
  }

  dispose() {
    if (this.#disposed) return;

    for (const child of [...this.children]) {
      child.dispose();
    }
    this.children.clear();

    for (const disposable of [...this.disposables]) {
      disposeOne(disposable);
    }
    this.disposables.clear();

    if (this.#parent) {
      this.#parent.children.delete(this);
    }

    this.#disposed = true;
  }
}
