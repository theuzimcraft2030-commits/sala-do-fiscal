/* Contas, sincronização e cópias. Cada pessoa só lê e grava as próprias linhas (regras no banco). */
{
const C=window.NUVEM,DOM="@aluno.saladofiscal.app",g=k=>localStorage.getItem(k),p=(k,v)=>v==null?localStorage.removeItem(k):localStorage.setItem(k,v);
let ses=null;try{ses=JSON.parse(g("sf-sessao"))}catch{}
let L=null,rodando=null,copias=null,convite="",modo="entrar",troca=0;
const uid=()=>g("sf-uid"),$=s=>document.querySelector(s);
class Rede extends Error{}
const req=async(cam,o={},token)=>{let r;try{r=await fetch(C.url+cam,{...o,headers:{apikey:C.chave,"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{}),...o.headers}})}catch{throw new Rede("rede")}
  if(r.status>=500)throw new Rede("servidor");const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}if(!r.ok){const e=new Error(j?.erro||j?.msg||j?.message||"erro");e.st=r.status;throw e}return j};
const guarda=j=>{ses={a:j.access_token,r:j.refresh_token,ate:Date.now()+(j.expires_in-90)*1000,id:j.user.id,nome:j.user.user_metadata?.nome||j.user.email.split("@")[0],usuario:j.user.email.split("@")[0],dono:!!j.user.app_metadata?.dono};p("sf-sessao",JSON.stringify(ses));p("sf-uid",ses.id)};
const renova=async()=>{const f=async()=>{try{const x=JSON.parse(g("sf-sessao"));if(x&&x.r)ses=x}catch{}if(ses.ate>Date.now())return;try{guarda(await req("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:ses.r})}))}catch(e){if(!(e instanceof Rede)&&(e.st==400||e.st==401||e.st==403)){ses=null;p("sf-sessao",null);mostra("Sua sessão venceu. Entre de novo. Seu progresso continua neste aparelho.")}throw e}};
  return navigator.locks?navigator.locks.request("sf-renova",f):f()};
const api=async(cam,o)=>{if(!ses)throw new Error("sem sessao");if(ses.ate<Date.now())await renova();return req(cam,o,ses.a)};
const estado=t=>L&&L.estado(t);
const sobe=async()=>{estado("Sincronizando");
  try{const r=await api("/rest/v1/progresso?select=dados&user_id=eq."+ses.id);const v=p1();let muda=true;if(r[0])muda=L.poe(r[0].dados);
    if(muda||!r[0])await api("/rest/v1/progresso?on_conflict=user_id",{method:"POST",headers:{prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:ses.id,dados:L.pega()})});
    if(p1()==v){p("sf-pend:"+ses.id,null);estado("Salvo na nuvem às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}))}
  }catch(e){estado(e instanceof Rede?"Sem internet. Salvo no celular; envio quando a conexão voltar":ses?"Não consegui salvar na nuvem. Salvo neste aparelho":"Entre de novo para sincronizar");return false}return true};
const p1=()=>g("sf-pend:"+ses?.id);
const sincroniza=()=>{if(!ses||!L)return Promise.resolve(false);return rodando||(rodando=sobe().finally(()=>{rodando=null}))};
const mostra=t=>{document.body.classList.add("fora");const el=$("#porta");el.hidden=false;const n=modo=="criar";
  el.innerHTML=`<div class="miolo est"><h1>Sala do Fiscal</h1><p class="sub">Plano, aulas, questões e simulados para o concurso de Fiscal de Contagem. Funciona até sem internet.</p><form id="fp" autocomplete="on">
${n?`<label>Código de convite<input id="fc" required autocapitalize="characters" autocomplete="off" value="${(new URLSearchParams(location.search).get("convite")||"").replace(/[^\w-]/g,"")}"></label><label>Seu nome<input id="fn1" required maxlength="40" autocomplete="name"></label>`:""}
<label>Usuário<input id="fu" name="username" required pattern="[A-Za-z0-9._\\-]{3,30}" title="De 3 a 30 letras, números, ponto ou hífen" autocapitalize="none" spellcheck="false" autocomplete="username"></label>
<label>Senha<input id="fs" name="password" type="password" required minlength="8" autocomplete="${n?"new-password":"current-password"}"></label>${n?`<p class="sub">Mínimo de 8 caracteres. Se já tem conta e recebeu um código de nova senha, use o mesmo usuário.</p>`:""}
<p id="fe" role="alert">${t||""}</p><button class="sol" id="fb">${n?"Criar conta":"Entrar"}</button></form><button class="fan" id="fm2">${n?"Já tenho conta":"Tenho um código de convite"}</button></div>`;
  $("#fm2").onclick=()=>{modo=n?"entrar":"criar";mostra()};
  $("#fp").onsubmit=async ev=>{ev.preventDefault();const u=$("#fu").value.trim().toLowerCase(),s=$("#fs").value,b=$("#fb");b.disabled=true;$("#fe").textContent="";
    try{if(n)await req("/functions/v1/conta",{method:"POST",body:JSON.stringify({acao:"criar",codigo:$("#fc").value.trim().toUpperCase(),nome:$("#fn1").value.trim(),usuario:u,senha:s})});
      guarda(await req("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:u+DOM,password:s})}));location.replace(location.pathname+"#hoje");location.reload()}
    catch(e){b.disabled=false;$("#fe").textContent=e instanceof Rede?"Sem conexão. Para entrar pela primeira vez é preciso internet.":n?e.message:e.st==429?"Muitas tentativas. Espere um minuto.":"Usuário ou senha incorretos."}}};
const A={
 sinc:async()=>{(await sincroniza())&&L.aviso("Tudo salvo na nuvem.")},
 sair:async()=>{clearTimeout(troca);const ok=await sincroniza();if(!ok&&p1()&&A.sair.c!==1){A.sair.c=1;return L.aviso("Há progresso não enviado. Toque em Sair de novo para sair assim mesmo.")}
   const id=ses?.id;try{if(ses)await req("/auth/v1/logout?scope=local",{method:"POST"},ses.a)}catch{}if(ok){p("sf-dados:"+id,null);p("sf-tela:"+id,null);p("sf-pend:"+id,null)}p("sf-sessao",null);p("sf-uid",null);location.reload()},
 convida:async e=>{try{const r=await api("/functions/v1/conta",{method:"POST",body:JSON.stringify({acao:"convite",usuario:e.senha?$("#cu").value.trim().toLowerCase():null})});convite=r.codigo;L.pinta()}catch(x){L.aviso(x instanceof Rede?"Sem internet agora.":x.message)}},
 copiac:async()=>{const t=`Sala do Fiscal: ${location.origin+location.pathname}?convite=${convite}\nToque em "Tenho um código de convite" e use o código ${convite}`;try{await navigator.clipboard.writeText(t);L.aviso("Convite copiado.")}catch{L.aviso("Código: "+convite)}},
 copias:async()=>{try{copias=await api("/rest/v1/copias?select=dia,feita&order=dia.desc&user_id=eq."+ses.id);L.pinta()}catch{L.aviso("Sem internet agora.")}},
 volta1:async e=>{if(A.volta1.d!=e.quando){A.volta1.d=e.quando;return L.aviso("Toque de novo para trocar o progresso atual por esta cópia.")}A.volta1.d=0;try{const r=await api("/rest/v1/copias?select=dados&dia=eq."+e.quando+"&user_id=eq."+ses.id);if(!r[0])throw 0;L.troca(r[0].dados);L.aviso("Cópia restaurada.")}catch{L.aviso("Não consegui restaurar agora.")}},
 senha:async()=>{const s=$("#ns").value;if(s.length<8)return L.aviso("Use pelo menos 8 caracteres.");try{await api("/auth/v1/user",{method:"PUT",body:JSON.stringify({password:s})});$("#ns").value="";L.aviso("Senha trocada.")}catch(x){L.aviso(x instanceof Rede?"Sem internet agora.":"Não consegui trocar. Tente outra senha.")}}
};
window.Nuvem={dentro:()=>!!uid()&&!!ses,pendente:()=>{if(ses)p("sf-pend:"+ses.id,String(Date.now()+Math.random()))},sincroniza,
 liga:o=>{L=o;Object.assign(o.acoes,A);if(!ses||!uid()){if(new URLSearchParams(location.search).get("convite"))modo="criar";return mostra()}
  sincroniza();addEventListener("online",sincroniza);document.addEventListener("visibilitychange",()=>{sincroniza()});setInterval(()=>{if(!document.hidden)sincroniza()},12e4)},
 tela:()=>`<section class="miolo est"><h1>${L.esc(ses?.nome)}</h1><p>Usuário ${L.esc(ses?.usuario)}. Seu progresso é só seu: nenhum outro usuário consegue ver.</p><div class="linha"><button class="sol" data-a="sinc">Sincronizar agora</button><button class="cl2" data-a="sair">Sair deste aparelho</button></div>
<h2>Cópias automáticas</h2><p>A nuvem guarda uma cópia por dia, dos últimos 21 dias de estudo.</p>${copias?`<div class="dias">${copias.map(c=>`<div class="lin"><b>${c.dia.split("-").reverse().join("/")}</b><button class="cl2" data-a="volta1" data-quando="${c.dia}">Restaurar</button></div>`).join("")||"<p>A primeira cópia aparece depois de estudar hoje.</p>"}</div>`:`<button class="cl2" data-a="copias">Ver cópias</button>`}
${L.telaBackup(true)}
${ses?.dono?`<h2>Convidar colega</h2><p>O código cria uma conta separada da sua. Vale uma vez, por 7 dias.</p>${convite?`<p class="codigo">${L.esc(convite)}</p><button class="sol" data-a="copiac">Copiar convite</button>`:`<button class="cl2" data-a="convida">Gerar convite</button>`}<label for="cu" class="mt">O colega esqueceu a senha? Digite o usuário dele<input id="cu" autocapitalize="none"></label><button class="cl2" data-a="convida" data-senha="1">Gerar código de nova senha</button>`:""}
<h2>Trocar minha senha</h2><label for="ns">Nova senha<input id="ns" type="password" minlength="8" autocomplete="new-password"></label><button class="cl2" data-a="senha">Trocar senha</button></section>`};
if("serviceWorker" in navigator&&location.protocol!="file:"){const tinha=!!navigator.serviceWorker.controller;let nova=false;navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.serviceWorker.addEventListener("controllerchange",()=>{if(tinha){nova=true;L&&L.aviso("Versão nova pronta. Ela abre na próxima tela.")}});addEventListener("hashchange",()=>{if(nova)location.reload()})}
}
