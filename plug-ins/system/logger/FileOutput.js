import { createWriteStream, mkdirSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import LucyOutput from './LucyOutput.js';

function resolveFilename(filename) {
  const trimmed = filename.trim();
  return isAbsolute(trimmed) ? trimmed : resolve(process.cwd(), trimmed);
}

export class FileOutput extends LucyOutput {
  #disposed = false;
  #stream;

  constructor({ level = 'info', filename = 'combined.log', format = LucyOutput.defaultFormatter } = {}) {
    if (typeof filename !== 'string' || filename.trim() === '') {
      throw new TypeError('FileOutput: filename must be a non-empty string');
    }

    super(
      {
        type: 'file',
        level,
        format
      },
      'FileOutput'
    );

    const filepath = resolveFilename(filename);
    mkdirSync(dirname(filepath), { recursive: true });

    this.filename = filepath;
    this.#stream = createWriteStream(filepath, {
      flags: 'a',
      encoding: 'utf8'
    });

    this.#stream.on('error', (error) => {
      console.error(error);
    });
  }

  write(entry) {
    if (this.#disposed) return;
    this.#stream.write(`${this.format(entry)}\n`);
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#stream.end();
  }
}

export default function createFileOutput(options = {}) {
  return new FileOutput(options);
}
