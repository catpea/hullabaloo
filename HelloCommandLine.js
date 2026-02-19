import { Application } from './index.js';

import MyPlugin from './plug-ins/examples/my-plugin/MyPlugin.js';
import Logger from './plug-ins/system/logger/Logger.js';
import ConsoleOutput from './plug-ins/system/logger/ConsoleOutput.js';
import FileOutput from './plug-ins/system/logger/FileOutput.js';

const app = new Application({ name: 'Hello World' });

app.use(Logger, { outputs: [ConsoleOutput({ level: 'info' }), FileOutput({ level: 'info', filename: 'combined.log' })] });
app.use(MyPlugin, { url: 'example.com' });

await app.start();
app.log.info('Hello!');
await app.stop();

console.log('app disposables size: ', app.disposables.size);
