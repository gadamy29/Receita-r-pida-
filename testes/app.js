/* Abre o app num navegador simulado, para os testes clicarem nele. */
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),PASTA=(process.argv[2]||require('path').join(__dirname,'..','app-simples'))+'/';let errs=[];
function novo(A=PASTA,antes){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message+' '+(e.detail&&e.detail.stack||'').slice(0,300)));vc.on('error',(...a)=>errs.push(String(a[0]&&a[0].stack||a[0])));
let h=fs.readFileSync(A+'index.html','utf8').replace(/<script src="([\w-]+\.js)"><\/script>/g,(m,f)=>'<script>'+fs.readFileSync(A+f,'utf8').replace('const nomeAc=','RR.tVal=val;RR.tFalta=typeof faltaPeso=="function"?faltaPeso:null;const nomeAc=').replace(/<\/script/g,'<\\/script')+'</script>');
const d=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',virtualConsole:vc,beforeParse(w){if(antes)antes(w);w.scrollTo=()=>{};w.matchMedia=()=>({matches:true,addEventListener(){}});w.HTMLElement.prototype.scrollIntoView=()=>{}}}),w=d.window,q=s=>w.document.querySelector(s);
const c=s=>{const b=q(s);if(!b)throw Error('sem botão '+s);b.click()},S=()=>w.RR.nav.S;
const peso=(v)=>{q('#peso').value=v;q('#peso').dispatchEvent(new w.Event('change',{bubbles:true}))};
const abre=k=>{const a=w.RR.q[k].area[0];c(`#casa [data-area="${a}"]`);if(q(`#fluxo [data-abre="${k}"]`))c(`#fluxo [data-abre="${k}"]`)};
const casa=()=>c('#lado [data-pg=""]');
const hist=t=>{q('#hs').value=t;q('#hs').dispatchEvent(new w.Event('input',{bubbles:true}))};
const pac=(s,i)=>{c(`[data-s="${s}"]`);c(`[data-i="${i}"]`)};
return{w,q,c,S,peso,abre,casa,hist,pac}}
module.exports={novo,errs,PASTA};
