const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/worker.js'),'utf8').replace('export default {','globalThis.worker = {');
const sdk='<script src="https://plair.pro/sdk.js"></script>';
function harness(html=sdk){
 const writes=[];let fetches=0;
 const row={id:1,title:'Example',url:'https://example.test/game/',status:'pending'};
 const ctx=vm.createContext({crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,URL,Request,Response,AbortController,setTimeout,clearTimeout,console,
  fetch:async(url)=>{fetches++;if(String(url).includes('games.json'))return Response.json([]);if(html instanceof Error)throw html;return new Response(html,{headers:{'Content-Type':'text/html'}});}});
 vm.runInContext(source,ctx);
 const env={SESSION_SECRET:'test-score-rule',DB:{prepare(sql){return {bind(){return this},async first(){if(sql.startsWith('SELECT id,'))return row;return null},async run(){writes.push(sql);return {success:true}}}}}};
 return {ctx,env,writes,fetches:()=>fetches};
}
const origin='https://plair.pro';
const me={id:'google:test',admin:true};
const request=new Request(origin,{headers:{'CF-Connecting-IP':'127.0.0.1'}});
const body=()=>({url:'https://example.test/game/',title:'Example',cover:'https://example.test/cover.png',weight:50*1024*1024,scoreTested:true});
test('recognizes official executable SDK tags, including version query and www',()=>{
 const {ctx}=harness();
 for(const markup of [sdk,"<SCRIPT SRC='https://www.plair.pro/sdk.js?v=1' defer></SCRIPT>",'<script type="module" src="https://plair.pro/sdk.js"></script>'])assert.equal(ctx.hasScoreSdk(markup,'https://example.test/'),true,markup);
});
test('rejects examples, comments, inert markup, data-src and lookalike domains',()=>{
 const {ctx}=harness();
 for(const markup of ['<!--'+sdk+'-->', '<template>'+sdk+'</template>', '<noscript>'+sdk+'</noscript>', '<textarea>'+sdk+'</textarea>', '<script>const example = '+JSON.stringify(sdk)+'</script>', '<script data-src="https://plair.pro/sdk.js"></script>', '<script src="https://plair.pro.evil.test/sdk.js"></script>', '<script src="http://plair.pro/sdk.js"></script>', '<script src="https://plair.pro/sdk.js" type="application/json"></script>','<script src="https://plair.pro/sdk.js" nomodule></script>'])assert.equal(ctx.hasScoreSdk(markup,'https://example.test/'),false,markup);
});
test('direct submission cannot bypass a missing SDK with client flags',async()=>{
 const h=harness('<html>No SDK</html>');
 const r=await h.ctx.submitGame(h.env,origin,request,{waitUntil(){}},me,body());
 assert.equal(r.status,422);assert.equal((await r.json()).why,'sdk');assert.equal(h.writes.length,0);
});
test('unreachable game fails closed without writing submission',async()=>{
 const h=harness(new Error('offline'));
 const r=await h.ctx.submitGame(h.env,origin,request,{waitUntil(){}},me,body());
 assert.equal(r.status,422);assert.equal((await r.json()).why,'sdk_check');assert.equal(h.writes.length,0);
});
test('script without completed score preview is rejected',async()=>{
 const h=harness();const b=body();delete b.scoreTested;
 const r=await h.ctx.submitGame(h.env,origin,request,{waitUntil(){}},me,b);
 assert.equal(r.status,422);assert.equal((await r.json()).why,'score_test');assert.equal(h.writes.length,0);
});
test('valid SDK, score preview and exactly 50 MiB are accepted',async()=>{
 const h=harness();
 const r=await h.ctx.submitGame(h.env,origin,request,{waitUntil(){}},me,body());
 assert.equal((await r.json()).ok,true);assert.equal(h.writes.filter(s=>s.startsWith('INSERT INTO submissions')).length,1);
});
test('50 MiB plus one byte still fails before any SDK check or write',async()=>{
 const h=harness();const b=body();b.weight++;
 const r=await h.ctx.submitGame(h.env,origin,request,{waitUntil(){}},me,b);
 assert.equal(r.status,413);assert.equal((await r.json()).why,'heavy');assert.equal(h.fetches(),0);assert.equal(h.writes.length,0);
});
test('old pending submission without SDK cannot be published',async()=>{
 const h=harness('no SDK');
 const r=await h.ctx.decide(h.env,origin,me,1,{action:'approve',scoreTested:true});
 assert.equal(r.status,422);assert.equal((await r.json()).why,'sdk');assert.equal(h.writes.length,0);
});
test('moderator must independently complete the score test',async()=>{
 const h=harness();
 const r=await h.ctx.decide(h.env,origin,me,1,{action:'approve'});
 assert.equal(r.status,422);assert.equal((await r.json()).why,'score_test');assert.equal(h.writes.length,0);
});
test('publishes only after fresh SDK check and moderation preview',async()=>{
 const h=harness();
 const r=await h.ctx.decide(h.env,origin,me,1,{action:'approve',scoreTested:true});
 assert.equal((await r.json()).status,'approved');assert.ok(h.writes.some(s=>s.includes("status = 'approved'")));
});
test('rejection remains possible when a game is offline',async()=>{
 const h=harness(new Error('offline'));
 const r=await h.ctx.decide(h.env,origin,me,1,{action:'reject'});
 assert.equal((await r.json()).status,'rejected');assert.equal(h.fetches(),0);
});
