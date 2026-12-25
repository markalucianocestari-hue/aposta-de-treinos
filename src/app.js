// Telas e regras da aposta. Recebe db, assets e a identidade de quem entrou.
import { EXERCICIOS, FICHAS, MUSCULOS, acharExercicio, corpo, figura, musculoDa } from './exercicios.js';
export function startApp({db,assets,uid,owner,signOut,inviteLink}){
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const p2=n=>String(n).padStart(2,'0'), iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`, today=()=>iso(new Date());
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c||1)}, br=s=>dt(s).toLocaleDateString('pt-BR');
const hm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const addM=(m,i)=>{const d=dt(m+'-01');d.setMonth(d.getMonth()+i);return iso(d).slice(0,7)};
const mEnd=m=>{const d=dt(m+'-01');return iso(new Date(d.getFullYear(),d.getMonth()+1,0))};
const mName=(m,l='short')=>dt(m+'-01').toLocaleDateString('pt-BR',{month:l}).replace('.','');
const TABS=[['painel','Placar'],['treinos','Treinos'],['caixa','Caixa'],['premios','Prêmios e prendas'],['contrato','Contrato']];
const DEF={title:'Aposta de treinos 2027',start:'2027-01',stake:35000,maxInst:6,goal:12,photos:3,minutes:30,fine:10,mode:'fixo',midPct:30,split:'70/30',live:true};
const GEST=['três dedos levantados','sinal de paz','joinha com a mão esquerda','mão aberta na testa','braço flexionado','sinal de OK','duas mãos abertas','dedo apontando para cima','punho fechado no peito','mão no queixo'];
const gesture=d=>GEST[[...d].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7)%GEST.length];
const PREMIOS=[
 {id:'p1',f:'mid',t:'Troféu itinerante',d:'Uma anilha velha pintada, com o nome de cada campeão. Fica na casa do líder até dezembro.'},
 {id:'p2',f:'mid',t:'Massagem esportiva',d:'Uma sessão de recuperação paga com parte do prêmio.'},
 {id:'p3',f:'mid',t:'Kit de academia',d:'Strap, coqueteleira, toalha e luvas para quem lidera no meio do ano.'},
 {id:'p4',f:'mid',t:'DJ do grupo',d:'O líder escolhe a playlist e o treino coletivo do mês seguinte.'},
 {id:'p5',f:'mid',t:'Prêmio de evolução',d:'Um brinde simbólico para quem mais aumentou os treinos do 1º para o 2º trimestre.'},
 {id:'p6',f:'fim',t:'Tênis de treino',d:'O campeão converte sua parte do caixa em um par novo.'},
 {id:'p7',f:'fim',t:'Corrida de rua com torcida',d:'Inscrição paga para o campeão, e o grupo vai torcer de camiseta combinando.'},
 {id:'p8',f:'fim',t:'Fim de semana do grupo',d:'Parte do caixa vira uma viagem curta com trilha. O campeão escolhe o quarto.'},
 {id:'p9',f:'fim',t:'Jantar do campeão',d:'Todos se reúnem, e o campeão não paga a conta.'},
 {id:'p10',f:'fim',t:'Clube dos 12',d:'Quem bater os 12 meses ganha camiseta exclusiva, mesmo sem subir ao pódio.'}];
const PRENDAS=[
 {id:'d1',t:'Garçom do churrasco',d:'Serve o grupo no próximo encontro.'},
 {id:'d2',t:'Camisa do rival',d:'Faz um treino com a camisa do time rival e registra a foto.'},
 {id:'d3',t:'Marmiteiro da semana',d:'Prepara uma marmita saudável para o líder do mês.'},
 {id:'d4',t:'Playlist imposta',d:'Treina uma vez ouvindo só o que o grupo escolher.'},
 {id:'d5',t:'Discurso do derrotado',d:'Grava um áudio de um minuto elogiando o líder.'},
 {id:'d6',t:'Personal por um dia',d:'Monta e conduz o aquecimento do próximo treino coletivo.'},
 {id:'d7',t:'Foto de perfil',d:'Usa por 24 horas uma foto engraçada escolhida pelo grupo, com direito a um veto.'},
 {id:'d8',t:'Café por sua conta',d:'Paga o café pós-treino do grupo, até R$ 40.'},
 {id:'d9',t:'Dança da vergonha',d:'Aprende uma coreografia curta e manda o vídeo só no grupo.'},
 {id:'d10',t:'Motorista da rodada',d:'Dá carona para o próximo treino ou encontro.'},
 {id:'d11',t:'Guardião das anilhas',d:'Guarda os pesos de todos no próximo treino coletivo.'},
 {id:'d12',t:'Boa ação',d:'Doa um quilo de alimento por treino que faltou.'}];
const S={cfg:null,members:{},signatures:{},reviews:{},votes:{},ledger:{},results:{},draws:{},work:{}};
const me=uid;let ready=false,fail='',slow=false,shown=12,filt='',stream=null,facing='environment',draft={},subs={},tt,busy=false,musc='peito',fic='';
const mk=(tag,m)=>{const e=document.createElement(tag);e.textContent=m;return e};
const toast=m=>{$('toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',5000)};

/* ---- regras ---- */
const ids=()=>Object.keys(S.members).sort((a,b)=>nm(a).localeCompare(nm(b),'pt-BR')), nm=u=>S.members[u]?.name||'Alguém';
const months=()=>Array.from({length:12},(_,i)=>addM(S.cfg.start,i));
const shots=w=>Array.isArray(w?.shots)?w.shots:[];
function check(w){const s=shots(w),c=S.cfg,m=new Set(s.filter(x=>x.k==='m').map(x=>String(x.name).trim().toLowerCase())).size,t=s.map(x=>x.at).sort((a,b)=>a-b),gap=t.length?Math.floor((t[t.length-1]-t[0])/6e4):0,self=s.some(x=>x.k==='selfie');
 return {self,m,gap,full:self&&m>=c.photos&&gap>=c.minutes}}
function votesOn(u,d){let y=0,n=0;for(const r of ids())if(r!==u){const v=S.reviews[r]?.v?.[u+'_'+d];if(v===1)y++;if(v===-1)n++}const o=ids().length-1;return{y,n,o,refused:o>0&&n*2>o}}
const valid=(u,d)=>check(S.work[u]?.[d]).full&&!votesOn(u,d).refused;
const count=(u,m)=>Object.keys(S.work[u]||{}).filter(d=>d.startsWith(m)&&valid(u,d)).length;
function stat(u,m){const n=count(u,m),t=today();if(S.ledger[`${u}-w${m}`])return{n,s:'par'};if(n>=S.cfg.goal)return{n,s:'done'};if(t<m+'-01')return{n,s:'fut'};return{n,s:t>mEnd(m)?'miss':'now'}}
function fineOf(u,m){const x=stat(u,m),c=S.cfg;if(x.s!=='miss')return 0;const f=c.stake*c.fine/100;return Math.round(c.mode==='prop'?f*(c.goal-x.n)/c.goal:f)}
function insts(u){const n=Math.min(S.cfg.maxInst,Math.max(1,S.members[u]?.inst|0||1)),b=Math.floor(S.cfg.stake/n);return Array.from({length:n},(_,i)=>({i,id:`${u}-i${i}`,due:addM(S.cfg.start,i)+'-10',v:i?b:S.cfg.stake-b*(n-1)}))}
const sum=k=>Object.values(S.ledger).filter(l=>l.kind===k).reduce((a,l)=>a+(+l.v||0),0);
const inn=()=>sum('stake')+sum('fine'), awards=k=>Object.values(S.results[k]?.awards||{}).reduce((a,b)=>a+b,0);
function owes(u,end){let v=0;for(const p of insts(u))if(p.due<=end&&!S.ledger[p.id])v+=p.v;for(const m of months())if(mEnd(m)<=end&&!S.ledger[`${u}-f${m}`])v+=fineOf(u,m);return v}
function ranking(ms){const end=mEnd(ms[ms.length-1]),lim=today()<end?today():end;
 const r=ids().map(u=>{const st=ms.map(m=>stat(u,m));return{u,hit:st.filter(x=>x.s==='done').length,n:st.reduce((a,x)=>a+x.n,0),debt:owes(u,lim)}});
 return r.sort((a,b)=>b.hit-a.hit||b.n-a.n||nm(a.u).localeCompare(nm(b.u),'pt-BR')).map(x=>({...x,pos:1+r.filter(y=>y.hit>x.hit||(y.hit===x.hit&&y.n>x.n)).length}))}
function share(rank,pot){const w=S.cfg.split.split('/').map(Number),e=rank.filter(x=>!x.debt),raw={};let i=0;
 while(i<e.length&&i<w.length){const g=e.filter(x=>x.hit===e[i].hit&&x.n===e[i].n);let s=0;for(let k=i;k<i+g.length;k++)s+=w[k]||0;g.forEach(x=>raw[x.u]=s/g.length);i+=g.length}
 const T=Object.values(raw).reduce((a,b)=>a+b,0),out={};let used=0;for(const u in raw)used+=out[u]=Math.floor(pot*raw[u]/T);const f=Object.keys(out)[0];if(f)out[f]+=pot-used;return out}
const base=k=>k==='mid'?Math.round(inn()*S.cfg.midPct/100):inn()-awards('mid');
const signed=u=>S.signatures[u]?.version===S.cfg?.version;

/* ---- desenho ---- */
const COL=['#ffc21f','#e09a00','#fff0c2','#b87800'];
function barbell(n,goal,dark){const side=Math.ceil(goal/2),w=Math.min(34,250/side),H=dark?230:90,cy=H/2;let s=`<rect x="0" y="${cy-H*.025}" width="720" height="${H*.05}" rx="3" fill="#8b867b"/><rect x="284" y="${cy-H*.09}" width="10" height="${H*.18}" fill="#d8d4ca"/><rect x="426" y="${cy-H*.09}" width="10" height="${H*.18}" fill="#d8d4ca"/>`;
 for(let i=0;i<goal;i++){const k=i>>1,h=H*(.96-.5*k/side),x=i%2?438+k*w:282-(k+1)*w,on=i<n;s+=`<rect x="${x+1.5}" y="${cy-h/2}" width="${w-3}" height="${h}" rx="${Math.min(6,w/4)}" fill="${on?COL[k%4]:'none'}" stroke="${on?COL[k%4]:'#77736a'}" stroke-width="1.5" ${on?'':'stroke-dasharray="5 5"'}/>`}
 return `<svg viewBox="0 0 720 ${H}" role="img" aria-label="${n} de ${goal} treinos na barra">${s}</svg>`}
const musculos=w=>{const m=[...new Set(shots(w).filter(x=>x.k==='m').map(musculoDa).filter(Boolean))];return m.length?`<p class="tags">${m.map(k=>`<span>${MUSCULOS[k]}</span>`).join('')}</p>`:''};
const fotosHoje=()=>new Set(shots(S.work[me]?.[today()]).filter(x=>x.k==='m').map(x=>String(x.name).trim().toLowerCase()));
// Recomenda a ficha cujos exercícios a pessoa não faz há mais tempo.
function recomendada(){const ult={};for(const d in S.work[me]||{})for(const x of shots(S.work[me][d]))if(x.k==='m'){const k=String(x.name).trim().toLowerCase();if(!(ult[k]>d))ult[k]=d}
 const v=FICHAS.map(f=>f.ex.map(n=>ult[n.toLowerCase()]||'').sort().pop());return FICHAS[v.indexOf([...v].sort()[0])].l}
const fichas=()=>{const r=S.members[me]?recomendada():'',h=fotosHoje();return `<div class="fichas">${FICHAS.map(f=>{const n=f.ex.filter(x=>h.has(x.toLowerCase())).length;return btn('ficha',`<span class="letra">${f.l}</span><span class="tx">${f.l===r?'<span class="selo">Recomendado</span>':''}<b>${f.t}</b><span class="mut">${f.ex.length} exercícios${n?`, ${n} ${n===1?'feito':'feitos'} hoje`:''}</span></span><span class="seta"></span>`,f.l,'ficha'+(f.l===r?' rec':''))}).join('')}${btn('ficha','<span class="letra">+</span><span class="tx"><b>Escolher por músculo</b><span class="mut">Monte seu treino pelo mapa do corpo</span></span><span class="seta"></span>','','ficha')}</div>`};
const btn=(a,t,d='',c='',x='')=>`<button type="button" data-a="${a}" data-d="${esc(d)}" class="${c}" ${x}>${t}</button>`;
const photo=(s,i,u,d)=>`<button type="button" data-a="ver" data-d="${esc(u+'|'+d+'|'+i)}"><img loading="lazy" src="${esc(assets.url(s.id))}" alt="${esc(s.k==='selfie'?'Selfie do dia':s.name)}">${esc(s.k==='selfie'?'Selfie do dia':s.name)}, ${hm(s.at)}${s.src==='file'?' <span class="bad">(arquivo)</span>':''}</button>`;

/* ---- telas ---- */
const V={
painel(){const c=S.cfg,t=today(),ms=months(),cur=t.slice(0,7),i=ms.indexOf(cur),half=S.results.mid?ms:ms.slice(0,6),joined=S.members[me];
 const before=t<ms[0]+'-01',after=i<0&&!before,n=joined&&i>=0?count(me,cur):0,left=i>=0?Math.round((dt(mEnd(cur))-dt(t))/864e5)+1:0,miss=Math.max(0,c.goal-n);
 const w=S.work[me]?.[t],ck=check(w);
 let h=`<section class="hero"><div class="row sp"><h1>${esc(c.title)}</h1>${joined&&!after?btn('treinar',shots(w).length?'Continuar treino de hoje':'Registrar treino','','m'):''}</div>${barbell(n,c.goal,true)}<div class="row sp"><p class="big num">${n} de ${c.goal}</p><p class="p">${before?`Começa em ${br(ms[0]+'-01')}. Faltam ${Math.round((dt(ms[0]+'-01')-dt(t))/864e5)} dias. Fotos tiradas antes servem de teste e não contam.`:after?'O ano da aposta terminou. Veja a apuração final em Prêmios.':!joined?'Assine o contrato para sua barra começar a contar.':miss?`Faltam ${miss} treinos em ${mName(cur,'long')}, com ${left} dias pela frente. ${miss>left?'Não dá mais para bater a meta deste mês.':'Cada treino válido põe uma anilha na barra.'}`:`Meta de ${mName(cur,'long')} batida.`}</p></div>${!joined||!signed(me)?`<div class="row">${btn('assinar',joined?'As regras mudaram: assinar de novo':'Entrar e assinar','','m')}</div>`:''}</section>`;
 if(joined&&shots(w).length&&!ck.full)h+=`<section class="soft"><h2>O treino de hoje ainda não vale</h2><p>${need(ck)}</p></section>`;
 const r=ranking(half);
 h+=`<section><div class="row sp"><h2>${S.results.mid?'Ranking do ano':'Ranking até a apuração de 6 meses'}</h2><p class="mut">Metas batidas primeiro, depois total de treinos</p></div>`+(r.length?`<ol class="li rank">${r.map(x=>`<li><span class="pos num">${x.pos}º</span><div><h3>${esc(nm(x.u))}</h3><p class="mut">${x.hit} ${x.hit===1?'meta':'metas'}, ${x.n} treinos${x.debt?` <span class="bad">deve ${money(x.debt)}</span>`:''}</p></div><div class="bar">${barbell(i>=0?count(x.u,cur):0,c.goal)}</div></li>`).join('')}</ol>`:`<p>Ninguém assinou ainda. O primeiro nome desta lista pode ser o seu.</p>`)+`</section>`;
 if(r.length)h+=`<section><h2>Mês a mês</h2><div class="scroll"><table class="cal"><thead><tr><th class="name">Pessoa</th>${ms.map(m=>`<th>${mName(m)}</th>`).join('')}</tr></thead><tbody>${ids().map(u=>`<tr><td class="name">${esc(nm(u))}</td>${ms.map(m=>{const x=stat(u,m);return `<td><span class="c num ${x.s}" title="${{done:'Meta batida',miss:'Meta perdida',now:'Mês em andamento',par:'Mês abonado',fut:'Mês futuro'}[x.s]}">${x.s==='fut'?'–':x.s==='par'?'abono':x.n}</span></td>`}).join('')}</tr>`).join('')}</tbody></table></div><p class="mut sm">Verde: meta batida. Amarelo: mês em andamento. Vermelho: meta perdida, com multa. Meta: ${c.goal} treinos por mês.</p></section>`;
 return h},
treinos(){const all=[];for(const u of ids())for(const d in S.work[u]||{})if(shots(S.work[u][d]).length)all.push({u,d,w:S.work[u][d]});
 all.sort((a,b)=>b.d.localeCompare(a.d)||a.u.localeCompare(b.u));
 const pend=all.filter(x=>x.u!==me&&check(x.w).full&&!S.reviews[me]?.v?.[x.u+'_'+x.d]).length,l=all.filter(x=>!filt||x.u===filt);
 return `<section><div class="row sp"><h1>Treinos</h1>${S.members[me]?btn('treinar','Registrar treino','','m'):''}</div><p class="mut">Fichas prontas por grupo muscular. Escolha uma para ver os exercícios e tirar as fotos.</p>${fichas()}</section><section><h2>Feitos pelo grupo</h2><p class="mut">${S.members[me]&&pend?`Você tem ${pend} ${pend===1?'treino':'treinos'} para conferir.`:'Nada pendente para você conferir.'} Um treino cai quando mais da metade dos outros participantes contesta.</p><div class="row">${btn('filtro','Todos','','',`aria-pressed="${!filt}"`)}${ids().map(u=>btn('filtro',esc(nm(u)),u,'',`aria-pressed="${filt===u}"`)).join('')}</div></section><section>${l.length?`<ul class="li">${l.slice(0,shown).map(({u,d,w})=>{const k=check(w),v=votesOn(u,d),my=S.reviews[me]?.v?.[u+'_'+d];
 return `<li><div class="row sp"><div><h3>${esc(nm(u))}, ${br(d)}</h3><p class="mut">${k.m} ${k.m===1?'aparelho':'aparelhos'} em ${k.gap} min. Gesto do dia: ${gesture(d)}</p>${musculos(w)}</div><p class="${!k.full?'mut':v.refused?'bad':'ok'}">${!k.full?(d===today()?'Em andamento':'Incompleto, não conta'):v.refused?'Recusado pelo grupo':'Válido'}${v.y||v.n?`, ${v.y} ok e ${v.n} contra`:''}</p></div><div class="ph" style="margin:12px 0">${shots(w).map((s,i)=>photo(s,i,u,d)).join('')}</div>${u!==me&&S.members[me]&&k.full?`<div class="row">${btn('voto','Aprovar',`${u}|${d}|1`,'',`aria-pressed="${my===1}"`)}${btn('voto','Contestar',`${u}|${d}|-1`,my===-1?'':'x',`aria-pressed="${my===-1}"`)}</div>`:''}</li>`}).join('')}</ul>${l.length>shown?btn('mais','Mostrar mais treinos'):''}`:'<h2>Nenhum treino registrado</h2><p>As fotos aparecem aqui assim que alguém fizer o primeiro registro.</p>'}</section>`},
caixa(){const paid=sum('award'),us=ids();
 return `<section class="hero"><h1>Caixa do grupo</h1><p class="big num">${money(inn()-paid)}</p><p class="p">${money(sum('stake'))} de entradas e ${money(sum('fine'))} de multas confirmadas${paid?`, menos ${money(paid)} de prêmios pagos`:''}. Entradas previstas: ${money(S.cfg.stake*us.length)}.</p></section><section><h2>Quem pagou o quê</h2>${owner?'<p class="mut">Você guarda o caixa: confirme cada valor só depois de ver o Pix na conta.</p>':'<p class="mut">Avise quando pagar. O organizador confirma depois de ver o Pix.</p>'}${us.length?us.map(u=>{const rows=insts(u).map(p=>({id:p.id,k:'stake',v:p.v,t:`Entrada ${p.i+1} de ${insts(u).length}`,due:p.due}));
  for(const m of months()){const id=`${u}-f${m}`,f=S.ledger[id]?S.ledger[id].v:fineOf(u,m);if(f)rows.push({id,k:'fine',v:f,t:`Multa de ${mName(m,'long')}`,due:addM(m,1)+'-10',m})}
  return `<div style="margin-top:26px"><div class="row sp"><h3>${esc(nm(u))}</h3><p class="${owes(u,today())?'bad':'ok'}">${owes(u,today())?'Em aberto: '+money(owes(u,today())):'Em dia'}</p></div><ul class="li">${rows.map(r=>{const l=S.ledger[r.id],cl=S.members[u].claims?.[r.id];return `<li class="row sp"><div>${r.t}, <b class="num">${money(r.v)}</b><p class="mut sm">Vence em ${br(r.due)}</p></div><div class="row">${l?`<span class="ok">Confirmado</span>${owner?btn('estorno','Desfazer',r.id):''}`:`<span class="${r.due<today()?'bad':'mut'}">${cl?'Pagamento avisado':r.due<today()?'Atrasado':'Aberto'}</span>${owner?btn('pagar','Confirmar',[r.id,r.k,r.v,u].join('|'),'m'):u===me&&!cl?btn('avisar','Já paguei',r.id):''}${owner&&r.m?btn('abonar','Abonar mês',u+'|'+r.m):''}`}</div></li>`}).join('')}</ul></div>`}).join(''):'<p>As parcelas aparecem quando cada pessoa assinar o contrato.</p>'}${owner&&us.length?`<div class="row">${btn('abono','Abonar mês por doença ou lesão')}</div>`:''}${Object.entries(S.ledger).filter(([,l])=>l.kind==='waive').map(([id,l])=>`<p class="sm">${esc(nm(l.u))}: ${esc(mName(l.m,'long'))} abonado. Motivo: ${esc(l.why)} ${owner?btn('estorno','Remover abono',id):''}</p>`).join('')}</section>`},
premios(){const ms=months(),tally={};for(const u of ids())for(const k in S.votes[u]?.ids||{})if(S.votes[u].ids[k]===true)tally[k]=(tally[k]||0)+1;const mine=S.votes[me]?.ids||{},own=ids().flatMap(u=>(S.votes[u]?.own||[]).map((t,i)=>({id:`own-${u}-${i}`,t,d:'Sugestão de '+nm(u)})));
 const idea=x=>`<li class="row sp"><div style="flex:1 1 210px"><h3>${esc(x.t)}</h3><p class="mut">${esc(x.d)}</p></div>${btn('curtir',`${mine[x.id]?'Votado':'Votar'}, ${tally[x.id]||0}`,x.id,'',`aria-pressed="${!!mine[x.id]}" ${S.members[me]?'':'disabled'}`)}</li>`;
 const ap=(k,t,mm)=>{const end=mEnd(mm[mm.length-1]),res=S.results[k],r=res?res.rank:ranking(mm),pot=res?awards(k):base(k),a=res?res.awards:share(r,pot),can=today()>end&&Object.keys(a).length&&pot>0&&(k==='mid'||S.results.mid);
  return `<div><h2>${t}</h2><p class="mut">${res?`Fechada em ${br(res.on)}`:`Prévia. Fecha depois de ${br(end)}`}</p><p class="big num" style="font-size:44px;margin:12px 0">${money(pot)}</p><ol class="li">${r.map(x=>`<li class="row sp"><span>${x.pos}º ${esc(res?x.name:nm(x.u))}${x.debt?'<br><span class="bad sm">Com débito, fora do prêmio</span>':''}</span><span class="row"><b class="num">${money(a[x.u]||0)}</b>${res&&a[x.u]?(S.ledger[`${x.u}-a${k}`]?`<span class="ok">Pago</span>${owner?btn('estorno','Desfazer',`${x.u}-a${k}`):''}`:owner?btn('pagar','Marcar pago',[`${x.u}-a${k}`,'award',a[x.u],x.u].join('|')):''):''}</span></li>`).join('')}</ol>${owner?(res?((k==='mid'&&S.results.fim)||Object.keys(S.ledger).some(i=>i.endsWith('-a'+k))?'':btn('reabrir','Reabrir apuração',k,'x')):btn('fechar','Fechar apuração',k,'m',can?'':'disabled')):''}</div>`};
 const missed=ids().flatMap(u=>ms.filter(m=>stat(u,m).s==='miss').map(m=>({u,m,id:`${u}-${m}`,dr:S.draws[`${u}-${m}`]})));
 return `<section class="soft"><h1>Prêmios e prendas</h1><div class="g" style="gap:36px">${ap('mid','Apuração de 6 meses',ms.slice(0,6))}${ap('fim','Apuração final',ms)}</div><p class="mut">Semestre: ${S.cfg.midPct}% do caixa. Final: todo o restante. Pódio dividido em ${S.cfg.split}%. Empates dividem o valor das posições.</p></section>
 <section><h2>Prendas de quem perdeu a meta</h2>${missed.length?`<ul class="li">${missed.map(x=>`<li class="row sp"><div><h3>${esc(nm(x.u))}, ${mName(x.m,'long')}</h3><p>${x.dr?esc(x.dr.t)+(x.dr.done?' <span class="ok">Cumprida</span>':''):'Prenda ainda não sorteada'}</p></div>${owner?(x.dr?(x.dr.done?'':btn('cumpriu','Marcar cumprida',x.id)):btn('sortear','Sortear prenda',x.id,'m')):''}</li>`).join('')}</ul>`:'<p>Ninguém deve prenda. O sorteio aparece aqui quando um mês fechar abaixo da meta.</p>'}</section>
 <section class="soft"><div class="row sp"><h2>Prendas para votar</h2>${S.members[me]?btn('sugerir','Sugerir prenda'):''}</div><p>O sorteio usa só as prendas com voto. Sem votos, usa todas. Vale para todas: qualquer pessoa pode trocar por outra uma vez.</p><ul class="li g" style="gap:0 36px">${PRENDAS.concat(own).map(idea).join('')}</ul></section>
 <section><h2>Ideias para o prêmio de 6 meses</h2><ul class="li g" style="gap:0 36px">${PREMIOS.filter(x=>x.f==='mid').map(idea).join('')}</ul></section><section><h2>Ideias para o prêmio final</h2><ul class="li g" style="gap:0 36px">${PREMIOS.filter(x=>x.f==='fim').map(idea).join('')}</ul></section>`},
contrato(){return `<section class="hero"><h1>Contrato entre amigos</h1><p class="p">Versão ${S.cfg.version}. Quando o organizador muda uma regra, todos precisam assinar de novo.</p><div class="row">${!S.members[me]||!signed(me)?btn('assinar','Assinar contrato','','m'):'<p><b>Você já assinou esta versão.</b></p>'}${btn('copiar','Copiar texto')}${owner?btn('config','Editar regras'):''}</div></section><section><h2>O que foi combinado</h2><ol class="terms">${terms(S.cfg).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></section><section class="soft"><h2>Assinaturas</h2>${ids().length?`<ul class="li">${ids().map(u=>{const s=S.signatures[u];return `<li class="row sp"><div><h3>${esc(nm(u))}</h3><p class="mut">${s?`Assinou a versão ${esc(s.version)} em ${br(s.on)}, entrada em ${insts(u).length}x`:'Sem assinatura'}</p></div><div class="row"><span class="${signed(u)?'ok':'bad'}">${signed(u)?'Em vigor':'Precisa assinar de novo'}</span>${owner&&u!==me?btn('remover','Remover',u,'x'):''}</div></li>`}).join('')}</ul>`:'<p>Nenhuma assinatura ainda.</p>'}</section>`}
};
function terms(c){const e=addM(c.start,11),f=c.stake*c.fine/100;return[
`Período: de ${br(c.start+'-01')} a ${br(mEnd(e))}, com apuração intermediária em ${br(mEnd(addM(c.start,5)))} e final em ${br(mEnd(e))}.`,
`Meta: cada participante faz pelo menos ${c.goal} treinos válidos por mês. Conta no máximo um treino por dia.`,
`Prova: cada treino exige uma selfie na academia com o gesto do dia e fotos de pelo menos ${c.photos} aparelhos diferentes usados${c.minutes?`, com no mínimo ${c.minutes} minutos entre a primeira e a última foto`:''}. ${c.live?'As fotos são tiradas na hora, pela câmera do app.':'Fotos enviadas por arquivo são aceitas e ficam marcadas.'}`,
`Conferência: os participantes conferem as fotos. O treino é anulado quando mais da metade dos outros participantes contesta.`,
`Entrada: cada um contribui com ${money(c.stake)}, à vista ou em até ${c.maxInst} parcelas mensais, com vencimento no dia 10 a partir de ${mName(c.start,'long')}.`,
`Multa: quem não bater a meta do mês paga ${c.mode==='prop'?`até ${c.fine}% da entrada (${money(f)}), em proporção aos treinos que faltaram`:`${c.fine}% da entrada (${money(f)})`}, até o dia 10 do mês seguinte. Toda multa vai para o caixa comum.`,
`Prêmio de 6 meses: ${c.midPct}% do caixa confirmado no dia da apuração. Prêmio final: todo o restante.`,
`Classificação: mais metas mensais batidas e, em seguida, mais treinos válidos. O pódio divide o prêmio em ${c.split}%. Empates dividem o valor das posições.`,
`Só recebe prêmio quem estiver com entrada e multas em dia. A parte de quem estiver em débito é redistribuída no pódio.`,
`Doença, lesão ou gravidez: o mês pode ser abonado, sem multa e sem contar como meta batida. Ninguém deve treinar doente ou lesionado por causa da aposta.`,
`Desistência: a entrada já paga fica no caixa, e as parcelas em aberto continuam devidas, salvo acordo do grupo.`,
`Prendas são leves, sem risco, humilhação ou consumo forçado, e podem ser trocadas uma vez.`,
`Fotos ficam só entre os participantes. Evitem mostrar outras pessoas da academia.`,
`O organizador guarda o caixa, confirma os pagamentos e presta contas neste app. Este é um acordo de confiança entre amigos.`]}
function need(k){const c=S.cfg,a=[];if(!k.self)a.push(`a selfie com o gesto do dia (${gesture(today())})`);if(k.m<c.photos)a.push(`${c.photos-k.m} ${c.photos-k.m===1?'aparelho diferente':'aparelhos diferentes'}`);if(k.gap<c.minutes)a.push(`completar ${c.minutes} minutos entre a primeira e a última foto (até agora, ${k.gap})`);return a.length?'Falta: '+a.join('; ')+'.':'Treino completo e válido.'}
function render(){const app=$('app'),h=location.hash.slice(1),tab=V[h]?h:'painel';
 $('nav').innerHTML=S.cfg?TABS.map(([k,t])=>`<a href="#${k}" ${k===tab?'aria-current="page"':''}>${t}</a>`).join(''):'';
 if(!S.cfg){app.innerHTML=`<section class="hero"><h1>Aposta de treinos 2027</h1>${barbell(0,12,true)}<p class="p">${fail?esc(fail):!ready?(slow?'Não consegui falar com o banco de dados ainda. Continuo tentando.':'Carregando o placar do grupo…'):owner?'Defina meta, multa e prêmios. Depois, assine e chame o grupo pelo botão Convidar.':'O organizador ainda não abriu a aposta. Volte quando as regras estiverem prontas.'}</p>${ready&&owner&&!fail?btn('config','Criar a aposta','','m'):''}</section>`;return}
 const f=document.activeElement?.dataset?.a?[document.activeElement.dataset.a,document.activeElement.dataset.d]:null;
 app.innerHTML=(fail||slow?`<section class="note">${esc(fail||'Sem resposta do banco de dados. O que aparece aqui pode estar desatualizado.')}</section>`:'')+V[tab]();
 if(f)[...app.querySelectorAll('[data-a]')].find(b=>b.dataset.a===f[0]&&b.dataset.d===f[1])?.focus({preventScroll:true})}
let q;const later=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(()=>{render();if($('shots'))thumbs()})};

/* ---- janelas ---- */
const stopCam=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
function open_(html){stopCam();$('dbody').innerHTML=html;for(const e of $('dbody').querySelectorAll('input[id],select[id]'))if(e.id in draft)e.type==='checkbox'?e.checked=draft[e.id]:e.value=draft[e.id];if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
const close_=()=>$('dlg').close();
const foot=t=>`<div class="row"><button class="m">${t}</button>${btn('fechard','Cancelar')}</div>`;
let onYes;const ask=(t,l,fn)=>{onYes=fn;open_(`<h2>Confirmar</h2><p>${esc(t)}</p><div class="row">${btn('sim',l,'','m')}${btn('fechard','Cancelar')}</div>`)};
const fld=(id,l,v,a='type="number" min="1"',s='')=>`<label for="${id}">${l}${s?`<small>${s}</small>`:''}<input id="${id}" ${a} value="${esc(v)}" required></label>`;
const sel=(id,l,o,v)=>`<label for="${id}">${l}<select id="${id}">${o.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
function config(){const c=S.cfg||DEF;open_(`<form data-f="config"><h2>Regras da aposta</h2>${S.cfg?'<p class="note">Salvar cria uma nova versão, e todos precisam assinar de novo. Os meses já fechados são recalculados com as novas regras. Entrada, parcelas e mês de início ficam travados depois do primeiro pagamento confirmado.</p>':''}<div class="g">${fld('c-title','Nome da aposta',c.title,'maxlength="50"')}${fld('c-start','Mês de início',c.start,'type="month"')}${fld('c-stake','Entrada por pessoa (R$)',c.stake/100,'type="number" min="1" step="0.01"')}${sel('c-inst','Parcelas permitidas',[1,2,3,4,5,6].map(n=>[n,'até '+n+'x']),c.maxInst)}${fld('c-goal','Treinos por mês',c.goal,'type="number" min="1" max="28"')}${fld('c-photos','Aparelhos fotografados por treino',c.photos,'type="number" min="1" max="10"')}${fld('c-min','Minutos entre a primeira e a última foto',c.minutes,'type="number" min="0" max="180"')}${fld('c-fine','Multa por mês sem meta (% da entrada)',c.fine,'type="number" min="0" max="100" step="0.5"')}${sel('c-mode','Como a multa é cobrada',[['fixo','Valor cheio se não bater'],['prop','Proporcional ao que faltou']],c.mode)}${fld('c-mid','Parte do caixa no prêmio de 6 meses (%)',c.midPct,'type="number" min="0" max="90"')}${sel('c-split','Divisão do pódio',[['100','Só o 1º lugar'],['70/30','70/30'],['60/30/10','60/30/10']],c.split)}</div><label class="ck" for="c-live"><input type="checkbox" id="c-live" ${c.live?'checked':''}><span>Aceitar só foto da câmera ao vivo<small>Desligado, aceita arquivo do celular e marca a foto.</small></span></label>${foot('Salvar regras')}</form>`)}
function assinar(){const m=S.members[me];open_(`<form data-f="assinar"><h2>Assinar contrato</h2><details><summary>Ler as ${terms(S.cfg).length} cláusulas</summary><ol class="terms">${terms(S.cfg).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></details>${fld('s-name','Seu nome',m?.name||'','maxlength="40" autocomplete="name"','Vale como assinatura e aparece no placar.')}${sel('s-inst','Como vai pagar '+money(S.cfg.stake),Array.from({length:S.cfg.maxInst},(_,i)=>[i+1,i?`${i+1} parcelas de cerca de ${money(S.cfg.stake/(i+1))}`:'À vista']),m?.inst||1)}<label class="ck" for="s-ok"><input type="checkbox" id="s-ok" required><span>Li e aceito as regras, a entrada e as multas</span></label>${foot('Assinar')}</form>`)}
function treinar(){open_(`<h2>Treino de hoje</h2><p id="need" role="status"></p>${sel('t-kind','O que você vai fotografar',[['selfie','Selfie na academia'],['m','Exercício que fiz']],check(S.work[me]?.[today()]).self?'m':'selfie')}<div id="t-wrap"><h3>Qual é o treino?</h3><div class="chips" id="t-fic"></div><div id="t-mus"></div><h3 id="t-tit"></h3><div class="exs" id="t-ex"></div><label for="t-name">Exercício da foto<small>Não achou na lista? Escreva o nome.</small><input id="t-name" maxlength="40" autocomplete="off"></label></div><p id="gest"></p><video id="vid" playsinline muted hidden></video><div class="row" id="cam"></div><p id="camerr" class="bad"></p><div class="ph" id="shots"></div>${btn('fechard','Fechar')}<p class="mut sm">Cada foto é salva na hora. Pode fechar e voltar no próximo aparelho.</p>`);kind();cambtn();thumbs()}
function escolha(){if(!$('t-mus'))return;const feitos=fotosHoje(),nome=$('t-name').value.trim().toLowerCase(),ativo=document.activeElement,foco=ativo?.closest?.('#t-wrap')&&ativo.dataset.a&&[ativo.dataset.a,ativo.dataset.d],f=FICHAS.find(x=>x.l===fic);
 $('t-fic').innerHTML=FICHAS.map(x=>btn('usar',`Ficha ${x.l}`,x.l,'',`aria-pressed="${x===f}"`)).join('')+btn('usar','Por músculo','','',`aria-pressed="${!f}"`);
 $('t-mus').hidden=!!f;$('t-mus').innerHTML=f?'':corpo(musc)+`<div class="chips">${Object.entries(MUSCULOS).map(([k,t])=>btn('musculo',t,k,'',`aria-pressed="${k===musc}"`)).join('')}</div>`;
 $('t-tit').textContent=f?f.t:'Exercícios: '+MUSCULOS[musc];
 const lista=f?f.ex.map(acharExercicio):EXERCICIOS.filter(x=>x.mu===musc).concat(EXERCICIOS.filter(x=>x.extra.includes(musc)));
 $('t-ex').innerHTML=lista.map(x=>btn('exercicio',`<span class="q">${figura({pose:x.pose,mu:f?x.mu:musc})}</span><b>${x.nome}</b>${feitos.has(x.nome.toLowerCase())?'<span class="ok sm">Já fotografado</span>':f?`<span class="mut sm">${MUSCULOS[x.mu]}</span>`:x.mu!==musc?`<span class="mut sm">Principal: ${MUSCULOS[x.mu]}</span>`:''}`,x.nome,'ex',`aria-pressed="${x.nome.toLowerCase()===nome}"`)).join('');
 if(foco)[...$('t-wrap').querySelectorAll('button')].find(b=>b.dataset.a===foco[0]&&b.dataset.d===foco[1])?.focus({preventScroll:true})}
function kind(){const s=$('t-kind').value==='selfie';$('t-wrap').hidden=s;$('gest').textContent=s?`Gesto de hoje: ${gesture(today())}. Mostre o ambiente da academia ao fundo.`:'Enquadre o aparelho inteiro, de preferência com a carga visível.'}
function cambtn(){if(!$('cam'))return;$('cam').innerHTML=(stream?btn('foto','Tirar foto','','m')+btn('virar','Virar câmera'):btn('ligar','Abrir câmera','','m'))+(S.cfg.live?'':`<label class="b" for="t-file" style="margin:0">Enviar arquivo<input id="t-file" type="file" accept="image/*" capture="environment" style="margin:6px 0 0"></label>`)}
function thumbs(){escolha();const w=S.work[me]?.[today()];$('need').textContent=need(check(w));$('shots').innerHTML=shots(w).map((s,i)=>`<div>${photo(s,i,me,today())}${btn('apagar','Apagar',i,'x','style="border:1px solid;padding:6px 10px;margin-top:4px;min-height:44px"')}</div>`).join('')}
async function ligar(){try{stopCam();$('camerr').textContent='';const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:1280}}});if(!$('vid'))return s.getTracks().forEach(t=>t.stop());stream=s;$('vid').srcObject=s;$('vid').hidden=false;await $('vid').play()}catch(e){if($('camerr'))$('camerr').textContent=e.name==='NotFoundError'?'Nenhuma câmera encontrada neste aparelho.':'A câmera não está liberada aqui. Se você acabou de permitir, abra de novo. Se continuar, libere a câmera para este site nas configurações do navegador.'}cambtn()}
async function guardar(srcEl,W,H,src){const k=$('t-kind').value,name=$('t-name').value.trim();if(k==='m'&&!name)return toast('Escolha o exercício antes da foto.');if(!W)return toast('A câmera ainda está abrindo. Tente de novo.');
 const at=Date.now(),d=today(),r=Math.min(1,1080/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*r);c.height=Math.round(H*r);const g=c.getContext('2d');g.drawImage(srcEl,0,0,c.width,c.height);
 const fs=Math.max(15,Math.round(c.width/30));g.fillStyle='#000a';g.fillRect(0,c.height-fs*3.3,c.width,fs*3.3);g.fillStyle='#fff';g.font=`600 ${fs}px sans-serif`;g.fillText(`${nm(me)}, ${k==='selfie'?'selfie: '+gesture(d):name}`,fs*.6,c.height-fs*1.95,c.width-fs*1.2);g.fillText(`${br(d)} ${hm(at)}${src==='file'?' (arquivo)':''}`,fs*.6,c.height-fs*.65);
 const blob=await new Promise(z=>c.toBlob(z,'image/jpeg',.74));if(!assets)return toast('Não consegui enviar fotos agora.');
 toast('Salvando foto…');const a=await assets.upload(blob),ref=db.doc(`workouts/${me}/items/${d}`),old=await ref.get();await ref.set({shots:[...shots(old.data()),{id:a.id,k,name:k==='selfie'?'':name,...(k==='m'?{...((acharExercicio(name)?.mu||!fic)&&{mu:acharExercicio(name)?.mu||musc})}:{}),at,src}]});
 toast('Foto salva.');if($('t-kind')){$('t-kind').value='m';$('t-name').value='';kind();escolha()}}

/* ---- ações ---- */
const put=(p,d)=>db.doc(p).set(d);
const A={async convidar(){const l=await inviteLink();open_(`<h2>Convidar amigos</h2><p>Quem abrir este link pode criar uma conta e entrar no grupo. Mande só para quem participa.</p><label for="i-l">Link do convite<input id="i-l" readonly value="${esc(l)}"></label><div class="row">${btn('copiarlink','Copiar link',l,'m')}${btn('fechard','Fechar')}</div>`)},async copiarlink(l){try{await navigator.clipboard.writeText(l);toast('Link copiado.')}catch{$('i-l').select();toast('Selecione e copie o link.')}},sair:()=>signOut(),config,assinar,fechard:close_,sim:async()=>{await onYes?.();close_()},treinar(){S.members[me]&&signed(me)?treinar():assinar()},ligar,usar(l){fic=l;escolha()},ficha(l){fic=l;if(!S.members[me]||!signed(me))return assinar();treinar();$('t-kind').value='m';kind()},musculo(k){musc=k;escolha()},exercicio(n){$('t-name').value=n;escolha();$('gest').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},virar(){facing=facing==='user'?'environment':'user';return ligar()},
 foto:()=>guardar($('vid'),$('vid').videoWidth,$('vid').videoHeight,'cam'),
 async apagar(i){const ref=db.doc(`workouts/${me}/items/${today()}`),s=[...shots((await ref.get()).data())],[x]=s.splice(+i,1);if(!x)return;await ref.set({shots:s});try{await assets.delete(x.id)}catch{}},
 ver(k){const[u,d,i]=k.split('|'),s=shots(S.work[u]?.[d])[+i];if(s)open_(`<h2>${esc(nm(u))}, ${br(d)}</h2><img src="${esc(assets.url(s.id))}" alt="${esc(s.name||'Selfie do dia')}" style="max-width:100%;max-height:66dvh;display:block;border-radius:6px"><p>${esc(s.name||'Selfie. Gesto do dia: '+gesture(d))}, às ${hm(s.at)}</p>${btn('fechard','Fechar')}`)},
 async voto(k){const[u,d,v]=k.split('|'),r=db.doc('reviews/'+me),o=(await r.get()).data()?.v||{},key=u+'_'+d,n={...o};n[key]===+v?delete n[key]:n[key]=+v;await r.set({v:n})},
 filtro(u){filt=u;shown=12;render()},mais(){shown+=20;render()},
 pagar(k){const[id,kind,v,u]=k.split('|');return put('ledger/'+id,{kind,v:+v,u,on:today()})},
 estorno(id){ask('Desfazer este registro do caixa?','Desfazer',()=>db.doc('ledger/'+id).delete())},
 avisar:id=>db.doc('members/'+me).update({claims:{[id]:today()}}),
 abono(){abForm()},abonar(k){const[u,m]=k.split('|');abForm(u,m)},
 fechar(k){const mm=k==='mid'?months().slice(0,6):months(),r=ranking(mm).map(x=>({...x,name:nm(x.u)})),a=share(r,base(k));ask(`Fechar a apuração e registrar ${money(base(k))} em prêmios? O ranking fica congelado. Confira antes se todos os pagamentos recebidos foram confirmados.`,'Fechar apuração',()=>put('results/'+k,{on:today(),rank:r,awards:a}))},
 reabrir(k){ask('Reabrir a apuração? O resultado congelado será apagado e recalculado.','Reabrir',()=>db.doc('results/'+k).delete())},
 async curtir(id){const r=db.doc('votes/'+me),o=(await r.get()).data()||{},i={...o.ids};i[id]?delete i[id]:i[id]=true;await r.set({...o,ids:i})},
 sugerir(){open_(`<form data-f="sugerir"><h2>Sugerir prenda</h2>${fld('g-t','Qual é a prenda?','','maxlength="90"','Nada perigoso, humilhante ou caro.')}${foot('Enviar sugestão')}</form>`)},
 async sortear(id){const all=PRENDAS.concat(ids().flatMap(u=>(S.votes[u]?.own||[]).map((t,i)=>({id:`own-${u}-${i}`,t})))),lik=all.filter(x=>ids().some(u=>S.votes[u]?.ids?.[x.id])),p=lik.length?lik:all,x=p[Math.floor(Math.random()*p.length)];await put('draws/'+id,{t:x.t,on:today(),done:false});toast('Prenda sorteada: '+x.t)},
 cumpriu:id=>db.doc('draws/'+id).update({done:true}),
 remover(u){ask(`Remover ${nm(u)} da aposta? Os pagamentos já confirmados continuam no caixa.`,'Remover',()=>db.doc('members/'+u).delete())},
 async copiar(){try{await navigator.clipboard.writeText(S.cfg.title+'\n\n'+terms(S.cfg).map((t,i)=>`${i+1}. ${t}`).join('\n')+'\n\nAssinaturas:\n'+ids().filter(signed).map(u=>`${nm(u)}, ${br(S.signatures[u].on)}`).join('\n'));toast('Contrato copiado.')}catch{toast('Não consegui copiar. Selecione o texto na página.')}}};
function abForm(u,m){open_(`<form data-f="abono"><h2>Abonar um mês</h2>${sel('a-u','Pessoa',ids().map(x=>[esc(x),esc(nm(x))]),u||'')}${sel('a-m','Mês',months().map(x=>[x,mName(x,'long')]),m||today().slice(0,7))}${fld('a-w','Motivo','','maxlength="100"','Todos do grupo veem. Evite detalhes de saúde.')}${foot('Abonar mês')}</form>`)}
const val=i=>$(i).value.trim();
const F={
 async config(){const c={title:val('c-title'),start:val('c-start'),stake:Math.round(+val('c-stake')*100),maxInst:+val('c-inst'),goal:+val('c-goal'),photos:+val('c-photos'),minutes:+val('c-min'),fine:+val('c-fine'),mode:val('c-mode'),midPct:+val('c-mid'),split:val('c-split'),live:$('c-live').checked,version:(S.cfg?.version||0)+1};if(S.cfg&&sum('stake')>0)Object.assign(c,{stake:S.cfg.stake,maxInst:S.cfg.maxInst,start:S.cfg.start});if(!/^\d{4}-\d\d$/.test(c.start))throw{message:'Use o mês de início no formato AAAA-MM.'};await put('config/contract',c)},
 async assinar(){const name=val('s-name'),inst=Object.values(S.ledger).some(l=>l.u===me&&l.kind==='stake')?S.members[me].inst:+val('s-inst');if(!name)throw{message:'Escreva seu nome.'};const old=(await db.doc('members/'+me).get()).data()||{};await put('signatures/'+me,{version:S.cfg.version,name,inst,on:today(),text:terms(S.cfg).join('\n')});await put('members/'+me,{...old,name,inst});toast('Contrato assinado.')},
 async sugerir(){const r=db.doc('votes/'+me),o=(await r.get()).data()||{};await r.set({...o,own:[...(o.own||[]),val('g-t')]})},
 abono:()=>put(`ledger/${val('a-u')}-w${val('a-m')}`,{kind:'waive',u:val('a-u'),m:val('a-m'),why:val('a-w'),v:0,on:today()})};
async function run(fn){if(busy)return;busy=true;try{await fn();return true}catch(e){toast(e?.code==='42501'?'Você não tem permissão para salvar isso.':e?.message||'Não consegui salvar. Tente de novo.')}finally{busy=false}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)run(()=>A[b.dataset.a](b.dataset.d))});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;if(await run(()=>F[f.dataset.f]())){for(const x of f.elements)delete draft[x.id];close_()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id&&t.type!=='file'&&t.closest('form')){draft[t.id]=t.type==='checkbox'?t.checked:t.value;}});
document.addEventListener('change',e=>{if(e.target.id==='t-kind')kind();if(e.target.id==='t-name')escolha();if(e.target.id==='t-file'&&e.target.files[0]){const f=e.target.files[0],im=new Image();im.onload=()=>run(()=>guardar(im,im.naturalWidth,im.naturalHeight,'file')).finally(()=>URL.revokeObjectURL(im.src));im.onerror=()=>toast('Não consegui abrir essa imagem.');im.src=URL.createObjectURL(f);e.target.value=''}});
$('dlg').addEventListener('close',()=>{stopCam();$('dbody').innerHTML='';draft={}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});

/* ---- dados ---- */
let day=today();setInterval(()=>{if(today()!==day){day=today();later()}},60000);
const err=()=>{fail='A conexão com os dados caiu. Recarregue a página.';later()};
assets.onReady(later);
$('tools').innerHTML=(owner?btn('convidar','Convidar'):'')+btn('sair','Sair');
render();
db.doc('config/contract').onSnapshot(s=>{ready=true;S.cfg=s.exists?s.data():null;later()},err);
for(const k of['members','signatures','reviews','votes','ledger','results','draws'])db.collection(k).onSnapshot(s=>{S[k]=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));if(k==='members')for(const u in S.members)subs[u]??=db.collection(`workouts/${u}/items`).onSnapshot(w=>{S.work[u]=Object.fromEntries(w.docs.map(x=>[x.id,x.data()]));later()},err);later()},err);
}
