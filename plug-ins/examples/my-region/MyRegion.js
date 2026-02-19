import { Hullabaloo, Signal } from '../../../index.js';

export default class MyRegion extends Hullabaloo {
  constructor(options = {}, app) {
    super({app, autoSignal:true});


    // Feature Declaration Secion
    this.declare({

      objects: { app, options, colors: [] },
      signals: { loaded: false, started: false, ready: false },
      capture: { started: true, loaded: true },
      combine: { ready: { loaded: true, started: true } },

      emitter: { say:{ hello: ()=>this.hello(), }, },

      regions: { hello: '#helloRegion' },
      buttons: { '#hello':'say:hello' },
      binding: { "#exampleInputEmail1":"exampleInputEmail1" },
      content: { 'exampleInputEmail1': 'hello', },

      filters: [
        // When the email input changes, turn it uppercase and show it
        [this.signals.exampleInputEmail1, p => p.toUpperCase(), 'print:text'],
        ['print:text', p=>console.log(p), 'end']
      ],

      persist: {
        localStorage: {
          exampleInputEmail1: {
            load: true, // initialize/load the signal value as soon as possible
            tabs: true, // when a new value is available via Window storage event: accept it
          }
        },
      },

    });
  }

  wrappedMultiplierAllowsOptions({factor}){
    return (packet)=>this.multiplier(packet, factor); // anon funcion to execute later accepts packet.
  }
  multiplier(packet, factor){
    return packet * factor;
  }

  async decorateStringPacket(packet){ // this is how the packet arrives
    return '---['+packet+']---'; // this is how we "send" data back into the flow
  }

  async dumpPacket(packet){ // this is how the packet arrives
    console.log(packet);
    return packet; // this is how we "send" data back into the flow
  }

  hello(){
    this.app.log.info('Hello!');
    this.region.hello.textContent = 'Hello!';
  }

  async start() {
    if (this.started) return this;
    this.emit('loaded', true);
    this.emit('started', true);
    this.app.log.info('MyRegion Started');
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
