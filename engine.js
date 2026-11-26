/* ExponentLab — structured exponent expressions to CFGs. */
(function(root){
function compile(input){
 const src=input.trim().replace(/\s+/g,'').replace(/²/g,'^2').replace(/³/g,'^3');
 const rx=/([a-z])(?:\^(?:\(([a-z](?:\+\d+)?|\d+)\)|([a-z](?:\+\d+)?|\d+)))?/gy;
 const runs=[], pos=new Map(), steps=[]; let i=0;
 while(i<src.length){rx.lastIndex=i; const m=rx.exec(src); if(!m)throw Error('Sintassi non supportata alla posizione '+(i+1)); i=rx.lastIndex;const e=m[2]||m[3]||'1';const v=/^[a-z]/.test(e)?e[0]:null; const k=v?Number(e.slice(2)||0):Number(e);if(k>100)throw Error('Offset massimo: 100');const j=runs.length;runs.push({a:m[1],v,k});if(v){if(!pos.has(v))pos.set(v,[]);pos.get(v).push(j)}}
 if(!runs.length)throw Error('Inserisci una formula.');if(runs.length>80)throw Error('Massimo 80 blocchi.');
 for(const [v,p] of pos){if(p.length>2)throw Error('La variabile '+v+' compare più di due volte: caso non supportato.');}
 const pairs=[...pos.values()].filter(p=>p.length===2);for(const [a,b] of pairs)for(const [c,d] of pairs)if(a<c&&c<b&&b<d)throw Error('Dipendenze incrociate: non supportate dal metodo.');
 const grammar={S:[]};let next=0; const rep=(r)=>Array(r.k).fill(r.a);const name=()=>'T'+(++next);
 steps.push({title:'1. Scomposizione',detail:runs.map(r=>r.a+': '+(r.v?r.v+(r.k?' + '+r.k:''):r.k)).join(' · ')});
 steps.push({title:'2. Dipendenze',detail:[...pos].map(([v,p])=>v+': blocchi '+p.map(x=>x+1).join(', ')+' ('+(p.length===2?'ricorsione accoppiata':'ricorsione indipendente')+')').join('; ')||'Solo esponenti costanti.'});
 function build(l,h){let seq=[];for(let j=l;j<h;j++){const r=runs[j];if(!r.v){seq.push(...rep(r));continue}const p=pos.get(r.v);const t=name();grammar[t]=[];if(p.length===1){grammar[t]=[[r.a,t],[]];seq.push(...rep(r),t);steps.push({title:'Ricorsione indipendente: '+r.v,detail:t+' → '+r.a+' '+t+' | ε'});}else{const end=p[1];if(j!==p[0]||end>=h)throw Error('Dipendenza non annidabile');const q=runs[end];const inner=build(j+1,end);grammar[t]=[[r.a,t,q.a],inner];seq.push(...rep(r),t,...rep(q));steps.push({title:'Ricorsione accoppiata: '+r.v,detail:t+' → '+r.a+' '+t+' '+q.a+' | '+(inner.join(' ')||'ε')});j=end;}}return seq;}
 grammar.S=[build(0,runs.length)]; steps.push({title:'3. Produzione iniziale',detail:'S → '+(grammar.S[0].join(' ')||'ε')});
 const N=Object.keys(grammar), nullable=new Set(), first=Object.fromEntries(N.map(n=>[n,new Set()])), follow=Object.fromEntries(N.map(n=>[n,new Set()]));follow.S.add('$');const non=x=>Object.hasOwn(grammar,x);
 function seqFirst(seq){const out=new Set();for(const x of seq){if(!non(x)){out.add(x);return out}for(const y of first[x])out.add(y);if(!nullable.has(x))return out}out.add('ε');return out}
 let changed=true;const add=(s,v)=>{if(!s.has(v)){s.add(v);changed=true}};
 while(changed){changed=false;for(const n of N)for(const p of grammar[n])for(const x of seqFirst(p)){if(x==='ε')add(nullable,n);else add(first[n],x)}}
 changed=true;while(changed){changed=false;for(const n of N)for(const p of grammar[n])p.forEach((x,i)=>{if(non(x)){const f=seqFirst(p.slice(i+1));for(const y of f)if(y!=='ε')add(follow[x],y);if(f.has('ε'))for(const y of follow[n])add(follow[x],y)}})}
 const table=Object.fromEntries(N.map(n=>[n,{}])),conflicts=[];for(const n of N)for(const p of grammar[n]){const f=seqFirst(p);if(f.delete('ε'))for(const y of follow[n])f.add(y);for(const x of f){if(table[n][x])conflicts.push(n+', '+x+': '+(table[n][x].join(' ')||'ε')+' / '+(p.join(' ')||'ε'));else table[n][x]=p}}
 return {grammar,steps,first:Object.fromEntries(N.map(n=>[n,[...first[n],...(nullable.has(n)?['ε']:[])]])),follow:Object.fromEntries(N.map(n=>[n,[...follow[n]]])),table,conflicts};
}
function parse(result,word){if(result.conflicts.length)throw Error('Parsing predittivo disabilitato: grammatica non LL(1).');if(!/^[a-z]*$/.test(word))throw Error('La parola deve contenere solo lettere minuscole.');const stack=['$','S'],input=word+'$',trace=[];let i=0;for(let k=0;k<20000;k++){const x=stack.pop(),a=input[i];if(x==='$'&&a==='$'){trace.push(['$','$','Accetta']);return {accepted:true,trace}}if(Object.hasOwn(result.grammar,x)){const p=result.table[x][a];if(!p){trace.push([[...stack,x].join(' '),input.slice(i),'Errore: nessuna produzione']);return {accepted:false,trace}}trace.push([[...stack,x].join(' '),input.slice(i),x+' → '+(p.join(' ')||'ε')]);stack.push(...p.slice().reverse())}else if(x===a){trace.push([[...stack,x].join(' '),input.slice(i),'Leggi '+a]);i++}else{trace.push([[...stack,x].join(' '),input.slice(i),'Errore: atteso '+x]);return {accepted:false,trace}}}throw Error('Limite dei passi raggiunto.')}
const api={compile,parse};if(typeof module!=='undefined')module.exports=api;else root.ExponentLab=api;
})(globalThis);
