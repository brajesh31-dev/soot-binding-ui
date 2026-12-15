const fields=[["pages", "Pages", 4, 3000, 2, 160], ["caliper", "Single leaf (\u00b5m)", 1, 3000, 1, 105], ["allowance", "Cover allowance (mm)", 0, 100, 0.1, 1.2]];
export function calculate(value){
 if(!fields.every(([k,,min,max,step])=>{const n=value[k];return Number.isFinite(n)&&n>=min&&n<=max&&Math.abs((n-min)/step-Math.round((n-min)/step))<1e-7}))return null;
 const {pages,caliper,allowance}=value;const block=pages/2*caliper/1000;return {block:Math.round(block*100)/100,spine:Math.round((block+allowance)*100)/100};
}
export class SootSpine extends HTMLElement{
 #root;
 constructor(){
  super();this.#root=this.attachShadow({mode:'open'});
  this.#root.innerHTML=`<style>
  :host{display:block;padding:clamp(1rem,3vw,1.7rem);background:#ded2b8;color:#29241c;font:15px/1.45 system-ui;color-scheme:light}
  *{box-sizing:border-box}h2{font:normal clamp(1.9rem,5vw,2.85rem)/1 Georgia,serif;margin:.4rem 0}p{margin:.7rem 0}small,legend{font:700 .75rem ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em}
  fieldset{border:0;padding:0;margin:0;min-width:0;display:grid;gap:.55rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))}legend{margin-bottom:.45rem}label{display:grid;align-content:space-between;gap:.3rem}
  input{width:100%;min-width:0;min-height:44px;border:1px solid #6e5d49;background:#f4e9d1;color:#2b241a;font:inherit;padding:.45rem}input[aria-invalid=true]{border:2px solid #8e3e28}input:focus-visible{outline:3px solid #783d2a;outline-offset:2px}
  svg{display:block;width:100%;height:150px;margin:.8rem 0;background:#39302a}[data-indicator]{transform-box:fill-box;transform-origin:center;transition:transform .3s,opacity .2s}
  [data-valid=false] [data-indicator]{opacity:0}@media(prefers-reduced-motion:reduce){[data-indicator]{transition:none}}
  </style><section aria-label="Spine allowance"><small>02 · Measure / bind</small><h2>Spine allowance</h2><p>Estimate a folded book block from measured single-leaf caliper. Cover allowance is the combined allowance, not the thickness of one cover.</p><fieldset><legend>Working inputs</legend>
  ${fields.map(([k,label,min,max,step,initial])=>'<label>'+label+'<input id="'+k+'" type="number" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+initial+'"></label>').join('')}</fieldset>
  <svg viewBox="0 0 260 144" aria-hidden="true"><path fill="#191715" d="M22 28h216v88H22z"/><path fill="#c59b68" d="M40 39h178v5H40zm0 57h178v5H40z"/><path fill="#e4d5b4" d="M48 48h145v44H48z"/><path stroke="#7a6950" d="M49 55h144m-144 7h144m-144 7h144m-144 7h144m-144 7h144"/><path data-indicator d="M204 51v39m-5-32 5-7 5 7m-10 25 5 7 5-7" fill="none" stroke="#f0c089" stroke-width="2"/></svg><p role="status"></p></section>`;
  this.#root.addEventListener('input',()=>this.#paint(true));this.#paint(false);
 }
 get value(){return Object.fromEntries(fields.map(([k])=>[k,this.#root.getElementById(k).valueAsNumber]))}
 #text(result){return result.block+' mm book block · '+result.spine+' mm with cover allowance.';}
 #paint(emit){
  for(const [k] of fields){const el=this.#root.getElementById(k);el.setAttribute('aria-invalid',String(!el.validity.valid))}
  const value=this.value,result=calculate(value),svg=this.#root.querySelector('svg');
  svg.dataset.valid=String(!!result);this.#root.querySelector('[role=status]').textContent=result?this.#text(result):'Correct the highlighted working input.';
  if(!result)return;
  svg.querySelector('[data-indicator]').style.transform='scaleY('+Math.min(1.22,.28+result.spine*.1)+')';
  if(emit)this.dispatchEvent(new CustomEvent('soot-spine-change',{detail:{...value,...result},bubbles:true,composed:true}));
 }
}
if(!customElements.get('soot-spine'))customElements.define('soot-spine',SootSpine);
