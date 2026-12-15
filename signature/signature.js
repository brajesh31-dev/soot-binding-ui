export function impose(count,sheet){
 if(!Number.isInteger(count)||count<4||count>128||count%4||!Number.isInteger(sheet)||sheet<1||sheet>count/4)return null;
 const i=2*(sheet-1);return {outside:[count-i,1+i],inside:[2+i,count-1-i]};
}
const stitch=Array.from({length:11},(_,i)=>'M258 '+(46+i*12)+'l4 4').join(' ');
export class SootSignature extends HTMLElement{
 #root;#last=null;
 constructor(){
  super();this.#root=this.attachShadow({mode:'open'});
  this.#root.innerHTML=`<style>
  :host{display:block;background:#ebe3cd;color:#24221d;padding:clamp(1rem,3vw,1.9rem);font:15px/1.45 system-ui;color-scheme:light}*{box-sizing:border-box}
  h2{font:normal clamp(2rem,5vw,3.25rem)/1 Georgia,serif;margin:.4rem 0}p{margin:.65rem 0}small,legend{font:700 .75rem ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}
  fieldset{border:0;padding:0;margin:0;display:flex;gap:.75rem;flex-wrap:wrap}legend{margin-bottom:.5rem}label{display:grid;gap:.25rem;flex:1 1 8rem}
  input,select,button{min-height:44px;font:inherit;color:#24221d;border:1px solid #696051;background:#f1e7ce;padding:.4rem .7rem;border-radius:2px}button{margin:.55rem .45rem .25rem 0;cursor:pointer}button:first-child{background:#352e27;color:#fff1d0}button:disabled{opacity:.5;cursor:default}
  :focus-visible{outline:3px solid #783d2a;outline-offset:3px}
  svg{display:block;width:100%;max-height:430px;background:#342e29;margin:1rem 0;border:1px solid #4b4033}text{font:700 43px Georgia,serif;fill:#372e23;text-anchor:middle}
  .leaf{transform-origin:260px 0;transition:transform .2s ease;animation-duration:680ms;animation-fill-mode:both}
  [data-stage=preview] .leaf{transform:translateX(4px) scaleX(.97)}[data-stage=fold] .leaf{animation-name:fold}
  @keyframes fold{0%{transform:translateX(4px) scaleX(.97)}18%{transform:translateX(8px) scaleX(.90)}49%{transform:translateX(4px) scaleX(.09)}71%{transform:translateX(-3px) scaleX(1.035)}100%{transform:none}}
  .crease{opacity:.28}[data-stage=fold] .crease{animation:mark .68s both}@keyframes mark{0%,100%{opacity:.28}50%{opacity:.95}}
  @media(prefers-reduced-motion:reduce){.leaf,.crease{animation:none!important;transition:none!important}}
  </style><section aria-label="Fold an imposed signature"><small>01 · Impose / fold</small><h2>Signature proof</h2><p>Lay out a saddle-fold signature from front to back. Proof the selected leaf before committing the fold.</p>
  <fieldset><legend>Imposition settings</legend><label>Total pages (multiples of four)<input id="pages" type="number" min="4" max="128" step="4" required value="16"></label><label>Sheet (outermost first)<select id="sheet"></select></label><label>Sheet face<select id="face"><option value="outside">Outside</option><option value="inside">Inside</option></select></label></fieldset>
  <svg viewBox="0 0 520 230" data-stage="rest" aria-hidden="true">
  <defs><pattern id="cloth" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0l8 8m-8-4 4 4m0-8 4 4" stroke="#ad957b" stroke-opacity=".23" stroke-width=".5"/></pattern><pattern id="fiber" width="12" height="11" patternUnits="userSpaceOnUse"><path d="M1 2h4m3 4h3m-10 3h2" stroke="#887453" stroke-opacity=".35" stroke-width=".55"/></pattern><linearGradient id="edge"><stop stop-color="#aa906d"/><stop offset=".14" stop-color="#f2e3c0"/><stop offset="1" stop-color="#f8ecd2"/></linearGradient></defs>
  <path fill="url(#cloth)" d="M0 0h520v230H0Z"/><path fill="#ae8c64" d="M48 33h423v174H48Z"/><path fill="#d4bb8f" d="M44 29h423v174H44Z"/>
  <path d="M44 31 259 34v154L44 187Z" fill="#eee1c0"/><path d="M44 31 259 34v154L44 187Z" fill="url(#fiber)"/><path d="M64 50h166v119H64Z" fill="none" stroke="#a48e6f" stroke-dasharray="2 4"/>
  <g class="leaf"><path d="M260 34 470 30l-4 157-206 1Z" fill="url(#edge)"/><path d="M260 34 470 30l-4 157-206 1Z" fill="url(#fiber)"/><path d="M285 50h161v119H285Z" fill="none" stroke="#a48e6f" stroke-dasharray="2 4"/><path d="M303 143h122m-122 6h122" stroke="#9e8768"/><text x="366" y="126"></text></g>
  <path class="crease" d="${stitch}" fill="none" stroke="#7e462c" stroke-width="1.8"/><path d="M85 143h122m-122 6h122" stroke="#9e8768"/><text x="147" y="126"></text></svg>
  <div><button id="fold">Fold proof</button><button id="cancel" disabled>Cancel draft</button></div><p role="status"></p></section>`;
  this.#root.getElementById('pages').oninput=()=>{this.#sync();this.#paint('preview')};
  for(const id of ['sheet','face'])this.#root.getElementById(id).onchange=()=>this.#paint('preview');
  this.#root.getElementById('fold').onclick=()=>{const draft=this.#read();if(!draft)return;this.#last=draft;this.#paint('fold');this.dispatchEvent(new CustomEvent('soot-fold',{detail:this.value,bubbles:true,composed:true}));this.#root.getElementById('pages').focus()};
  this.#root.getElementById('cancel').onclick=()=>this.#cancel();
  this.#root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!this.#root.getElementById('cancel').disabled){e.preventDefault();this.#cancel()}});
  this.#root.querySelector('.leaf').onanimationend=()=>{const s=this.#root.querySelector('svg');if(s.dataset.stage==='fold')s.dataset.stage='rest'};
  this.#sync();this.#last=this.#read();this.#paint('rest');
 }
 get value(){return this.#last?structuredClone(this.#last):null}
 #read(){
  const p=this.#root.getElementById('pages'),s=this.#root.getElementById('sheet'),face=this.#root.getElementById('face').value;
  if(!p.validity.valid)return null;
  const pairs=impose(p.valueAsNumber,Number(s.value));return pairs?{pages:p.valueAsNumber,sheet:Number(s.value),face,...pairs}:null;
 }
 #sync(){
  const p=this.#root.getElementById('pages'),s=this.#root.getElementById('sheet'),old=Number(s.value);s.replaceChildren();
  const n=p.validity.valid?p.valueAsNumber/4:0;s.disabled=!n;for(let i=1;i<=n;i++)s.add(new Option(String(i),String(i)));
  if(n)s.value=String(Math.min(n,Math.max(1,old)));
 }
 #cancel(){
  const {pages,sheet,face}=this.#last;this.#root.getElementById('pages').value=pages;this.#sync();this.#root.getElementById('sheet').value=sheet;this.#root.getElementById('face').value=face;this.#paint('rest');this.#root.getElementById('pages').focus();
 }
 #paint(stage){
  const v=this.#read(),dirty=JSON.stringify(v)!==JSON.stringify(this.#last),svg=this.#root.querySelector('svg');
  svg.dataset.stage=stage==='fold'&&matchMedia('(prefers-reduced-motion: reduce)').matches?'rest':stage;
  for(const [i,t] of [...svg.querySelectorAll('text')].reverse().entries())t.textContent=v?.[v.face]?.[i]??'–';
  this.#root.getElementById('fold').disabled=!v;this.#root.getElementById('cancel').disabled=!dirty;
  this.#root.getElementById('pages').setAttribute('aria-invalid',String(!v));
  this.#root.querySelector('[role=status]').textContent=v?(stage==='fold'?'Fold committed':dirty?'Draft':'Proof')+': sheet '+v.sheet+', '+v.face+', pages '+v[v.face].join(' and ')+'.':'Enter a page count from 4 to 128, divisible by 4.';
 }
}
if(!customElements.get('soot-signature'))customElements.define('soot-signature',SootSignature);
