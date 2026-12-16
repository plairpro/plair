const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sdk=fs.readFileSync(require('node:path').join(__dirname,'../sdk.js'),'utf8');
function setup(startHidden=false,inFeed=false){
 class Events{constructor(){this.handlers={}}addEventListener(t,fn){(this.handlers[t]||=[]).push(fn)}emit(t,e={}){(this.handlers[t]||[]).forEach(fn=>fn(e))}}
 const document=new Events();Object.assign(document,{hidden:startHidden,visibilityState:startHidden?'hidden':'visible',querySelectorAll:()=>els});
 const els=[];
 class Media extends Events{
  constructor(){super();this._muted=false;this.volume=.4;this.currentTime=12;this.paused=true;this.isConnected=false}
  get muted(){return this._muted}set muted(v){this._muted=!!v}
  play(){this.paused=false;return Promise.resolve()}
 }
 class AudioNode{constructor(context){this.context=context;this.connections=[]}connect(...args){this.connections.push(args);return args[0]}disconnect(...args){this.lastDisconnect=args;this.connections=this.connections.filter(c=>c[0]!==args[0])}}
 class Context extends Events{
  constructor(){super();this.destination=new AudioNode(this);this.destination.channelCount=2;this.state='suspended';this.currentTime=0}
  createGain(){const g=new AudioNode(this);g.gain={value:1};return g}
  close(){this.state='closed';this.emit('statechange')}
 }
 class OfflineContext extends Events{constructor(){super();this.destination=new AudioNode(this);this.state='suspended'}createGain(){throw Error('offline must not be routed')}}
 const window=new Events(),parent={postMessage(msg){sent.push(msg)}};const sent=[];
 Object.assign(window,{window,document,Audio:Media,HTMLMediaElement:Media,AudioNode,AudioContext:Context,webkitAudioContext:Context,parent:inFeed?parent:window,console});
 const ctx=vm.createContext(window);vm.runInContext(sdk,ctx);
 function visible(on){document.hidden=!on;document.visibilityState=on?'visible':'hidden';document.emit('visibilitychange')}
 function output(c){return c.createGain().connect(c.destination)}
 return{window,document,visible,els,Media,Context,OfflineContext,AudioNode,sent,parent,again:()=>vm.runInContext(sdk,ctx)};
}
test('mutes detached HTML audio and preserves volume, position and pause state',async()=>{
 const h=setup(),a=new h.window.Audio();await a.play();h.visible(false);assert.equal(a.muted,true);assert.equal(a.volume,.4);assert.equal(a.currentTime,12);assert.equal(a.paused,false);h.visible(true);assert.equal(a.muted,false);
});
test('respects manual mute and changes requested while hidden',()=>{
 const h=setup(),a=new h.window.Audio();a.muted=true;h.visible(false);h.visible(true);assert.equal(a.muted,true);h.visible(false);a.muted=false;assert.equal(a.muted,true);h.visible(true);assert.equal(a.muted,false);
});
test('new audio and play calls cannot make a hidden tab audible',async()=>{
 const h=setup(true),a=new h.window.Audio();await a.play();a.muted=false;assert.equal(a.muted,true);h.visible(true);assert.equal(a.muted,false);
});
test('discovers DOM video and handles reused ended sounds',async()=>{
 const h=setup(),v=new h.Media();v.isConnected=true;h.els.push(v);h.visible(false);assert.equal(v.muted,true);h.visible(true);assert.equal(v.muted,false);
 const a=new h.window.Audio();h.visible(false);a.emit('ended');h.visible(true);await a.play();assert.equal(a.muted,false);
});
test('Web Audio output passes through muted gain without resuming paused contexts',()=>{
 const h=setup(),c=new h.window.AudioContext(),source=c.createGain();
 assert.equal(source.connect(c.destination),c.destination);const bus=source.connections[0][0];assert.notEqual(bus,c.destination);assert.equal(bus.connections[0][0],c.destination);assert.equal(bus.gain.value,1);
 h.visible(false);assert.equal(bus.gain.value,0);assert.equal(c.state,'suspended');source.gain.value=.2;h.visible(true);assert.equal(bus.gain.value,1);assert.equal(source.gain.value,.2);assert.equal(c.state,'suspended');
 source.disconnect(c.destination,0,0);assert.equal(source.lastDisconnect[0],bus);
});
test('new hidden Web Audio contexts start muted, including webkit alias',()=>{
 const h=setup(true);for(const C of [h.window.AudioContext,h.window.webkitAudioContext]){const c=new C(),s=c.createGain();s.connect(c.destination);assert.equal(s.connections[0][0].gain.value,0);h.visible(true);assert.equal(s.connections[0][0].gain.value,1);h.visible(false)}
});
test('leaves AudioParam routes and offline renders alone',()=>{
 const h=setup(true),c=new h.window.AudioContext(),s=c.createGain(),param={value:2};assert.equal(s.connect(param),param);assert.equal(s.connections[0][0],param);
 const offline=new h.OfflineContext(),o=new h.AudioNode(offline);assert.equal(o.connect(offline.destination),offline.destination);assert.equal(o.connections[0][0],offline.destination);
});
test('duplicate SDK does not stack audio hooks or break score/challenge APIs',()=>{
 const h=setup(false,true),C=h.window.AudioContext;h.again();assert.equal(h.window.AudioContext,C);assert.equal(h.window.PLAIR.version,1);h.window.PLAIR.score(0);assert.equal(h.sent.at(-1).type,'score');assert.equal(h.sent.at(-1).value,0);
 let result;h.window.PLAIR.onChallenge(c=>{result=c.score});h.window.emit('message',{source:h.parent,data:{plair:1,type:'challenge',challenge:{score:17}}});assert.equal(result,17);
});
test('only the platform parent can send visibility commands; hidden document always wins',()=>{
 const h=setup(false,true),a=new h.window.Audio();const message=(source,origin,visible)=>h.window.emit('message',{source,origin,data:{plair:1,type:'visibility',visible}});
 message({},'https://plair.pro',false);assert.equal(a.muted,false);message(h.parent,'https://evil.test',false);assert.equal(a.muted,false);message(h.parent,'https://www.plair.pro',false);assert.equal(a.muted,true);message(h.parent,'https://www.plair.pro',true);assert.equal(a.muted,false);h.visible(false);message(h.parent,'https://plair.pro',true);assert.equal(a.muted,true);
});
test('pagehide and bfcache pageshow mute and restore without reload',()=>{
 const h=setup(),a=new h.window.Audio();h.window.emit('pagehide');assert.equal(a.muted,true);h.window.emit('pageshow');assert.equal(a.muted,false);assert.equal(a.currentTime,12);
});

test('closed contexts and missing audio APIs do not break SDK',()=>{
 const h=setup(),c=new h.window.AudioContext();c.close();assert.doesNotThrow(()=>h.visible(false));assert.doesNotThrow(()=>h.visible(true));
 const win={document:{querySelectorAll:()=>[],addEventListener(){}},addEventListener(){}};win.window=win;win.parent=win;vm.runInNewContext(sdk,win);assert.equal(win.PLAIR.version,1);assert.doesNotThrow(()=>win.PLAIR.score(5));
});
