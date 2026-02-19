import { Application } from './index.js';

import Logger from './plug-ins/system/logger/Logger.js';
import ConsoleOutput from './plug-ins/system/logger/ConsoleOutput.js';

import MyPlugin from './plug-ins/examples/my-plugin/MyPlugin.js';
import MyRegion from './plug-ins/examples/my-region/MyRegion.js';

const app = new Application({ name: 'Hello World' });

app.use(Logger, { outputs: [ConsoleOutput({ level: 'info' }) ] });

app.use(MyPlugin);
app.use(MyRegion);

await app.start();

app.log.notice('Hello!');
// await app.stop();

console.log('app disposables size: ', app.disposables.size);
