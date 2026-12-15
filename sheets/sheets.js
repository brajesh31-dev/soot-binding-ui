const fields=[["copies", "Required pieces", 1, 100000, 1, 120], ["yieldPerSheet", "Pieces per sheet", 1, 200, 1, 4], ["spares", "Spare pieces", 0, 100000, 1, 10], ["trim", "Offcut per sheet (%)", 0, 99, 0.1, 12]];
export function calculate(value){
 if(!fields.every(([k,,min,max,step])=>{const n=value[k];return Number.isFinite(n)&&n>=min&&n<=max&&Math.abs((n-min)/step-Math.round((n-min)/step))<1e-7}))return null;
 const {copies,yieldPerSheet,spares,trim}=value;const sheets=Math.ceil((copies+spares)/yieldPerSheet);return {sheets,empty:sheets*yieldPerSheet-(copies+spares),offcutSheets:Math.round(sheets*trim)/100};
}
export class SootSheets extends HTMLElement{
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
  </style><section aria-label="Stock planner"><small>03 · Plan / cut</small><h2>Stock planner</h2><p>Count whole stock sheets for a run with spare impressions. Optional trim loss estimates offcut area; use placements that already fit the trim.</p><fieldset><legend>Working inputs</legend>
  ${fields.map(([k,label,min,max,step,initial])=>'<label>'+label+'<input id="'+k+'" type="number" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+initial+'"></label>').join('')}</fieldset>
  <svg viewBox="0 0 260 144" aria-hidden="true"><path fill="#1e1b16" d="M22 27h216v92H22z"/><path d="M48 42h151v61H48z" fill="#a58253"/><path d="M57 34h151v61H57z" fill="#cdb086"/><path d="M66 26h151v61H66z" fill="#e7d9b9"/><path d="M72 33h135v46H72z" fill="none" stroke="#77644b" stroke-dasharray="2 3"/><path data-indicator d="M170 33h36v46h-36Z" fill="#935238" opacity=".67"/></svg><p role="status"></p></section>`;
  this.#root.addEventListener('input',()=>this.#paint(true));this.#paint(false);
 }
 get value(){return Object.fromEntries(fields.map(([k])=>[k,this.#root.getElementById(k).valueAsNumber]))}
 #text(result){return result.sheets+' whole sheets · '+result.empty+' unused positions · offcuts equal '+result.offcutSheets+' full sheets by area.';}
 #paint(emit){
  for(const [k] of fields){const el=this.#root.getElementById(k);el.setAttribute('aria-invalid',String(!el.validity.valid))}
  const value=this.value,result=calculate(value),svg=this.#root.querySelector('svg');
  svg.dataset.valid=String(!!result);this.#root.querySelector('[role=status]').textContent=result?this.#text(result):'Correct the highlighted working input.';
  if(!result)return;
  svg.querySelector('[data-indicator]').style.transform='scaleX('+Math.min(2,.18+value.trim*.021)+')';
  if(emit)this.dispatchEvent(new CustomEvent('soot-sheets-change',{detail:{...value,...result},bubbles:true,composed:true}));
 }
}
if(!customElements.get('soot-sheets'))customElements.define('soot-sheets',SootSheets);
