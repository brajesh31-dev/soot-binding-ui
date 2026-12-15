import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('dist');
const server=createServer(async(req,res)=>{
 try{
  const route=new URL(req.url,'http://127.0.0.1').pathname;
  const file=resolve(root,'.'+route+(route.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+sep))return res.writeHead(404).end();
  const ext=file.split('.').at(-1);
  res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'})[ext]||'text/plain');
  res.end(await readFile(file));
 }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const proof=process.env.PROJECT_EVIDENCE;
if(proof)await mkdir(proof,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']});
const errors=[];

try{
 const p=await browser.newPage({viewport:{width:1240,height:975}});p.on('pageerror',e=>errors.push(String(e)));
 assert.equal((await p.goto(base+'/')).status(),200);
 assert.deepEqual(await (await p.request.get(base+'/version.json')).json(),{version:'1.0.0',sha:process.env.GITHUB_SHA??null});
 const sig=p.locator('soot-signature'),pages=sig.getByRole('spinbutton',{name:'Total pages (multiples of four)'}),face=sig.getByRole('combobox',{name:'Sheet face'}),sheet=sig.getByRole('combobox',{name:'Sheet (outermost first)'});
 await pages.waitFor();assert.deepEqual((await sig.evaluate(e=>e.value)).outside,[16,1]);assert.deepEqual(await sig.locator('svg text').allTextContents(),['1','16']);
 await sig.evaluate(e=>{window.folds=[];e.addEventListener('soot-fold',ev=>folds.push(ev.detail))});
 await pages.fill('18');assert.equal(await pages.getAttribute('aria-invalid'),'true');assert.equal(await sig.getByRole('button',{name:'Fold proof'}).isDisabled(),true);
 await pages.press('Escape');assert.equal(await pages.inputValue(),'16');assert.deepEqual(await p.evaluate(()=>folds),[]);
 await pages.press('ArrowUp');assert.equal(await pages.inputValue(),'20');
 await sheet.selectOption('2');await face.press('ArrowDown');
 assert.match(await sig.getByRole('status').textContent(),/sheet 2, inside, pages 4 and 17/);
 if(proof)await p.screenshot({path:join(proof,'signature-preview.png'),fullPage:true});
 const scales=await sig.evaluate(async e=>{
  const s=e.shadowRoot,leaf=s.querySelector('.leaf');
  s.getElementById('fold').click();
  // An unsettled preview transition can coexist with the CSS fold animation.
  // Seek the named CSS animation, not the first animation in composite order.
  const fold=leaf.getAnimations().find(animation=>animation.animationName==='fold');
  if(!fold)throw new Error('Named fold animation is missing after commit');
  for(const preview of leaf.getAnimations()){
   if(preview.transitionProperty==='transform')preview.cancel();
  }
  fold.pause();
  await fold.ready;
  const samples=[0,122,333,483,680].map(t=>{
   fold.currentTime=t;
   return new DOMMatrix(getComputedStyle(leaf).transform).a;
  });
  fold.currentTime=333;
  return samples;
 });
 assert.ok(scales[0]>.9&&scales[1]<.93&&scales[2]<.15&&scales[3]>1.01&&Math.abs(scales[4]-1)<.002,JSON.stringify(scales));
 assert.deepEqual(await p.evaluate(()=>folds),[{pages:20,sheet:2,face:'inside',outside:[18,3],inside:[4,17]}]);
 if(proof)await p.screenshot({path:join(proof,'signature-fold-contact.png'),fullPage:true});
 const spine=p.locator('soot-spine'),sp=p.locator('soot-sheets');
 assert.match(await spine.getByRole('status').textContent(),/8.4 mm book block · 9.6 mm/);
 const caliper=spine.getByRole('spinbutton',{name:'Single leaf (µm)'});await caliper.fill('110');assert.match(await spine.getByRole('status').textContent(),/8.8 mm book block · 10 mm/);
 await caliper.fill('-1');assert.equal(await spine.locator('svg').getAttribute('data-valid'),'false');
 assert.match(await sp.getByRole('status').textContent(),/33 whole sheets · 2 unused positions · offcuts equal 3.96/);
 await sp.getByRole('spinbutton',{name:'Spare pieces'}).fill('0');assert.match(await sp.getByRole('status').textContent(),/30 whole sheets · 0 unused/);
 for(const [route,tag] of [['signature','soot-signature'],['spine','soot-spine'],['sheets','soot-sheets']]){
  assert.equal((await p.goto(base+'/'+route+'/')).status(),200);await p.locator(tag).locator('h2').waitFor();
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('main > *')].filter(e=>e.tagName.includes('-')).map(e=>e.localName)),[tag]);
  if(proof)await p.screenshot({path:join(proof,route+'-desktop.png'),fullPage:true});
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const m=await ctx.newPage();m.on('pageerror',e=>errors.push(String(e)));await m.goto(base+'/');
 const r=m.locator('soot-signature'),mp=r.getByRole('spinbutton',{name:'Total pages (multiples of four)'});
 await mp.tap();await mp.fill('24');await r.getByRole('button',{name:'Cancel draft'}).tap();assert.equal(await mp.inputValue(),'16');
 await mp.fill('24');await r.getByRole('button',{name:'Fold proof'}).tap();
 assert.equal((await r.evaluate(e=>e.value)).pages,24);assert.equal(await r.locator('svg').getAttribute('data-stage'),'rest');
 assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth),390);
 if(proof)await m.screenshot({path:join(proof,'gallery-mobile-reduced.png'),fullPage:true});
 await ctx.close();assert.deepEqual(errors,[]);
 console.log('Chromium verified four built routes, fold kinematics, native keyboard, 390px touch and reduced motion.');
}finally{await browser.close();server.close()}
