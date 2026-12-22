{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rico=(t,h)=>esc(t).replace(/\*\*(.+?)\*\*/g,h?'<mark class="h" role="button" tabindex="0" aria-label="Mostrar trecho escondido">$1</mark>':'<mark>$1</mark>');
const puro=t=>t.replace(/\*\*/g,"");
const dia=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const data=s=>{const[a,m,d]=s.split("-").map(Number);return new Date(a,m-1,d)};
const mais=(s,n)=>{const x=data(s);x.setDate(x.getDate()+n);return dia(x)};
const entre=(a,b)=>Math.round((data(b)-data(a))/864e5);
const fdia=s=>data(s).toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".","");
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(a,b)=>b?Math.round(a/b*100):0;
const hms=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=s%3600/60|0,x=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+x:m+":"+x};

/* ---------- dados ---------- */
const NOTAS={},CARTOES=[];
for(const k in LEIS){let sec="";NOTAS[k]=[];for(const l of LEIS[k].txt.trim().split("\n")){if(l[0]=="#"){sec=l.slice(2);continue}const i=l.indexOf("|"),n={k,a:l.slice(0,i),t:l.slice(i+1),sec,id:k+"|"+l.slice(0,i)};n.num=parseInt(n.a)||0;NOTAS[k].push(n);CARTOES.push(n)}}
const CART=Object.fromEntries(CARTOES.map(c=>[c.id,c]));
const BANCO=QUESTOES.map((q,i)=>({id:"q"+i,k:q[0],a:q[1],e:q[2],c:q[3],w:q.slice(4,7),m:q[7]}));
const FIXAS={};
DUELOS.forEach(([g,it],i)=>it.forEach(([f,v],j)=>{const o=[...new Set(it.map(x=>x[1]).filter(x=>x!=v))];FIXAS[`d${i}-${j}`]={id:`d${i}-${j}`,k:"pos",tag:"Duelo: "+g,duelo:i,e:f,c:v,o,w:o.slice(0,3),m:`${f}: ${v}. Compare no mesmo grupo: `+it.filter(x=>x[1]!=v).slice(0,3).map(x=>x[0]+", "+x[1]).join("; ")+"."}}));
AULAS.forEach(a=>a.c.forEach((c,i)=>{const id=`a-${a.id}-${i}`;FIXAS[id]={id,k:a.k,tag:"Aula: "+a.t,e:c[0],c:c[1],w:[c[2],c[3]],m:c[4]}}));
CASOS.forEach((c,i)=>c[3].forEach((q,j)=>{const id=`c${i}-${j}`;FIXAS[id]={id,k:c[1],tag:`Caso: ${c[0]}`,sit:c[2],e:q[0],c:q[1],w:q.slice(2,4),m:q[4]}}));
const AULA=Object.fromEntries(AULAS.map(a=>[a.id,a]));
const T0=Date.UTC(2026,11,22,16,44); // aulas concluídas antes desta data eram a versão curta
const lida=id=>(S.au[id]||0)>T0;
const FAIXA={};AULAS.forEach(a=>{if(LEIS[a.k].mat=="esp")FAIXA[a.id]=PLANO.find(p=>p.d==a.d).q.filter(x=>x[0]==a.k||a.id=="instr")});
const naFaixa=(id,k,n)=>(FAIXA[id]||[]).some(([x,i,f])=>x==k&&(i==null||!n||(n>=i&&n<=f)));
const DA_LEI=(k,n)=>{for(const id in FAIXA)if(naFaixa(id,k,n))return id;return (AULAS.find(a=>a.k==k)||{}).id};
const AQ={},AC_={};for(const id in ENSINA)ENSINA[id].forEach(i=>AQ["q"+i]=id);
BANCO.forEach(q=>{AQ[q.id]=AQ[q.id]||DA_LEI(q.k,q.a)});
for(const id in ENSINA_C){const k=AULAS.find(a=>a.id==id).k;ENSINA_C[id].split("|").forEach(t=>{(CART[k+"|"+t]?[t]:t.split(" ")).forEach(x=>AC_[k+"|"+x]=id)})}
CARTOES.forEach(c=>{if(!AC_[c.id])AC_[c.id]=c.k=="mun"?(/^(S|O|P[^a])/.test(c.sec)?"origem":/^(I|R)/.test(c.sec)?"industria":"geografia"):DA_LEI(c.k,c.num)});
const aulaDe=q=>AQ[q.id]||(/^a-/.test(q.id)?q.id.split("-")[1]:q.ia?DA_LEI(q.k,parseInt(q.a)||0):null);
const palavras=l=>l.join(" ").split(/\s+/).length;
const notasDe=a=>FAIXA[a.id]?CARTOES.filter(n=>naFaixa(a.id,n.k,n.num)):[];
const partes=a=>[...(TEORIA[a.id]||[]).map(x=>({t:x.t,l:x.l})),...(FAIXA[a.id]?[{t:"A lei, artigo por artigo",n:notasDe(a)}]:[]),{t:"Resumo da aula",l:a.l},{t:"Agora, as perguntas",q:1}];
AULAS.forEach(a=>{a.min=Math.max(5,Math.round((palavras((TEORIA[a.id]||[]).flatMap(x=>x.l))+palavras(a.l)+notasDe(a).reduce((s,n)=>s+n.t.split(" ").length,0))/150))});
const blocos=p=>{const b=p.b.length&&!p.sim?p.b:null;if(!b)return p.b;const fixo=25+AULAS.filter(a=>a.d==p.d).reduce((s,a)=>s+a.min,0)+(p.q.length?15:0),at=b.filter(x=>x[1]!="Revisão"),tot=at.reduce((s,x)=>s+x[0],0)||1,f=Math.min(1,(120-fixo)/tot);return b.map(x=>[x[1]=="Revisão"?x[0]:Math.max(10,Math.round(x[0]*f/5)*5),x[1],x[2]])};
const PDIA=Object.fromEntries(PLANO.map(p=>[p.d,p]));

/* ---------- estado e gravação ---------- */
const VAZIO=()=>({v:1,q:{},c:{},d:{},bl:{},m:{},s:[],ia:[],calc:[0,0],novo:{},au:{},r:{},reset:0});
const le=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}, grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const WEB=!!window.NUVEM, PX=WEB?":"+(localStorage.getItem("sf-uid")||"ninguem"):"", KD="sf-dados"+PX, KT="sf-tela"+PX;
let S=Object.assign(VAZIO(),le(KD)||{}), U=le(KT)||{}, doc=null, podeGravar=false, tmp=0, gravando=false, sujo=false;
const une=(a,b)=>{a=Object.assign(VAZIO(),a);b=Object.assign(VAZIO(),b);if(a.reset!==b.reset)return a.reset>b.reset?a:b;
  const r=VAZIO();r.reset=a.reset;const porTs=(x,y,i)=>{const o={...x};for(const k in y)if(!o[k]||y[k][i]>o[k][i])o[k]=y[k];return o};
  r.q=porTs(a.q,b.q,2);r.c=porTs(a.c,b.c,2);r.d=porTs(a.d,b.d,1);
  for(const c of["m","novo"])for(const k of new Set([...Object.keys(a[c]),...Object.keys(b[c])]))r[c][k]=Math.max(a[c][k]||0,b[c][k]||0);
  for(const k of new Set([...Object.keys(a.bl),...Object.keys(b.bl)]))r.bl[k]=[...new Set([...(a.bl[k]||[]),...(b.bl[k]||[])])];
  const lista=(x,y)=>[...new Map([...x,...y].map(i=>[i.id,i])).values()];r.s=lista(a.s,b.s).sort((x,y)=>x.ts-y.ts);r.ia=lista(a.ia,b.ia).slice(-150);
  for(const k in b.au)r.au[k]=b.au[k];for(const k in a.au)r.au[k]=Math.max(a.au[k],r.au[k]||0);for(const k of new Set([...Object.keys(a.r),...Object.keys(b.r)]))r.r[k]={...a.r[k],...b.r[k]};
  r.calc=a.calc[0]+a.calc[1]>=b.calc[0]+b.calc[1]?a.calc:b.calc;return r};
const envia=async()=>{if(WEB)return window.Nuvem.sincroniza();if(!doc||!podeGravar)return;if(gravando){sujo=true;return}gravando=true;try{await doc.set({json:JSON.stringify(S),ts:Date.now()});nuvem("Progresso salvo na sua conta")}catch{nuvem("Sem conexão: salvo neste navegador")}gravando=false;if(sujo){sujo=false;envia()}};
const salva=()=>{grava(KD,S);clearTimeout(tmp);tmp=setTimeout(envia,WEB?6000:1500);if(WEB)window.Nuvem.pendente()};
const tela=()=>grava(KT,U);
const nuvem=t=>{$("#nuvem").textContent=t};

/* ---------- cálculo de progresso ---------- */
const hoje=()=>dia();
const planoHoje=()=>PDIA[hoje()]||(hoje()<PLANO[0].d?PLANO[0]:PLANO[PLANO.length-1]);
const feito=d=>!!(S.d[d]&&S.d[d][0]);
const responde=(q,ok,chute)=>{const r=S.q[q.id]||[0,0,0,0,0,""];let n=r[4]||(r[1]&&!r[3]?1:0),v=r[5]||hoje();
  if(!ok||chute){n=1;v=mais(hoje(),1)}else if(n&&v<=hoje()){n++;if(n>3){n=0;v=""}else v=mais(hoje(),n==2?3:7)}
  if(v>"2027-01-23"&&hoje()<"2027-01-23")v="2027-01-23";S.q[q.id]=[r[0]+(ok?1:0),r[1]+(ok?0:1),Date.now(),ok?1:0,n,v];salva()};
const todas=()=>[...BANCO,...S.ia];
const universo=()=>[...todas(),...Object.values(FIXAS)];
const nivel=id=>{const r=S.q[id];return !r?0:r[4]??(r[3]?0:1)};
const erradas=()=>universo().filter(q=>nivel(q.id)>0);
const pendentes=()=>erradas().filter(q=>(S.q[q.id][5]||"")<=hoje());
const passo=(k,d)=>{d=d||planoHoje().d;S.r[d]={...S.r[d],[k]:1};salva()};
const fez=(k,d)=>!!(S.r[d]||{})[k];
const aulasDe=p=>AULAS.filter(a=>a.d==p.d);
const sorteiaD=q=>({...q,w:q.o?mistura(q.o).slice(0,3):q.w});
const estat=f=>{let n=0,ok=0;for(const q of todas())if(f(q)&&S.q[q.id]){n++;ok+=S.q[q.id][3]}return{n,ok}};
const matStat=m=>estat(q=>LEIS[q.k].mat==m);
const projecao=()=>{let p=0;for(const m in MATERIAS){const e=matStat(m);if(e.n<(m=="esp"?20:5))return null;p+=e.ok/e.n*MATERIAS[m].n*MATERIAS[m].peso}return Math.round(p)};
const vencidos=()=>CARTOES.filter(c=>S.c[c.id]&&S.c[c.id][1]<=hoje());
const liberadas=()=>{const s=new Set(["port","rl","inf"]);for(const p of PLANO)if(p.d<=hoje())p.q.forEach(x=>s.add(x[0]));if(s.size==3)s.add("pos");return s};
const novos=()=>{const t=planoHoje().q.map(x=>x[0]);return CARTOES.filter(c=>!S.c[c.id]&&lida(AC_[c.id])).sort((a,b)=>t.includes(b.k)-t.includes(a.k))};
const NOVOS_DIA=25, novosHoje=()=>Math.max(0,NOVOS_DIA-(S.novo[hoje()]||0));
const doDia=p=>{const a=AULAS.filter(x=>x.d==p.d).map(x=>x.id);return a.length?BANCO.filter(q=>a.includes(AQ[q.id])):BANCO.filter(q=>p.q.some(([k,i,f])=>q.k==k&&(i==null||(q.a>=i&&q.a<=f))))};
const estudadas=()=>universo().filter(q=>!q.o&&!q.sit&&lida(aulaDe(q)));
const falta=p=>aulasDe(p).filter(a=>!lida(a.id));
const sequencia=()=>{let n=0,d=hoje();if(!(S.m[d]>=600||feito(d)))d=mais(d,-1);while(S.m[d]>=600||feito(d)){n++;d=mais(d,-1)}return n};

/* ---------- cenário: um lote por dia ---------- */
const cena=()=>{const el=$("#cena");if(!el)return;const W=el.clientWidth,H=W<560?150:190,g=H-26,w=(W-(W<560?34:90))/33;let o="";
  const y=(i,m)=>((i*73+29)%97)/97*m;
  o+=`<path d="M0 ${g} L0 ${g-58} Q${W*.18} ${g-110} ${W*.36} ${g-60} T${W*.7} ${g-70} T${W} ${g-46} L${W} ${g}Z" fill="var(--serra)"/>`;
  const bx=W-(W<560?28:74);[0,1,2].forEach(i=>{if(W<560&&i>1)return;const x=bx+i*(W<560?13:23),h=g-(W<560?96:142)-i%2*10,b=W<560?8:13;o+=`<path d="M${x} ${g} L${x+b*.18} ${g-h} H${x+b*.82} L${x+b} ${g}Z" fill="#c8551a"/><path d="M${x+b*.55} ${g-h} H${x+b*.82} L${x+b} ${g} H${x+b*.6}Z" fill="#9c3d0e"/><rect x="${x+b*.1}" y="${g-h-4}" width="${b*.8}" height="5" fill="#ffd9bd"/>`});
  PLANO.forEach((p,i)=>{const x=6+i*w,b=w-Math.max(2,w*.16),h=34+y(i,g-92),ok=feito(p.d),atual=p.d==planoHoje().d,pas=p.d<hoje();let s="";
    if(ok){const c=["#ff7a1a","#fff3e8","#c79be0","#ffb37a"][i%4],j=c=="#fff3e8"?"#b98fd0":"#3b1250";s+=`<rect x="${x}" y="${g-h}" width="${b}" height="${h}" fill="${c}"/><rect x="${x+b*.72}" y="${g-h}" width="${b*.28}" height="${h}" fill="#000" opacity=".14"/>`;for(let yy=g-h+7;yy<g-12;yy+=11)for(let k=0;k<(b>12?2:1);k++)s+=`<rect x="${x+b*.16+k*b*.28}" y="${yy}" width="${Math.max(2,b*.16)}" height="5" fill="${j}"/>`}
    else if(atual){s+=`<rect x="${x}" y="${g-h}" width="${b}" height="${h}" fill="none" stroke="#ff7a1a" stroke-width="2"/>`;for(let yy=g-12;yy>g-h;yy-=12)s+=`<path d="M${x} ${yy}H${x+b}" stroke="#ff7a1a"/>`;s+=`<path d="M${x+b/2} ${g-h} V${g-h-26} M${x-w*.6} ${g-h-22} H${x+b+w}" stroke="#ffd9bd" stroke-width="2" fill="none"/><path d="M${x+b+w*.7} ${g-h-22} v14" stroke="#ffd9bd"/>`}
    else s+=`<rect x="${x}" y="${g-(p.sim?16:9)}" width="${b}" height="${p.sim?16:9}" fill="${pas?"#7b4a92":"none"}" stroke="#a679bf" stroke-dasharray="${pas?"0":"2 2"}"/>`;
    o+=`<a href="#plano" data-dia="${p.d}" aria-label="${fdia(p.d)}: ${esc(p.t)}${ok?", concluído":""}"><title>${fdia(p.d)}: ${esc(p.t)}</title>${s}<rect x="${x}" y="60" width="${w}" height="${g-60}" fill="transparent"/></a>`});
  o+=`<rect y="${g}" width="${W}" height="26" fill="#22082f"/><path d="M0 ${g+13}H${W}" stroke="#ff7a1a" stroke-width="2" stroke-dasharray="14 12"/>`;
  el.setAttribute("viewBox",`0 0 ${W} ${H}`);el.style.height=H+"px";el.innerHTML=o};

/* ---------- cronômetro ---------- */
let T=U.t||null, rel=0, ultimo=0;
const apito=()=>{try{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=660;g.gain.setValueAtTime(.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+1.2);o.start();o.stop(a.currentTime+1.2)}catch{}};
const contaTempo=s=>{S.m[hoje()]=(S.m[hoje()]||0)+s};
const tique=()=>{if(!T||!T.on)return;const n=Date.now(),d=Math.min((n-ultimo)/1000,T.r);if(d<.9)return;ultimo=n;T.r-=d;contaTempo(d);
  if(T.r<=0){apito();const l=S.bl[T.d]||[];if(!l.includes(T.i))S.bl[T.d]=[...l,T.i];const nome=T.n;T=null;U.t=null;salva();tela();aviso("Bloco concluído: "+nome);if(vista()=="hoje")pinta();return}
  if(++rel%15==0){salva();U.t={...T,on:false};tela()}
  const e=$("#relogio");if(e)e.textContent=hms(T.r)};
setInterval(tique,1000);
const aviso=t=>{const e=$("#aviso");e.textContent=t;e.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>e.hidden=true,5000)};

/* ---------- telas ---------- */
const V={};
V.hoje=()=>{const p=planoHoje(),f=entre(hoje(),PROVA),bl=blocos(p),ok=S.bl[p.d]||[],nq=doDia(p).filter(q=>!S.q[q.id]).length,vc=vencidos().length,nn=Math.min(novosHoje(),novos().length),er=erradas().length,pr=projecao(),done=PLANO.filter(x=>feito(x.d)).length;
return `<section class="topo"><div class="miolo duas"><div><h1>${f>1?`Faltam ${f} dias para a prova`:f==1?"A prova é amanhã":f==0?"A prova é hoje. Boa prova!":"A prova já passou"}</h1>
<p class="sub">Domingo, 24 de janeiro, das 9h15 às 12h15. Os portões fecham às 9h.</p>
<p class="grande">${esc(p.t)}</p><p class="sub">${hoje()==p.d?"Missão de hoje":"Missão de "+fdia(p.d)}</p></div>
<div class="blocos">${pendentes().length?linhaR(fez("aq",p.d),"Aquecer",pendentes().length==1?"1 questão que você errou volta hoje":`${pendentes().length} questões que você errou voltam hoje`,'data-a="aquece"',"5 min"):""}${aulasDe(p).map(a=>linhaR(lida(a.id),"Teoria: "+LEIS[a.k].nome,a.t,`data-a="aula" data-id="${a.id}"`,`Ler ${a.min} min`)).join("")}${p.sim?linhaR(false,"Simulado","45 questões em 90 minutos",'data-a="ir" data-v="simulado"',"Abrir"):""}${bl.map((b,i)=>{if(b[1]=="Revisão"||b[1]=="Simulado")return "";const at=T&&T.d==p.d&&T.i==i;return `<div class="bloco ${ok.includes(i)?"ok":""} ${at?"at":""}"><div><b>${esc(b[1])}</b><span>${esc(b[2])}</span></div>${at?`<div class="rel"><strong id="relogio">${hms(T.r)}</strong><button data-a="pausa" class="cl">${T.on?"Pausar":"Continuar"}</button><button data-a="para" class="cl fan">Encerrar</button></div>`:`<button data-a="inicia" data-i="${i}" class="cl">${ok.includes(i)?"Refazer":"Iniciar"} ${b[0]} min</button>`}</div>`}).join("")}${doDia(p).length?linhaR(fez("pr",p.d),"Praticar",falta(p).length?"Abre depois da teoria de hoje":"Questões do que você acabou de estudar",'data-a="qdia"',falta(p).length?"Ler antes":"15 min"):""}${linhaR(!(vc+nn)&&!falta(p).length,"Fixar",vc+nn?`${vc+nn} cartões de memória`:"Os cartões aparecem depois da teoria",'data-a="ir" data-v="cartoes"',"10 min")}
<button data-a="feito" data-d="${p.d}" class="${feito(p.d)?"fan":"sol"}">${feito(p.d)?"Dia concluído. Desfazer":"Concluir o dia e erguer o prédio"}</button></div></div>
<svg id="cena" role="group" aria-label="Quarteirão do plano: cada dia concluído vira um prédio"></svg></section>
<section class="miolo"><div class="legenda"><span>${done} de 33 dias concluídos</span><span>${sequencia()} ${sequencia()==1?"dia seguido":"dias seguidos"} de estudo</span><span>${Math.round((S.m[hoje()]||0)/60)} min cronometrados hoje</span></div>
<h2>Está no ônibus? Escolha o tempo</h2><div class="acoes bus">${[[5,"revisão relâmpago"],[10,"erros, tema do dia e duelo"],[20,"treino completo no celular"]].map(([n,t])=>`<button data-a="rapido" data-n="${n}"><b>${n} min</b><span>${t}</span></button>`).join("")}</div>
<div class="acoes"><button data-a="qerros"><b>${er}</b><span>no caderno de erros</span></button><button data-a="ir" data-v="aulas"><b>${AULAS.filter(a=>lida(a.id)).length}</b><span>de ${AULAS.length} aulas concluídas</span></button><button data-a="ir" data-v="treinos"><b>${CASOS.length}</b><span>casos de fiscal para resolver</span></button></div>
<div class="proj"><div><h2>${pr==null?"Sua nota projetada aparece depois de 20 questões específicas e 5 de cada outra matéria":`Projeção hoje: ${pr} de 100 pontos`}</h2><p>${pr==null?"Ela usa a sua última resposta em cada questão e os pesos do edital.":pr>=80?"Acima da meta de 80. Mantenha os simulados para confirmar.":pr>=60?"Acima do mínimo de 60, abaixo da meta de 80. Ataque as leis com mais erros.":"Abaixo do mínimo de 60. Priorize as leis específicas, que valem 60 pontos."}</p></div>${regua(pr)}</div>
<h2>Antes de abrir a apostila</h2><ul class="cuid"><li><b>Três leis saíram da prova:</b> Lei Orgânica, Estatuto dos Servidores e Plano de Cargos aparecem riscadas no Anexo IV do edital.</li><li><b>Zerar qualquer matéria elimina,</b> mesmo com mais de 60 pontos no total.</li><li><b>Os Códigos de Posturas e de Obras são de novembro de 2025.</b> Desconfie de material mais antigo.</li><li><b>Os resumos não substituem a lei.</b> Leia o texto oficial pelo link de cada lei e use o sistema para fixar.</li></ul></section>`};
const linhaR=(ok,t,d,at,bt)=>`<div class="bloco ${ok?"ok":""}"><div><b>${t}</b><span>${esc(d)}</span></div><button ${at} class="cl">${ok?"Refazer":bt}</button></div>`;
const regua=p=>`<div class="regua" role="img" aria-label="Régua de pontos: mínimo 60, meta 80${p==null?"":", projeção "+p}"><i style="width:${p||0}%"></i><u style="left:60%"><em>mínimo 60</em></u><u style="left:80%"><em>meta 80</em></u></div>`;

V.plano=()=>{const sem=[["Semana 1: Código de Posturas",0,6],["Semana 2: Obras e regularização",6,13],["Semana 3: Plano Diretor e Estatuto da Cidade",13,20],["Semana 4: leis federais, ambiente e prática",20,27],["Reta final",27,33]];
return `<section class="miolo"><h1>Plano de 33 dias</h1><p>Duas horas por dia. Toque em um dia para ver as tarefas.</p>${sem.map(([t,i,f])=>`<h2>${t}</h2><div class="dias">${PLANO.slice(i,f).map(p=>`<details id="d-${p.d}" ${U.dia==p.d||(!U.dia&&p.d==planoHoje().d)?"open":""} class="${feito(p.d)?"ok":""} ${p.d==hoje()?"at":""}"><summary><span class="dt">${fdia(p.d)}</span><b>${esc(p.t)}</b><span class="st">${feito(p.d)?"Concluído":p.d==hoje()?"Hoje":p.d<hoje()?"Pendente":""}</span></summary><div class="corpo">${blocos(p).map(b=>`<p><b>${b[0]} min, ${esc(b[1])}.</b> ${esc(b[2])}</p>`).join("")}<div class="linha">${p.sim?`<button data-a="ir" data-v="simulado" class="cl2">Abrir simulado</button>`:p.q.length?`<button data-a="qdia" data-d="${p.d}" class="cl2">Questões do dia (${doDia(p).length})</button>`:""}<button data-a="feito" data-d="${p.d}" class="cl2">${feito(p.d)?"Desfazer conclusão":"Marcar como concluído"}</button></div></div></details>`).join("")}</div>`).join("")}</section>`};

V.leis=()=>{const k=LEIS[U.lei]?U.lei:"pos",L=LEIS[k],b=(U.busca||"").trim().toLowerCase(),sem=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const lin=n=>`<div class="nota"><span class="art">${esc(rot(n))}</span><p>${rico(n.t,U.esc)}</p></div>`;let corpo;
if(b.length>1){const a=CARTOES.filter(n=>sem(puro(n.t)+" "+n.a+" "+LEIS[n.k].nome).includes(sem(b)));corpo=`<p>${a.length} ${a.length==1?"trecho encontrado":"trechos encontrados"}</p>`+Object.keys(LEIS).map(x=>{const r=a.filter(n=>n.k==x);return r.length?`<h2>${esc(LEIS[x].nome)}</h2>`+r.map(lin).join(""):""}).join("")}
else{let s="";corpo=`<div class="cablei"><div><h2>${esc(L.nome)}</h2><p>${esc(L.ref)}. Resumo por artigo.</p></div><div class="linha"><a class="cl2" href="${L.url}" target="_blank" rel="noopener">Abrir texto oficial</a><button class="cl2" data-a="qlei" data-k="${k}">Questões desta lei</button></div></div>`+NOTAS[k].map(n=>(n.sec!=s?`<h3>${esc(s=n.sec)}</h3>`:"")+lin(n)).join("")}
return `<section class="miolo"><h1>Leis resumidas</h1><div class="filtros"><label for="busca">Buscar em todas as leis<input id="busca" type="search" value="${esc(U.busca||"")}" placeholder="Ex.: 15 dias, embargo, calçada"></label><label class="chk"><input type="checkbox" id="esc" ${U.esc?"checked":""}> Esconder o que é para decorar</label></div><div class="scroll pil">${Object.keys(LEIS).map(x=>`<button data-a="lei" data-k="${x}" aria-pressed="${x==k&&b.length<2}">${esc(LEIS[x].nome)}</button>`).join("")}</div><div id="corpolei">${corpo}</div></section>`};
const rot=n=>n.num?"Art. "+n.a.replace("pú","p. único"):n.a;

/* ---------- aulas e treinos ---------- */
let AC={},ACO={};
const corpoAula=l=>{let o="",t=[];const fecha=()=>{if(!t.length)return;const c=t.map(x=>x.slice(2).split(" | "));o+=`<div class="scroll"><table><thead><tr>${c[0].map(x=>`<th>${rico(x)}</th>`).join("")}</tr></thead><tbody>${c.slice(1).map(r=>`<tr>${r.map(x=>`<td>${rico(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;t=[]};
for(const x of l){if(x[0]=="|"){t.push(x);continue}fecha();o+=x[0]==">"?`<p class="exem"><b>Exemplo.</b> ${rico(x.slice(2))}</p>`:x[0]=="!"?`<p class="pega"><b>Pegadinha.</b> ${rico(x.slice(2))}</p>`:`<p>${rico(x)}</p>`}fecha();return o};
const falando=()=>"speechSynthesis" in window&&speechSynthesis.speaking;
const cala=()=>{if("speechSynthesis" in window)speechSynthesis.cancel()};
const fala=()=>{if(!("speechSynthesis" in window))return aviso("Este navegador não lê em voz alta.");if(falando()){cala();return setTimeout(rotOuve,100)}
const v=speechSynthesis.getVoices().find(x=>/^pt[-_]BR/i.test(x.lang)),fr=[$(".aula h1").textContent,...$$("#txt p,#txt td,#txt h3").map(x=>x.textContent)].join(". ").replace(/\.\./g,".").match(/[^.!?:]{1,180}(?:[.!?:]+|\s|$)/g)||[];
fr.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang="pt-BR";if(v)u.voice=v;if(i==fr.length-1)u.onend=rotOuve;speechSynthesis.speak(u)});setTimeout(rotOuve,150)};
const rotOuve=()=>{const b=$('[data-a="ouve"]');if(b)b.textContent=falando()?"Parar de ouvir":"Ouvir esta parte"};
V.aulas=()=>{const a=AULA[U.aula];if(a){const P=partes(a),n=Math.min((U.pt||{})[a.id]||0,P.length-1),x=P[n],qs=BANCO.filter(q=>AQ[q.id]==a.id).length;
const corpo=x.n?`<p>Aqui está o que cada artigo diz, em linguagem direta. O que está em destaque é o que se decora.</p>`+x.n.map((o,i)=>`${!i||x.n[i-1].sec!=o.sec||x.n[i-1].k!=o.k?`<h3>${esc((i&&x.n[i-1].k!=o.k||x.n[0].k!=x.n.at(-1).k?LEIS[o.k].nome+": ":"")+o.sec)}</h3>`:""}<div class="nota"><span class="art">${esc(rot(o))}</span><p>${rico(o.t)}</p></div>`).join("")
:x.q?`<p>Responda sem voltar ao texto. Se errar, leia a explicação e volte à teoria em “Todas as partes desta aula”, no fim da tela.</p>${a.c.map((_,i)=>{const q=FIXAS[`a-${a.id}-${i}`],r=AC[q.id],ord=ACO[q.id]=ACO[q.id]||mistura([0,1,2]);return `<div class="chk2"><p class="enun">${esc(q.e)}</p><div class="alts">${ord.map(o=>`<button data-a="achk" data-q="${q.id}" data-o="${o}" ${r?"disabled":""} class="${r?(o==0?"certa":o==r.o?"errada":""):""}"><span>${esc(alt(q)[o])}</span></button>`).join("")}</div>${r?`<p>${esc(q.m)}</p>`:""}</div>`}).join("")}
<h2>Explique com suas palavras</h2><p>Escreva como se ensinasse a um colega. Quem consegue explicar aprendeu.</p><textarea id="exp" rows="4" aria-label="Sua explicação">${esc(U.exp&&U.exp[a.id]||"")}</textarea><div class="linha"><button class="cl2" data-a="corrige">Corrigir minha explicação</button></div><div id="iaout" class="iaout" hidden></div>
<h2>Concluir</h2><div class="linha">${qs?`<button class="sol" data-a="praticar" data-id="${a.id}">Concluir e fazer ${qs} ${qs==1?"questão":"questões"} do tema</button>`:""}<button class="${qs?"cl2":"sol"}" data-a="fimaula" data-id="${a.id}">Só concluir a aula</button></div>`:corpoAula(x.l);
return `<section class="miolo est aula"><div class="cabq"><span>${esc(a.t)}</span><span>${n+1} de ${P.length}</span><button class="cl2" data-a="aulas">Sair</button></div><div class="prog"><i style="width:${(n+1)/P.length*100}%"></i></div><h1>${esc(x.t)}</h1>${x.q?"":`<button class="cl2 ouve" data-a="ouve">Ouvir esta parte</button>`}<div id="txt">${corpo}</div>
<div class="linha passos">${n?`<button class="cl2" data-a="parte" data-n="${n-1}">Voltar</button>`:""}${n<P.length-1?`<button class="sol" data-a="parte" data-n="${n+1}">${P[n+1].q?"Entendi. Ir para as perguntas":"Continuar: "+esc(P[n+1].t)}</button>`:""}</div>
<details class="ind"><summary>Todas as partes desta aula</summary>${P.map((y,i)=>`<button class="lin ${i==n?"at":""}" data-a="parte" data-n="${i}"><b>${esc(y.t)}</b></button>`).join("")}</details></section>`}
return `<section class="miolo"><h1>Aulas</h1><p>${AULAS.length} aulas, na ordem do seu plano. Cada uma ensina do zero, com exemplos. As perguntas vêm só no fim.</p>${Object.keys(MATERIAS).map(m=>`<h2>${MATERIAS[m].nome}</h2><div class="dias">${AULAS.filter(a=>LEIS[a.k].mat==m).map(a=>`<button class="lin ${a.d==planoHoje().d?"at":""}" data-a="aula" data-id="${a.id}"><span class="dt">${fdia(a.d)}</span><b>${esc(a.t)}</b><span class="st ${lida(a.id)?"okk":""}">${lida(a.id)?"Concluída":a.d==planoHoje().d?"Hoje":a.min+" min"}</span></button>`).join("")}</div>`).join("")}</section>`};
const CASO_AULA=["autos","obra1","autos","autos","calcada","usos","l6766a","dpos2","allf","crimes"];
V.treinos=()=>`<section class="miolo"><h1>Treinos</h1><h2>Você é o fiscal</h2><p>Casos com decisões em sequência, para usar a lei e não só decorar.</p><div class="dias">${CASOS.map((c,i)=>{const n=c[3].filter((_,j)=>S.q[`c${i}-${j}`]).length;return `<button class="lin" data-a="caso" data-i="${i}"><b>${esc(c[0])}<small>${lida(CASO_AULA[i])?"":"Leia antes: "+esc(AULA[CASO_AULA[i]].t)}</small></b><span class="st ${n==c[3].length?"okk":""}">${n?`${c[3].filter((_,j)=>S.q[`c${i}-${j}`]?.[3]).length} de ${c[3].length} certas`:c[3].length+" decisões"}</span></button>`}).join("")}</div>
<h2>Duelo das pegadinhas</h2><p>Prazos, medidas e órgãos parecidos, lado a lado. É aqui que a banca confunde.</p><div class="linha"><button class="sol" data-a="duelo">Duelo misto</button>${DUELOS.map((d,i)=>`<button class="cl2" data-a="duelo" data-g="${i}">${esc(d[0])}</button>`).join("")}</div>
<h2>Cálculo sem fim</h2><p>Porcentagem, regra de três, MMC, conjuntos e probabilidade, com números novos a cada vez.</p><button class="cl2" data-a="calc">Treinar 10 cálculos</button></section>`;
V.mais=()=>`<section class="miolo"><h1>Mais</h1><div class="menu">${NAV.filter(([a])=>!ABAS.includes(a)).map(([a,b,c])=>`<a href="#${a}"><b>${b}</b><span>${c}</span></a>`).join("")}</div></section>`;

/* ---------- questões ---------- */
let Q=U.q||null; // sessão: {ids, i, ord, esc, ok, tit, extra}
const acha=id=>BANCO.find(q=>q.id==id)||FIXAS[id]||S.ia.find(q=>q.id==id)||(Q&&Q.extra||[]).find(q=>q.id==id);
const abre=(lista,tit,extra,rot)=>{if(!lista.length){aviso("Nenhuma questão com esse filtro.");return}lista.forEach(q=>{if(q.o)q.w=mistura(q.o).slice(0,3)});Q={ids:lista.map(q=>q.id),i:0,ok:0,tit,extra:extra||null,rot:rot||null,dia:planoHoje().d,ord:null,esc:null};U.q=Q;tela();vai("questoes")};
const alt=q=>[q.c,...q.w];
const mostraQ=(q,ord,esc_,aberta)=>`<p class="tag">${esc(q.tag||LEIS[q.k].nome)}${q.a&&!isNaN(q.a)?", art. "+q.a:q.a?", "+esc(q.a):""}${q.ia?" (criada pela IA)":""}</p>${q.sit?`<p class="sit">${esc(q.sit)}</p>`:""}<p class="enun">${esc(q.e)}</p><div class="alts">${ord.map((o,i)=>{const c=aberta?(o==0?"certa":o==esc_?"errada":""):o===esc_?"sel":"";return `<button data-a="alt" data-o="${o}" class="${c}" ${aberta?"disabled":""}><b>${"ABCD"[i]}</b><span>${esc(alt(q)[o])}</span>${aberta&&o==0?"<em>Correta</em>":aberta&&o==esc_?"<em>Sua resposta</em>":""}</button>`}).join("")}</div>`;
V.questoes=()=>{if(Q){const q=acha(Q.ids[Q.i]);if(Q.i>=Q.ids.length||!q){const n=Q.i;return `<section class="miolo est"><h1>${Q.ok} de ${n} certas</h1><p>${esc(Q.tit)}: ${pct(Q.ok,n)}% de acerto.</p>${regua(pct(Q.ok,n))}<div class="linha"><button class="sol" data-a="volta">Voltar ao roteiro de hoje</button><button class="cl2" data-a="fecha">Escolher outras questões</button></div></section>`}
if(!Q.ord)Q.ord=mistura(alt(q).map((_,i)=>i));const ab=Q.esc!=null;
return `<section class="miolo est"><div class="cabq"><span>${esc(Q.tit)}</span><span>${Q.i+1} de ${Q.ids.length}</span><button class="cl2" data-a="fecha">Sair</button></div><div class="prog"><i style="width:${(Q.i+(ab?1:0))/Q.ids.length*100}%"></i></div>${mostraQ(q,Q.ord,Q.esc,ab)}
${ab?`<div class="coment"><h2>${Q.esc==0?"Certa":"Errada"}</h2>${Q.esc?`<p class="dica">Ela volta amanhã para você tentar de novo.</p>`:""}<p>${esc(q.m)}</p><div class="linha"><button class="sol" data-a="prox">${Q.i+1<Q.ids.length?"Próxima questão":"Ver resultado"}</button>${aulaDe(q)?`<button class="cl2" data-a="aula" data-id="${aulaDe(q)}">Rever a teoria</button>`:""}${LEIS[q.k]&&!q.calc?`<button class="cl2" data-a="verlei" data-k="${q.k}">Ver a lei</button>`:""}${Q.esc==0&&!q.calc?`<button class="cl2" data-a="chute" ${Q.chute?"disabled":""}>${Q.chute?"Volta amanhã":"Acertei no chute"}</button>`:""}<button class="cl2 ia" data-a="explica">Explicar melhor</button></div><div id="iaout" class="iaout" hidden></div></div>`:`<p class="dica tecla">Teclas 1 a 4 respondem.</p>`}</section>`}
const k=U.fk||"todas",m=U.fm2||"estudei",n=U.fn||10;
return `<section class="miolo"><h1>Questões comentadas</h1><p>${BANCO.length} questões escritas para este edital, no formato de 4 alternativas. Você já respondeu ${BANCO.filter(q=>S.q[q.id]).length}.</p>
<div class="filtros"><label for="fk">Matéria ou lei<select id="fk"><option value="todas">Todas</option>${Object.keys(MATERIAS).map(x=>`<option value="m:${x}" ${k=="m:"+x?"selected":""}>${MATERIAS[x].nome}</option>`).join("")}${Object.keys(LEIS).filter(x=>LEIS[x].mat=="esp").map(x=>`<option value="${x}" ${k==x?"selected":""}>${esc(LEIS[x].nome)} (${BANCO.filter(q=>q.k==x).length})</option>`).join("")}</select></label>
<label for="fm">Quais<select id="fm">${[["estudei","Só do que já estudei"],["novas","Ainda não respondidas"],["erros","Caderno de erros"],["todas","Todas"],["ia","Criadas pela IA"]].map(([a,b])=>`<option value="${a}" ${m==a?"selected":""}>${b}</option>`).join("")}</select></label>
<label for="fn">Quantidade<select id="fn">${[5,10,20,45].map(x=>`<option ${n==x?"selected":""}>${x}</option>`).join("")}</select></label><button class="sol" data-a="comeca">Começar</button></div>
<div class="extra"><div><h2>Treino infinito de cálculo</h2><p>Porcentagem, regra de três, MMC, conjuntos, combinação e probabilidade, com números novos a cada vez.</p></div><button class="cl2" data-a="calc">Treinar 10 cálculos</button></div>
<h2>Acerto por lei</h2>${barras()}</section>`};
const barras=()=>`<div class="bar">${Object.keys(LEIS).map(k=>{const e=estat(q=>q.k==k),t=BANCO.filter(q=>q.k==k).length,p=pct(e.ok,e.n);return `<button data-a="qlei" data-k="${k}"><span>${esc(LEIS[k].nome)}</span><i><u style="width:${e.n?p:0}%" class="${p<60?"r":p<80?"m":"b"}"></u></i><b>${e.n?p+"%":"–"}</b><em>${e.n} de ${Math.max(t,e.n)}</em></button>`}).join("")}</div>`;

const mdc=(a,b)=>b?mdc(b,a%b):a,ri=(a,b)=>a+(Math.random()*(b-a+1)|0),um=a=>a[ri(0,a.length-1)];
const GER=[()=>{const v=ri(4,30)*100,p=um([10,15,20,25,30,40]);return[`Uma taxa de R$ ${v},00 teve desconto de ${p}%. O valor pago foi de`,v*(100-p)/100,x=>`R$ ${x.toFixed(2).replace(".",",")}`,`${v} x ${(1-p/100).toFixed(2).replace(".",",")} = ${v*(100-p)/100}.`]},
()=>{const a=ri(3,8),d=ri(2,6)*6,b=um([2,3,4,6,9,12].filter(x=>x!=a&&a*d%x==0));return[`${a} fiscais concluem uma vistoria em ${d} dias. No mesmo ritmo, ${b} fiscais concluem em`,a*d/b,x=>x+(x==1?" dia":" dias"),`Grandezas inversas: ${a} x ${d} = ${a*d}. Dividido por ${b}, resulta em ${a*d/b}.`]},
()=>{const p=um([[6,8],[8,12],[10,15],[12,20],[9,12],[14,21],[15,20],[16,24]]),m=p[0]*p[1]/mdc(...p);return[`Dois alarmes tocam a cada ${p[0]} e ${p[1]} minutos. Se tocaram juntos agora, tocarão juntos de novo em`,m,x=>x+" minutos",`MMC de ${p[0]} e ${p[1]} é ${m}.`]},
()=>{const g=um([4,6,8,12,15]),q=um([[2,3],[3,4],[3,5],[4,5],[2,5]]);return[`Dois canos de ${g*q[0]} m e ${g*q[1]} m serão cortados em pedaços iguais, do maior tamanho possível. Cada pedaço terá`,g,x=>x+" m",`MDC de ${g*q[0]} e ${g*q[1]} é ${g}.`]},
()=>{const c=ri(5,15),a=c+ri(10,30),b=c+ri(10,25),n=ri(4,20),t=a+b-c+n;return[`De ${t} pessoas, ${a} usam ônibus, ${b} usam metrô e ${c} usam os dois. Não usam nenhum`,n,x=>x+" pessoas",`Com ao menos um: ${a} + ${b} - ${c} = ${a+b-c}. ${t} - ${a+b-c} = ${n}.`]},
()=>{const n=ri(5,10);return[`De quantas maneiras se escolhem 2 pessoas entre ${n} para uma comissão?`,n*(n-1)/2,x=>String(x),`A ordem não importa: ${n} x ${n-1} / 2 = ${n*(n-1)/2}.`]},
()=>{const n=ri(4,8);return[`Entre ${n} candidatos, escolhem-se um presidente e um vice. O número de escolhas possíveis é`,n*(n-1),x=>String(x),`A ordem importa: ${n} x ${n-1} = ${n*(n-1)}.`]},
()=>{const a=ri(2,9),t=um([10,20,25,50]),p=a/t*100;return[`Em um lote de ${t} notas, ${a} têm erro. A probabilidade de sortear uma com erro é de`,p,x=>x+"%",`${a} dividido por ${t} é ${p}%.`]},
()=>{const p=um([10,20,30,40]);return[`Um preço subiu ${p}% e depois caiu ${p}%. Em relação ao valor inicial, houve queda de`,p*p/100,x=>x+"%",`(1 + ${p/100}) x (1 - ${p/100}) equivale a perda de ${p*p/100}%.`]},
()=>{const a=ri(4,10),b=ri(4,10),c=ri(4,10),m=(2*a+3*b+5*c)/10;return[`Notas ${a}, ${b} e ${c} têm pesos 2, 3 e 5. A média ponderada é`,m,x=>x.toFixed(1).replace(".",","),`(${2*a} + ${3*b} + ${5*c}) / 10 = ${m.toFixed(1).replace(".",",")}.`]}];
const calculo=()=>{const [e,v,f,m]=um(GER)(),s=new Set([f(v)]),w=[];for(let i=0;w.length<3&&i<200;i++){const d=Math.max(1,Math.round(Math.abs(v)*.12)),x=v+um([-3,-2,-1,1,2,3,4])*(v<12&&v%1?.5:d),t=f(Math.round(x*100)/100);if(x>=0&&!s.has(t)){s.add(t);w.push(t)}}return{id:"calc"+Math.random().toString(36).slice(2),k:"rl",a:0,calc:1,e,c:f(v),w,m}};

/* ---------- cartões ---------- */
let F=null;const INTERV=[0,1,3,7,14];
const monta=()=>{const k=U.ck||"dia";let l=k=="dia"?[...mistura(vencidos()),...novos().slice(0,novosHoje())]:mistura(NOTAS[k]||[]);F={l:l.map(c=>c.id),i:0,ver:false,n:l.length,k}};
V.cartoes=()=>{if(!F)monta();const c=CART[F.l[F.i]],sel=`<label for="ck">Baralho<select id="ck"><option value="dia">De hoje: vencidos e novos</option>${Object.keys(LEIS).map(k=>`<option value="${k}" ${F.k==k?"selected":""}>${esc(LEIS[k].nome)} (${NOTAS[k].length})</option>`).join("")}</select></label>`,dom=Object.values(S.c).filter(x=>x[0]>=3).length;
return `<section class="miolo est"><h1>Cartões de memória</h1><p>${CARTOES.length} cartões. Você já domina ${dom} e viu ${Object.keys(S.c).length}.</p><div class="filtros">${sel}</div>${!c?`<div class="cartao fim"><p class="frase">${F.n?"Baralho concluído.":"Nenhum cartão para hoje."}</p><p>O que você errou volta amanhã. Para continuar, escolha uma lei no baralho.</p></div>`:`<div class="cabq"><span>${esc(LEIS[c.k].nome)}</span><span>${F.i+1} de ${F.l.length}</span></div><div class="prog"><i style="width:${F.i/F.l.length*100}%"></i></div><div class="cartao ${F.ver?"ver":""}"><p class="tag">${esc(rot(c))}</p><p class="frase">${rico(c.t)}</p></div><div class="linha notas">${F.ver?`<button class="n0" data-a="nota" data-n="0">Errei<small>volta hoje</small></button><button class="n1" data-a="nota" data-n="1">Difícil<small>volta amanhã</small></button><button class="n2" data-a="nota" data-n="2">Acertei<small>volta em ${prazo(c.id)}</small></button>`:`<button class="sol" data-a="vira">Mostrar resposta</button>`}</div><p class="dica">Complete as lacunas de memória antes de virar. Espaço vira; 1, 2 e 3 avaliam.</p>`}</section>`};
const prazo=id=>{const b=Math.min((S.c[id]?.[0]??1)+1,4);return INTERV[b]+(INTERV[b]==1?" dia":" dias")};
const avalia=n=>{const id=F.l[F.i],a=S.c[id],novo=!a,b=n==0?0:n==1?Math.max(1,(a?.[0]||0)):Math.min((a?.[0]??1)+1,4);let v=n==0?hoje():n==1?mais(hoje(),1):mais(hoje(),INTERV[b]);if(v>="2027-01-23"&&hoje()<"2027-01-22")v="2027-01-22";S.c[id]=[b,v,Date.now()];if(novo)S.novo[hoje()]=(S.novo[hoje()]||0)+1;if(n==0)F.l.push(id);F.i++;F.ver=false;salva();pinta()};

/* ---------- simulado ---------- */
let M=U.sim||null, conf=false;
const novoSim=min=>{const ids=[];for(const m of["port","rl","inf","mun","esp"]){const p=mistura(BANCO.filter(q=>LEIS[q.k].mat==m)).sort((a,b)=>vezes(a)-vezes(b));ids.push(...mistura(p.slice(0,MATERIAS[m].n)).map(q=>q.id))}M={ids,ord:ids.map(()=>mistura([0,1,2,3])),r:Array(45).fill(null),i:0,fim:Date.now()+min*6e4,min,ini:Date.now()};conf=false;U.sim=M;tela();pinta();scrollTo(0,0)};
const vezes=q=>S.s.filter(s=>(s.ids||[]).includes(q.id)).length*10+(S.q[q.id]?1:0);
const fecha=()=>{const by={};let pts=0;M.ids.forEach((id,i)=>{const q=acha(id),m=LEIS[q.k].mat,ok=M.r[i]===0;by[m]=(by[m]||0)+(ok?1:0);if(ok)pts+=MATERIAS[m].peso;if(M.r[i]!=null)responde(q,ok)});const usado=Math.min(M.min*60,Math.round((Date.now()-M.ini)/1000));contaTempo(usado);S.s.push({id:"s"+M.ini,ts:Date.now(),pts,by,ids:M.ids,r:M.r,ord:M.ord,seg:usado});M=null;U.sim=null;U.res=S.s.length-1;tela();salva();pinta();scrollTo(0,0)};
const resultado=s=>{const z=Object.keys(MATERIAS).filter(m=>!s.by[m]),ap=s.pts>=60&&!z.length;return `<h1>${s.pts} pontos: ${ap?"aprovado no mínimo do edital":z.length?"eliminado por zerar "+z.map(m=>MATERIAS[m].nome).join(" e "):"abaixo do mínimo de 60"}</h1><p>${new Date(s.ts).toLocaleDateString("pt-BR")}, em ${hms(s.seg)}. ${s.pts>=80?"Você bateu a meta de 80.":"Faltam "+(80-s.pts)+" pontos para a meta de 80."}</p>${regua(s.pts)}<div class="bar sm">${Object.keys(MATERIAS).map(m=>{const n=s.by[m]||0,t=MATERIAS[m].n,p=pct(n,t);return `<div><span>${MATERIAS[m].nome}</span><i><u style="width:${p}%" class="${p<60?"r":p<80?"m":"b"}"></u></i><b>${n} de ${t}</b><em>${n*MATERIAS[m].peso} pontos</em></div>`}).join("")}</div>`};
V.simulado=()=>{if(M){const q=acha(M.ids[M.i]),br=M.r.filter(x=>x==null).length;return `<section class="miolo est"><div class="cabq fix"><strong id="simrel">${hms((M.fim-Date.now())/1000)}</strong><span>${45-br} de 45 respondidas</span><button class="sol" data-a="pedefim">Finalizar</button></div>${conf?`<div class="coment"><h2>Finalizar o simulado?</h2><p>${br?`Há ${br} ${br==1?"questão":"questões"} em branco.`:"Todas as questões foram respondidas."}</p><div class="linha"><button class="sol" data-a="fim">Finalizar e corrigir</button><button class="cl2" data-a="naofim">Continuar respondendo</button><button class="cl2" data-a="desiste">Descartar simulado</button></div></div>`:""}<div class="grade">${M.ids.map((_,i)=>`<button data-a="irq" data-i="${i}" class="${M.r[i]!=null?"r":""}" ${i==M.i?'aria-current="true"':""} aria-label="Questão ${i+1}${M.r[i]!=null?", respondida":""}">${i+1}</button>`).join("")}</div>${mostraQ(q,M.ord[M.i],M.r[M.i],false)}<div class="linha"><button class="cl2" data-a="ant" ${M.i?"":"disabled"}>Anterior</button><button class="cl2" data-a="seg" ${M.i<44?"":"disabled"}>Próxima</button></div></section>`}
const s=U.res!=null&&S.s[U.res];if(s){const er=s.ids?s.ids.map((id,i)=>[acha(id),s.r[i],s.ord[i]]).filter(x=>x[0]&&x[1]!==0):[];return `<section class="miolo est">${resultado(s)}<div class="linha"><button class="sol" data-a="novosim">Voltar aos simulados</button></div><h2>${er.length} para revisar</h2>${er.map(([q,r,o])=>`<div class="rev">${mostraQ(q,o,r,true)}<p>${esc(q.m)}</p></div>`).join("")}</section>`}
return `<section class="miolo"><h1>Simulado no formato da prova</h1><p>45 questões na proporção do edital: 20 específicas, 10 de Português, 5 de Lógica, 5 de Informática e 5 sobre Contagem. Prioriza questões que você ainda não viu.</p><div class="linha"><button class="sol" data-a="sim" data-m="90">Começar em 90 minutos</button><button class="cl2" data-a="sim" data-m="180">Tempo real: 3 horas</button></div>
<h2>Seus simulados</h2>${S.s.length?`<div class="bar sm">${S.s.map((s,i)=>`<button data-a="res" data-i="${i}"><span>${new Date(s.ts).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}</span><i><u style="width:${s.pts}%" class="${s.pts<60?"r":s.pts<80?"m":"b"}"></u></i><b>${s.pts} pontos</b><em>${hms(s.seg)}</em></button>`).join("")}</div>`:`<p>Nenhum ainda. O plano marca simulados para 10, 17 e 22 de janeiro.</p>`}</section>`};
setInterval(()=>{if(M){const r=(M.fim-Date.now())/1000,e=$("#simrel");if(e)e.textContent=hms(r);if(r<=0){fecha();aviso("Tempo esgotado. Simulado corrigido.");vai("simulado")}}},1000);

/* ---------- professor (IA) ---------- */
let amostra=null, ctl=null, ocup=false;
V.professor=()=>`<section class="miolo"><h1>Professor</h1><p>Tire dúvidas ou crie questões novas sobre qualquer lei do edital. ${amostra?"As respostas usam o Claude e contam no limite de uso da sua conta.":"Aqui o pedido é montado com o resumo da lei e copiado para você colar no Claude, no aplicativo ou no site."}</p>
<div class="duasc"><div><h2>Tirar dúvida</h2><label for="pk">Assunto<select id="pk">${Object.keys(LEIS).map(k=>`<option value="${k}" ${U.pk==k?"selected":""}>${esc(LEIS[k].nome)}</option>`).join("")}</select></label><label for="pq">Sua pergunta<textarea id="pq" rows="3" placeholder="Ex.: qual a diferença entre embargo e interdição?">${esc(U.pq||"")}</textarea></label><button class="sol" data-a="pergunta">Perguntar</button><div id="resp" class="iaout" ${U.resp?"":"hidden"}>${esc(U.resp||"")}</div></div>
<div><h2>Criar questões</h2><label for="gk">Assunto<select id="gk">${Object.keys(LEIS).map(k=>`<option value="${k}" ${U.gk==k?"selected":""}>${esc(LEIS[k].nome)}</option>`).join("")}</select></label><label for="gt">Artigos que você leu hoje (opcional)<textarea id="gt" rows="6" placeholder="Cole aqui o texto da lei. As questões sairão dele, e não do resumo.">${esc(U.gt||"")}</textarea></label><button class="sol" data-a="gera">Criar 5 questões</button><div id="gresp" class="iaout" hidden></div><div id="colar" ${amostra?"hidden":""}><label for="gcola">Depois, cole aqui a resposta do Claude<textarea id="gcola" rows="4"></textarea></label><button class="cl2" data-a="colaq">Adicionar as questões</button></div><p class="dica">Você tem ${S.ia.length} questões criadas. A IA pode errar: em dúvida, vale o texto da lei.</p></div></div></section>`;
const ctx=k=>`Resumo da lei "${LEIS[k].nome}" (${LEIS[k].ref}):\n`+NOTAS[k].map(n=>rot(n)+": "+puro(n.t)).join("\n");
const falha=e=>e?.code=="rate_limited"?"Muitas perguntas seguidas. Espere um pouco e tente de novo.":e?.code=="not_granted"?"Sem permissão para usar o Claude nesta página.":"Não consegui responder agora. Tente de novo.";
const copia=async(p,el)=>{let ok=true;try{await navigator.clipboard.writeText(p)}catch{ok=false}el.hidden=false;el.innerHTML=ok?'Copiei o pedido completo, já com o resumo da lei. <a href="https://claude.ai/new" target="_blank" rel="noopener">Abra o Claude</a> e cole.':'<label>Copie o texto abaixo e cole no Claude<textarea rows="6" readonly></textarea></label>';if(!ok)$("textarea",el).value=p;return null};
const pede=async(p,el)=>{if(!amostra)return copia(p,el);if(ocup)return null;ocup=true;el.hidden=false;el.textContent="Pensando...";try{const r=await amostra(p,{onText:({text})=>{el.textContent=text}});el.textContent=r.text;return r.text}catch(e){el.textContent=falha(e);return null}finally{ocup=false}};
const REG="Você é professor de concursos. Responda em português do Brasil, com linguagem simples, em texto puro sem markdown, em até 150 palavras. Baseie-se no material abaixo. Se ele não trouxer a resposta, diga isso e indique conferir a lei. Nunca invente artigo, prazo ou valor.\n\n";
const pedido=(k,t)=>`Crie 5 questões de concurso de nível médio, estilo banca IBGP, com 4 alternativas e só uma correta, em português do Brasil. Use apenas o material abaixo como fonte. As erradas devem ser plausíveis (prazos, órgãos ou conceitos próximos) e do mesmo tamanho da correta. Não repita os temas: ${BANCO.filter(q=>q.k==k).slice(0,12).map(q=>q.e.slice(0,60)).join("; ")}.\nResponda só com um array JSON de objetos {"enunciado":"","correta":"","erradas":["","",""],"comentario":"explica com o artigo","artigo":"número"}.\n\nMATERIAL:\n${t||ctx(k)}`;
const converte=(r,k)=>(Array.isArray(r)?r:r?.questoes||[]).filter(q=>q&&q.enunciado&&q.correta&&Array.isArray(q.erradas)&&q.erradas.length>=3&&new Set([q.correta,...q.erradas.slice(0,3)]).size==4).map((q,i)=>({id:"ia"+Date.now()+"-"+i,ia:1,k,a:String(q.artigo||"").replace(/^art\.?\s*/i,"").slice(0,20),e:String(q.enunciado),c:String(q.correta),w:q.erradas.slice(0,3).map(String),m:String(q.comentario||"")}));
const importaIA=(t,k)=>{try{const a=t.indexOf('['),b=t.lastIndexOf(']');const l=converte(JSON.parse(t.slice(a,b+1)),k);if(!l.length)return 0;S.ia=[...S.ia,...l].slice(-150);salva();return l.length}catch{return 0}};
const gera=async()=>{const el=$("#gresp"),k=$("#gk").value,t=$("#gt").value.trim().slice(0,30000);if(!amostra){$("#colar").hidden=false;return copia(pedido(k,t),el)}if(ocup)return;ocup=true;el.hidden=false;el.textContent="Escrevendo 5 questões. Leva cerca de meio minuto.";
try{const r=await amostra.json(pedido(k,t),{cache:false});
const l=converte(r,k);
if(!l.length)throw 0;S.ia=[...S.ia,...l].slice(-150);salva();ocup=false;abre(l,"Questões novas: "+LEIS[k].nome)}catch(e){el.textContent=falha(e)}ocup=false};

/* ---------- desempenho ---------- */
V.desempenho=()=>{const pr=projecao(),ds=Array.from({length:14},(_,i)=>mais(hoje(),i-13)),mx=Math.max(120,...ds.map(d=>(S.m[d]||0)/60)),tot=Object.values(S.m).reduce((a,b)=>a+b,0),fr=Object.keys(LEIS).map(k=>({k,...estat(q=>q.k==k)})).filter(x=>x.n>=3&&x.ok/x.n<.7).sort((a,b)=>a.ok/a.n-b.ok/b.n).slice(0,3);
return `<section class="miolo"><h1>${pr==null?"Desempenho":`Projeção: ${pr} de 100 pontos`}</h1><p>${pr==null?"A projeção aparece com 20 questões específicas e 5 de cada outra matéria.":"Calculada pela sua última resposta em cada questão e pelos pesos do edital. É uma estimativa sobre este banco, não uma previsão da prova."}</p>${regua(pr)}
<h2>${fr.length?"Ataque primeiro":"Por matéria"}</h2>${fr.length?`<div class="acoes">${fr.map(x=>`<button data-a="qlei" data-k="${x.k}"><b>${pct(x.ok,x.n)}%</b><span>${esc(LEIS[x.k].nome)}: treinar agora</span></button>`).join("")}</div>`:""}
<div class="bar sm">${Object.keys(MATERIAS).map(m=>{const e=matStat(m),p=pct(e.ok,e.n);return `<div><span>${MATERIAS[m].nome}</span><i><u style="width:${p}%" class="${p<60?"r":p<80?"m":"b"}"></u></i><b>${e.n?p+"%":"–"}</b><em>vale ${MATERIAS[m].n*MATERIAS[m].peso} pontos</em></div>`}).join("")}</div>
<h2>Tempo de estudo: ${Math.floor(tot/3600)}h${String(Math.floor(tot%3600/60)).padStart(2,"0")} no total</h2><div class="cols" role="img" aria-label="Minutos por dia nos últimos 14 dias">${ds.map(d=>{const m=Math.round((S.m[d]||0)/60);return `<div><b>${m||""}</b><i style="height:${m/mx*110}px"></i><span>${d.slice(8)}</span></div>`}).join("")}</div><p class="dica">Minutos cronometrados por dia. A meta diária é 120.</p>
<h2>Acerto por lei</h2>${barras()}
<h2>Recomeçar</h2><p>Apaga respostas, cartões, simulados e dias concluídos em todos os aparelhos.</p><div class="linha">${U.apaga?`<button class="n0" data-a="apaga">Apagar tudo mesmo</button><button class="cl2" data-a="naoapaga">Cancelar</button>`:`<button class="cl2" data-a="pedeapaga">Apagar meu progresso</button>`}</div></section>`};

/* ---------- conta e backup ---------- */
const troca=n=>{S=Object.assign(VAZIO(),n);S.reset=Date.now();Q=M=T=F=null;U={};tela();salva();pinta()};
V.conta=()=>WEB?window.Nuvem.tela():`<section class="miolo est"><h1>Conta e backup</h1><p>Aqui o progresso fica guardado na sua conta do Claude. Para levar tudo para a versão web, copie o backup e restaure lá.</p>${telaBackup(false)}</section>`;
const telaBackup=w=>`<h2>Backup manual</h2><div class="linha">${w?`<button class="cl2" data-a="baixa">Baixar arquivo</button>`:""}<button class="cl2" data-a="copiab">Copiar backup</button></div><label for="rb" class="mt">Restaurar: cole o backup aqui<textarea id="rb" rows="3"></textarea></label><button class="cl2" data-a="restaura">Restaurar este backup</button><p class="dica">Restaurar troca o progresso atual pelo do backup.</p>`;

/* ---------- navegação e eventos ---------- */
const NAV=[["hoje","Hoje",""],["aulas","Aulas",""],["questoes","Questões",""],["cartoes","Cartões",""],["treinos","Treinos","Casos de fiscal, duelos e cálculo"],["simulado","Simulado","45 questões com tempo e nota"],["leis","Leis","Resumo por artigo, com busca"],["plano","Plano","Os 33 dias até a prova"],["desempenho","Desempenho","Projeção, tempo e pontos fracos"],["professor","Professor","Dúvidas e questões novas com o Claude"],["conta","Conta",WEB?"Backup, senha e colega":"Backup do progresso"]];
const ABAS=["hoje","aulas","questoes","cartoes"];
const ICO={hoje:"M4 20V9l8-6 8 6v11h-6v-6h-4v6z",aulas:"M3 5h7l2 2 2-2h7v13h-7l-2 2-2-2H3z",questoes:"M4 4h16v13H9l-5 4z",cartoes:"M7 3h13v14H7zM4 7v14h13",mais:"M4 6h16M4 12h16M4 18h16"};
const vista=()=>{const h=location.hash.slice(1);return V[h]?h:"hoje"};
const vai=v=>{if(vista()==v&&location.hash)pinta();else location.hash=v;scrollTo(0,0)};
const pinta=()=>{const v=vista(),f=document.activeElement?.dataset||{},sel=f.a?`[data-a="${f.a}"]`+["o","i","k","d","n"].map(x=>f[x]!=null?`[data-${x}="${CSS.escape(f[x])}"]`:"").join(""):"";$("#app").innerHTML=V[v]();if(sel)$(sel,$("#app"))?.focus({preventScroll:true});$$("#abas a").forEach(a=>{const x=a.hash.slice(1);x==v||x=="mais"&&!ABAS.includes(v)?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});$$("#nav a").forEach(a=>{const s=a.hash=="#"+v;s?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current");if(s){const n=$("#nav");n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2}});if(v=="hoje")cena()};
$("#nav").innerHTML=NAV.map(([a,b])=>`<a href="#${a}">${b}</a>`).join("");
$("#abas").innerHTML=[...ABAS,"mais"].map(a=>`<a href="#${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[a]}"/></svg>${a=="mais"?"Mais":NAV.find(n=>n[0]==a)[1]}</a>`).join("");
addEventListener("hashchange",()=>{cala();if(vista()=="cartoes")F=null;U.apaga=false;pinta();scrollTo(0,0)});
const A={ir:e=>vai(e.v),
inicia:e=>{const p=planoHoje(),b=blocos(p)[+e.i];T={d:p.d,i:+e.i,n:b[1],r:b[0]*60,on:true};ultimo=Date.now();U.t={...T,on:false};tela();pinta()},
pausa:()=>{T.on=!T.on;ultimo=Date.now();U.t={...T,on:false};tela();salva();pinta()},para:()=>{T=null;U.t=null;tela();salva();pinta()},
feito:e=>{S.d[e.d]=[feito(e.d)?0:1,Date.now()];U.dia=e.d;salva();tela();pinta()},
qdia:e=>{const p=e.d?PDIA[e.d]:planoHoje();if(p.sim)return vai("simulado");const fa=falta(p)[0];if(fa){aviso("Primeiro a teoria, depois as questões.");return A.aula({id:fa.id})}const l=doDia(p),n=l.filter(q=>!S.q[q.id]);abre(mistura(n.length?n:l).slice(0,e.d?20:12),p.t,null,e.d?null:"pr")},
qerros:()=>abre(mistura(erradas()).slice(0,20),"Caderno de erros"),
aquece:()=>abre(mistura(pendentes()).slice(0,10),"Aquecimento: seus erros",null,"aq"),
rapido:e=>{const n=+e.n,pe=mistura(pendentes()).slice(0,Math.ceil(n*.4)),es=mistura(estudadas()),l=[...pe];if(!es.length){aviso("Leia a primeira aula. O treino usa só o que você já estudou.");return A.aula({id:(falta(planoHoje())[0]||AULAS[0]).id})}
for(const f of[es.filter(q=>!S.q[q.id]),es])for(const q of f)if(l.length<n&&!l.includes(q))l.push(q);abre(mistura(l),`${n} minutos no ônibus`)},
caso:e=>abre(CASOS[+e.i][3].map((_,j)=>FIXAS[`c${e.i}-${j}`]),CASOS[+e.i][0]),
duelo:e=>abre(mistura(Object.values(FIXAS).filter(q=>q.o&&(e.g==null||q.duelo==+e.g))).slice(0,12),e.g==null?"Duelo misto":"Duelo: "+DUELOS[+e.g][0]),
aula:e=>{cala();U.aula=e.id;AC={};if(lida(e.id)&&!e.fica)U.pt={...U.pt,[e.id]:0};tela();vai("aulas")},parte:e=>{cala();U.pt={...U.pt,[U.aula]:+e.n};tela();pinta();scrollTo(0,0)},ouve:()=>fala(),aulas:()=>{cala();U.aula=null;tela();pinta();scrollTo(0,0)},
achk:e=>{const q=FIXAS[e.q];if(AC[q.id])return;AC[q.id]={o:+e.o,ord:ACO[q.id]};responde(q,+e.o==0);pinta()},
fimaula:e=>{const a=AULA[e.id];S.au[a.id]=Date.now();passo("au:"+a.id,a.d);cala();U.aula=null;tela();aviso("Aula concluída. Os cartões e as questões deste tema foram liberados.");vai("hoje");scrollTo(0,0)},praticar:e=>{const l=BANCO.filter(q=>AQ[q.id]==e.id);S.au[e.id]=Date.now();U.aula=null;salva();abre(mistura(l),AULA[e.id].t,null,!falta(planoHoje()).length&&AULA[e.id].d==planoHoje().d?"pr":null)},
corrige:()=>{const t=$("#exp").value.trim(),a=AULA[U.aula];if(t.length<20)return aviso("Escreva ao menos uma frase completa.");pede(REG+ctx(a.k)+"\n\nAULA:\n"+a.l.join("\n")+"\n\nO aluno explicou o tema com as próprias palavras:\n"+t+"\n\nDiga o que ele acertou, o que errou ou esqueceu, e termine com uma pergunta curta para ele pensar.",$("#iaout"))},
chute:()=>{const q=acha(Q.ids[Q.i]),r=S.q[q.id];S.q[q.id]=[r[0],r[1],Date.now(),1,1,mais(hoje(),1)];Q.chute=true;U.q=Q;salva();tela();pinta()},
volta:()=>{Q=null;U.q=null;tela();vai("hoje")},
colaq:()=>{const n=importaIA($("#gcola").value,$("#gk").value);n?abre(S.ia.slice(-n),"Questões novas: "+LEIS[$("#gk").value].nome):aviso("Não encontrei questões nesse texto.")},qlei:e=>{const l=todas().filter(q=>q.k==e.k),n=l.filter(q=>!S.q[q.id]||!S.q[q.id][3]);abre(mistura(n.length?n:l).slice(0,15),LEIS[e.k].nome)},
lei:e=>{U.lei=e.k;U.busca="";tela();pinta()},verlei:e=>{U.lei=e.k;U.busca="";tela();vai("leis")},
comeca:()=>{const k=$("#fk").value,m=$("#fm").value,n=+$("#fn").value;Object.assign(U,{fk:k,fm2:m,fn:n});let l=(m=="estudei"?estudadas():m=="ia"?S.ia:m=="erros"?erradas():BANCO).filter(q=>k=="todas"||(k.startsWith("m:")?LEIS[q.k].mat==k.slice(2):q.k==k));if(m=="estudei"&&!l.length){aviso("Você ainda não concluiu a teoria deste assunto. Comece pela aula.");return vai("aulas")}if(m=="novas"){const x=l.filter(q=>!S.q[q.id]);if(x.length)l=x;else if(l.length)aviso("Você já respondeu todas deste filtro. Mostrando de novo.")}abre(mistura(l).slice(0,n),k=="todas"?"Questões variadas":$("#fk").selectedOptions[0].textContent.replace(/ \(\d+\)$/,""))},
calc:()=>{const l=Array.from({length:10},calculo);abre(l,"Treino de cálculo",l)},
alt:e=>{const o=+e.o;if(vista()=="simulado"){if(!M)return;M.r[M.i]=M.r[M.i]===o?null:o;U.sim=M;tela();return pinta()}if(!Q||Q.esc!=null)return;const q=acha(Q.ids[Q.i]);Q.esc=o;Q.chute=false;if(o==0)Q.ok++;if(q.calc){S.calc[o==0?0:1]++;salva()}else responde(q,o==0);U.q=Q;tela();pinta();const c=$(".coment");if(c&&c.getBoundingClientRect().bottom>innerHeight)c.scrollIntoView({block:"end",behavior:"smooth"})},
prox:()=>{Q.i++;if(Q.i>=Q.ids.length&&Q.rot)passo(Q.rot,Q.dia);Q.esc=null;Q.ord=null;U.q=Q;tela();pinta();scrollTo(0,0)},fecha:()=>{Q=null;U.q=null;tela();pinta();scrollTo(0,0)},
explica:()=>{const q=acha(Q.ids[Q.i]);pede(REG+ctx(q.k)+`\n\nQUESTÃO: ${q.e}\nCorreta: ${q.c}\nErradas: ${q.w.join(" | ")}\nO aluno marcou: ${alt(q)[Q.esc]}\nComentário oficial: ${q.m}\n\nExplique por que a correta está certa, por que a marcada está errada (se for o caso) e dê um macete para não errar de novo.`,$("#iaout"))},
vira:()=>{F.ver=true;pinta()},nota:e=>avalia(+e.n),
sim:e=>novoSim(+e.m),irq:e=>{M.i=+e.i;pinta()},ant:()=>{M.i--;pinta()},seg:()=>{M.i++;pinta()},pedefim:()=>{conf=true;pinta();scrollTo(0,0)},naofim:()=>{conf=false;pinta()},fim:fecha,desiste:()=>{M=null;U.sim=null;conf=false;tela();pinta()},res:e=>{U.res=+e.i;pinta();scrollTo(0,0)},novosim:()=>{U.res=null;tela();pinta();scrollTo(0,0)},
copiab:async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));aviso("Backup copiado.")}catch{$("#rb").value=JSON.stringify(S);aviso("Copie o texto da caixa.")}},
baixa:()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));a.download="sala-do-fiscal-"+hoje()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},
restaura:()=>{try{const n=JSON.parse($("#rb").value);if(!n||typeof n.q!="object"||typeof n.c!="object")throw 0;troca(n);aviso("Backup restaurado.")}catch{aviso("Esse texto não é um backup válido.")}},
pergunta:async()=>{const k=$("#pk").value,p=$("#pq").value.trim();if(!p)return;const r=await pede(REG+ctx(k)+"\n\nPERGUNTA: "+p,$("#resp"));if(r){U.resp=r;tela()}},gera,
pedeapaga:()=>{U.apaga=true;pinta()},naoapaga:()=>{U.apaga=false;pinta()},apaga:()=>{S=VAZIO();S.reset=Date.now();U={};Q=M=T=F=null;tela();salva();pinta();aviso("Progresso apagado.")}};
document.addEventListener("click",ev=>{const h=ev.target.closest("mark.h");if(h){h.classList.toggle("v");return}const l=ev.target.closest("[data-dia]");if(l){U.dia=l.dataset.dia;tela();setTimeout(()=>$("#d-"+U.dia)?.scrollIntoView({block:"center"}),60);return}const b=ev.target.closest("[data-a]");if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset)});
let tb=0;document.addEventListener("input",ev=>{const i=ev.target.id;if(i=="busca"){U.busca=ev.target.value;clearTimeout(tb);tb=setTimeout(()=>{const p=document.createElement("div");p.innerHTML=V.leis();$("#corpolei").innerHTML=$("#corpolei",p).innerHTML;tela()},150)}if(i=="exp"){U.exp={...U.exp,[U.aula]:ev.target.value};tela()}if(["pq","gt"].includes(i)){U[i]=ev.target.value;tela()}});
document.addEventListener("change",ev=>{const t=ev.target;if(t.id=="esc"){U.esc=t.checked;tela();pinta()}if(t.id=="ck"){U.ck=t.value;F=null;pinta()}if(["pk","gk","fk","fm","fn"].includes(t.id)){U[t.id=="fm"?"fm2":t.id]=t.value;tela()}});
document.addEventListener("keydown",ev=>{if(/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)||ev.ctrlKey||ev.metaKey||ev.altKey)return;const v=vista(),n=+ev.key;
if((ev.key=="Enter"||ev.key==" ")&&ev.target.matches?.("mark.h")){ev.preventDefault();ev.target.classList.toggle("v");return}
if(v=="questoes"&&Q||v=="simulado"&&M){if(n>=1&&n<=4)$$(".alts button")[n-1]?.click();else if(v=="questoes"&&ev.key=="Enter"&&ev.target.tagName!="BUTTON")$('[data-a="prox"]')?.click()}
if(v=="cartoes"&&F){if(ev.key==" "&&!F.ver&&F.l[F.i]){ev.preventDefault();A.vira()}else if(F.ver&&n>=1&&n<=3)avalia(n-1)}});
let diaV=hoje();document.addEventListener("visibilitychange",()=>{if(WEB&&!window.Nuvem.dentro())return;if(!document.hidden&&diaV!=hoje()){diaV=hoje();if(!Q&&!M&&!T){F=null;pinta()}}if(document.hidden){salva();if(T){U.t={...T,on:false};tela()}}});
const ro=new ResizeObserver(()=>cena());ro.observe($("#app"));
if(WEB)window.Nuvem.liga({pega:()=>S,poe:(n,forca)=>{const a=JSON.stringify(S);S=forca?Object.assign(VAZIO(),n):une(S,n);grava(KD,S);if(JSON.stringify(S)!=a&&!Q&&!M&&!(F&&F.i)&&!T&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))pinta();return JSON.stringify(S)!=JSON.stringify(n)},troca,acoes:A,aviso,estado:nuvem,telaBackup,esc,pinta,entrar:()=>{document.body.classList.add("fora")}});
if(!WEB||window.Nuvem.dentro())pinta();

/* ---------- conta: progresso em qualquer aparelho ---------- */
if(!WEB)(async()=>{const uso=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
uso("sample").then(s=>{amostra=s||false;if(vista()=="professor"&&!s)pinta()});
const [db,user]=await Promise.all([uso("db"),uso("user")]);const id=user&&await user.id().catch(()=>null);
if(!db||!id){nuvem("Progresso salvo neste navegador");return}
try{doc=db.doc("data/users/"+id+"/progresso");const r=await doc.get();if(r.metadata?.fromCache)throw 0;if(r.exists){const antes=JSON.stringify(S);S=une(S,JSON.parse(r.data().json));if(JSON.stringify(S)!=antes&&!Q&&!M&&!F?.i&&!T)pinta()}podeGravar=true;grava(KD,S);nuvem("Progresso salvo na sua conta");envia()}catch{nuvem("Sem conexão: salvo neste navegador")}})();
}
