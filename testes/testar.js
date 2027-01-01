/* Testes do app-simples. Uso: node testes/testar.js  (partes: a = paciente, peso e avisos; v = todas as queixas; d = todas as doses contra a cópia anterior: node testes/testar.js app-simples d copias/app-simples-vN) */
const {novo,errs,PASTA}=require('./app.js'),path=require('path');let bad=0;const parte=process.argv[3]||'a';
const ok=(n,v)=>{console.log((v?'ok    ':'FALHA ')+n);if(!v)bad++};
const T=(n,f)=>{if((n=='varredura'?'v':n.startsWith('doses')?'d':'a')!=parte)return;try{f(novo())}catch(e){ok(n+': '+e.message,false)}};
const ate=(t,max=25)=>{for(let i=0;i<max&&!t.w.RR.nav.atual().startsWith('=');i++){const b=[...t.w.document.querySelectorAll('#atual [data-v]')];(b.find(x=>x.dataset.v=='n')||b[b.length-1]).click()}};
T('adulto',t=>{t.abre('lombar'in t.w.RR.q?'lombar':'cefaleia');t.pac('f','b');t.peso(90);ate(t);const m=t.q('[data-k="pe"]')||t.q('[data-k="sd"]');
 if(m)m.click();else t.S().k.sd=true;const k=m?m.dataset.k:'sd';if(!m)t.peso(90);
 t.casa();t.abre('cefaleia');ok('faixa aparece com peso: '+(t.q('#mp')||{textContent:''}).textContent,/90 kg/.test((t.q('#mp')||{textContent:''}).textContent));
 ok('sem resposta: nada passou',t.S().p==0&&!t.S().k[k]&&!t.S().c.s);
 t.c('#mps');ok('Sim: peso, sexo, idade, alergia',t.S().p==90&&t.S().k[k]&&t.S().c.s=='f'&&t.S().c.i=='b'&&!t.q('#mp')&&t.S().v=='cefaleia');
 ate(t);ok('resultado mostra marca',t.S().k[k]===true);t.c('[data-d="soap"]');ok('SOAP cita alergia',/Alergia/.test(t.S().txt));
 t.casa();t.abre('cefaleia');t.c('#mpn');ok('Não: vazio e sem faixa',!t.q('#mp')&&!t.S().k[k]&&t.S().p==0);
 t.casa();t.abre('cefaleia');ok('Não: não oferece de novo',!t.q('#mp'))});
T('ignorada',t=>{t.abre('cefaleia');t.pac('m','a');t.S().k.pe=true;t.peso(110);t.casa();t.abre('dispneia');t.pac('f','c');ate(t);ok('ignorada: faixa segue no resultado, sem alergia do outro',!!t.q('#mp')&&!t.S().k.pe&&t.S().p==0);
 t.casa();t.abre('cefaleia');ok('depois oferece o paciente mais recente',/Mulher, 65 a 74/.test(t.q('#mp').textContent)&&!/penicilina/.test(t.q('#mp').textContent))});
T('historia',t=>{t.hist('Mulher, 80 anos, alergia a dipirona, dor de cabeça');t.abre('cefaleia');ok('história lida, sem faixa',t.S().k.sd&&t.S().c.i=='d'&&!t.q('#mp'));t.peso(50);t.casa();t.abre('dispneia');t.c('#mps');ok('história e marcas voltam',t.S().k.sd&&t.S().k.sa&&t.S().k.id&&t.S().p==50&&/dipirona/.test(t.S().h));
 t.casa();t.hist('agora com dor no joelho');t.abre('cefaleia');t.c('#mps');ok('história nova mantida e alergia somada',t.S().k.sd&&/joelho/.test(t.S().h)&&t.S().p==50);
 t.casa();t.c('#novo');t.abre('cefaleia');ok('Limpar: novo paciente apaga tudo',!t.q('#mp')&&!t.S().k.sd&&!t.S().h)});
T('crianca',t=>{const ps=Object.keys(t.w.RR.q).filter(k=>t.w.RR.q[k].ped&&!t.w.RR.q[k].rapido);const pd=()=>{const p=t.q('#pid');p.value='24';if(p.value!='24')p.selectedIndex=8;p.dispatchEvent(new t.w.Event('change',{bubbles:true}))};
 t.abre(ps[0]);t.c('[data-s="m"]');pd();const g=t.q('#pkg');g.value='11,5';g.dispatchEvent(new t.w.Event('input',{bubbles:true}));t.c('#pok');t.S().k.pe=true;ok('criança aberta',t.S().c.ok==1&&t.S().pk==11.5);const v=t.q('#atual [data-v]');v.click();
 t.casa();t.abre('cefaleia');ok('criança não é oferecida no adulto',!t.q('#mp'));t.casa();t.abre(ps[1]);ok('faixa da criança: '+(t.q('#mp')||{}).textContent,!!t.q('#mp')&&t.S().pk==0);t.c('#mps');ok('criança: peso e alergia voltam',t.S().pk==11.5&&t.S().k.pe&&t.S().c.ok==1)});
T('bomba',t=>{t.abre('cefaleia');t.pac('m','a');t.peso(100);t.casa();t.c('[data-bomba="v"]');ok('bomba oferece',!!t.q('#mp')&&t.S().p==0);t.c('#mps');ok('bomba usa 100 kg',/para 100 kg/.test(t.q('#fluxo').textContent))});
T('direto',t=>{t.abre('cefaleia');t.pac('f','a');t.S().k.sd=true;t.peso(85);t.casa();t.c('#casa [data-pg="dir"]');const b=t.q('#fluxo [data-dv]');b.click();ok('direto oferece',!!t.q('#mp'));t.c('#mps');ok('direto: volta',t.S().k.sd&&t.S().p==85)});
T('varredura',t=>{let n=0;for(const k of Object.keys(t.w.RR.q)){t.casa();try{t.abre(k)}catch(e){ok(k+' '+e.message,false);continue}n++;if(t.q('#mps')&&n%2)t.c('#mps');if(t.S().v&&!t.w.RR.q[t.S().v].ped&&t.q('#atual [data-i]'))t.pac('f','c');else if(t.q('#pid')){if(!t.q('#mp')||1){const s=t.q('[data-s="f"]');if(s)s.click();const p=t.q('#pid');p.selectedIndex=9;p.dispatchEvent(new t.w.Event('change',{bubbles:true}));t.c('#pest');t.c('#pok')}}
 ate(t);if(t.q('#mps'))t.c('#mps');if(!t.q('.res'))ok(k+' sem resultado',false)}ok('varredura de '+n+' queixas até o resultado',true)});

const abreDir=(t,y)=>{const w=t.w,b=w.document.createElement('button');b.dataset.dv=y.v;b.dataset.dk=y.k;w.document.body.appendChild(b);b.click();b.remove()};
const mudaPeso=(t,sel,v)=>{const s=t.q(sel);s.value=v;s.dispatchEvent(new t.w.Event('change',{bubbles:true}))};
const doses=t=>[...t.w.document.querySelectorAll('#fluxo .k')].map(b=>{const c=b.cloneNode(true);c.querySelectorAll('small').forEach(x=>x.remove());return c.textContent}).join('\n')+'\n'+[...t.w.document.querySelectorAll('#fluxo .ev')].map(x=>x.textContent).join('\n');
T('peso',t=>{const L=t.w.RR.dir.lista,y=k=>L.find(z=>z.v+'.'+z.k==k);
 ok('paciente novo: peso em branco',t.S().p===0);t.abre('cefaleia');ok('alto da tela mostra "Peso?"',t.q('#peso').value===''&&/Peso\?/.test(t.q('#peso').selectedOptions[0].textContent));
 abreDir(t,y('iot.padrao'));ok('intubação pede o peso',!!t.q('#pesof'));ok('intubação sem peso: número em branco',/___ mg EV/.test(doses(t)));
 t.c('[data-d="soap"]');mudaPeso(t,'#pesof','80');ok('informou 80 kg: some o pedido e calcula',!t.q('#pesof')&&t.S().p==80&&/Etomidato24 mg EV/.test(doses(t))&&t.q('#peso').value=='80');
 abreDir(t,y('pcr.nchoc'));t.S();const d=doses(t);ok('parada: adrenalina aparece sem peso',/Adrenalina1 mg/.test(d));ok('parada: paciente novo volta a branco',t.S().p===0)});
T('soap',t=>{const y=t.w.RR.dir.lista.find(z=>z.v+'.'+z.k=='iot.padrao');abreDir(t,y);[...t.w.document.querySelectorAll('#fluxo .k')].find(b=>/^.*Etomidato/.test(b.textContent)).click();t.c('[data-d="soap"]');ok('SOAP sem peso: ___ no lugar da dose',/Etomidato[^.]*___ mg EV/.test(t.S().txt));mudaPeso(t,'#pesof','80');ok('SOAP atualiza com o peso',/Etomidato[^.]*24 mg EV/.test(t.S().txt))});
T('bomba sem peso',t=>{t.c('[data-bomba="v"]');t.c('[data-dr="nora"]');ok('nora sem peso não calcula',/___ mL\/h/.test(t.q('#vz').textContent)&&/Informe o peso/.test(t.q('#al').textContent));t.c('[data-ps="1"]');ok('ajustar a dose não calcula',/___/.test(t.q('#vz').textContent));
 t.c('[data-dr="vaso"]');ok('vasopressina calcula sem peso',/\d/.test(t.q('#vz').textContent)&&!/___/.test(t.q('#vz').textContent));t.c('[data-dr="nora"]');mudaPeso(t,'#pesof','80');ok('nora com 80 kg: 15 mL/h em 0,05 e 16 mcg/mL ('+t.q('#vz').textContent+')',t.q('#vz').textContent=='15 mL/h')});
T('versão antiga',()=>{const g=p=>w=>w.sessionStorage.setItem('rr-caso',JSON.stringify({v:'cefaleia',ar:'neuro',r:[],k:{},c:{s:'f',i:'a'},p,...(p==71?{}:{})}));ok('70 kg guardado pela versão antiga vira branco',novo(PASTA,g(70)).S().p===0);ok('90 kg guardado continua',novo(PASTA,g(90)).S().p===90);
 ok('70 kg escolhido nesta versão continua',novo(PASTA,w=>w.sessionStorage.setItem('rr-caso',JSON.stringify({v:'cefaleia',ar:'neuro',r:[],k:{},c:{s:'f',i:'a'},p:70,pv:1}))).S().p===70)});
T('fonte',t=>{const RR=t.w.RR;let n=0,m=0,q=0,falta=[];for(const y of RR.dir.lista){if(y.ped)continue;abreDir(t,y);const R=RR.q[y.v].R[y.k]||RR.R[y.k],F={...RR.F,...RR.q[y.v].F};const sem=R.a.filter(a=>!Array.isArray(a)&&/sem fonte/i.test(F[a.f]));for(const b of t.w.document.querySelectorAll('#fluxo .k .m')){const nome=b.querySelector('span').textContent,av=/Dose não verificada/.test(b.parentNode.textContent),esp=sem.some(a=>a.m==nome&&/sem fonte/i.test(b.parentNode.textContent));if(esp){n++;if(!av||!b.classList.contains('nf'))falta.push(y.v+'.'+y.k+' '+nome)}else if(av)m++}
 if(R.rx){t.c('[data-d="rec"]');q++;if(!/Dose não verificada/.test(t.q('#dc').textContent)||/não verificada/.test(t.q('#folha')?t.q('#folha').textContent:''))falta.push('receita '+y.v+'.'+y.k)}}
 ok(`sem fonte leva o aviso (${n} caixas), com fonte não leva (${m} erradas), receita avisa só na tela (${q})`,n>50&&!m&&!falta.length);if(falta.length)console.log(falta.slice(0,10))});
T('ventilador',t=>{const L=t.w.RR.dir.lista.filter(z=>z.v=='sdra');ok('ventilador direto: 8 resultados na lista ('+L.length+')',L.length==8);
 /* referência: 50 (homem) ou 45,5 (mulher) + 0,91 x (altura - 152,4), vezes mL/kg, de 5 em 5 mL */
 const vol=(s,h,k)=>Math.round(((s=='f'?45.5:50)+.91*(h-152.4))*k/5)*5,cx=()=>{const b=[...t.w.document.querySelectorAll('#fluxo .k')].find(b=>/^Volume corrente/.test(b.textContent.trim()));return b?b.textContent:''};
 const erros=[];for(const y of L){const k=y.k=='ecmo'?4:6;t.S().c={};abreDir(t,y);if(t.S().c.s)erros.push(y.k+' sexo herdado');
  if(!/___ mL/.test(cx())||/\d{3} mL/.test(cx())||!/Falta a altura ou o sexo/.test(cx()))erros.push(y.k+' sem nada: '+cx());
  t.c('#sxd [data-s="f"]');if(!/___ mL/.test(cx())||/\d{3} mL/.test(cx()))erros.push(y.k+' só sexo: '+cx());
  for(const [s,h] of [['f',150],['f',170],['m',170],['m',190]]){t.c(`#sxd [data-s="${s}"]`);t.c(`[data-da="alt|${h}"]`);if(!cx().includes('Volume corrente'+vol(s,h,k)+' mL')||/___/.test(cx()))erros.push([y.k,s,h,vol(s,h,k),cx()].join(' '))}
  t.S().c={};t.c('[data-da="alt|150"]');if(!/___ mL/.test(cx()))erros.push(y.k+' só altura: '+cx())}
 ok('ventilador direto: sem altura ou sexo fica ___, com os dois calcula',!erros.length);if(erros.length)console.log(erros.slice(0,6));
 t.casa();t.abre('sdra');t.pac('f','c');t.c('#atual [data-v="150"]');ate(t);ok('ventilador pelas perguntas: mulher de 1,50 m, 260 mL',/Volume corrente260 mL/.test(cx()))});
/* nenhuma dose pode mudar sem aprovação: compara com a cópia anterior todos os textos de remédio, em todos os pesos, jovem e idoso */
T('doses',t=>{const A=process.argv[4];if(!A){ok('diga a pasta da cópia anterior',false);return}const o=novo(path.resolve(A)+'/');let n=0,dif=[],lixo=[],br=new Set,dt=new Set;
const campos=r=>[...(r.a||[]).flatMap(a=>Array.isArray(a)?[a[0]]:[a.v,a.p,a.t,a.o]),...(r.rx||[]).flatMap(x=>[x[0],x[1]]),r.ev,r.vo];
const poe=(z,v,p,id,ped)=>{const S=z.S();S.v=v;S.p=p;S.k={id};S.c=ped?{s:'f',m:p>40?168:p>12?60:p>5?12:1,ok:1}:{s:'f',i:'a'};S.pk=ped?p:0;S.r=v=='sdra'?[{q:'alt',v:'170'}]:[];/* mesma altura nas duas versões */S.dir='';S.pg=S.bo=''};
const le=(z,x)=>{try{return String(z.w.RR.tVal(x))}catch(e){return'ERRO '+e.message}};
const lotes=z=>{const RR=z.w.RR,l=[];for(const v of RR.ordem)for(const k in RR.q[v].R)l.push([v,k,RR.q[v].R[k],!!RR.q[v].ped]);for(const k in RR.R)l.push(['cefaleia','comum.'+k,RR.R[k],false]);const pv=RR.ordem.find(v=>RR.q[v].ped);for(const k in RR.RP)l.push([pv,'comum.'+k,RR.RP[k],true]);return l};
const a=lotes(t),b=lotes(o);ok('mesmos resultados nas duas versões ('+a.length+')',a.length==b.length);
a.forEach(([v,k,r,ped],i)=>{const x=campos(r),y=campos(b[i][2]);const PS=ped?[3,4.5,8,12,20,35,60]:Array.from({length:23},(_,j)=>40+j*5);
for(const id of ped?[false]:[false,true]){const ref=x.map(()=>new Set);for(const p of PS){poe(t,v,p,id,ped);poe(o,v,p,id,ped);x.forEach((f,j)=>{if(f==null)return;const s=le(t,f),u=le(o,y[j]);n++;ref[j].add(s);if(s!=u)dif.push([v,k,p,s,u].join(' | '))})}
if(!ped){poe(t,v,0,id,false);let algum=0;x.forEach((f,j)=>{if(f==null)return;const s=le(t,f);if(/NaN|undefined|Infinity|ERRO/.test(s))lixo.push(v+'.'+k+' '+s);if(ref[j].size>1){br.add(v+k+j);algum=1;if(!s.includes('___')||ref[j].has(s))lixo.push('sem branco '+v+'.'+k+' '+s);const nums=s.match(/\d+(?:[.,]\d+)*/g)||[];for(const q of nums)if(![...ref[j]].every(w=>w.includes(q)))lixo.push('número que muda ficou '+v+'.'+k+' '+q+' em '+s)}else if(!ref[j].has(s))lixo.push('fixo mudou '+v+'.'+k)});if(algum)dt.add(v+k);}}});
ok(`${n} doses e textos iguais à versão anterior, em todos os pesos`,!dif.length);ok(`sem peso: ${br.size} textos ficam em branco (${dt.size} condutas) e o que é fixo não muda`,!lixo.length);console.log(dif.slice(0,8),lixo.slice(0,8))});
ok('sem erros de JavaScript '+[...new Set(errs)].slice(0,4).join(' | '),!errs.length);console.log('falhas:',bad);process.exit(bad?1:0);
