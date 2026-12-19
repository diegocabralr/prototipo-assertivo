/* Funil de métricas: sequência de telas (jornada do mapa, rota do Sitemap ou caminho aberto no mapa) com quantas vezes cada screen_view disparou nesta sessão.
   Aparece na aba Métricas e como numeração nas telas do Sitemap. Vive neste arquivo; usa só MET (src/telas/_painelx-metricas.js). */
(()=>{ // escopo próprio: funções daqui não vazam para o global
const D=MET.dados,LS=(typeof PROJETO!=='undefined'?PROJETO.id:'proto')+'-met-funil';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let sel='';try{sel=localStorage.getItem(LS)||'';}catch{}
const guarda=v=>{sel=v;try{localStorage.setItem(LS,v);}catch{}};
const rotulo=sn=>D[sn]?.nome||sn;

/* ---------- de onde vêm os funis ---------- */
// jornadas do mapa (campo journey): telas na ordem do mapa
function funisJornada(){
  const g=new Map();for(const t of Object.values(D)){if(!t.journey)continue;(g.get(t.journey)||g.set(t.journey,[]).get(t.journey)).push(t.sn);}
  return [...g].filter(([,L])=>L.length>=3).map(([j,L])=>({id:'j:'+j,grupo:'Jornadas do mapa',nome:j.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()),passos:L.map(sn=>({sn}))}));
}
// caminho mais curto pelas ligações do Figma (UF_DADOS), igual ao que o Sitemap usa nas rotas de/para
function caminho(a,b){
  const T=typeof UF_DADOS!=='undefined'?UF_DADOS.telas:null;if(!T||!T[a]||!T[b])return null;
  const ant=new Map([[a,null]]),fila=[a];
  while(fila.length){const n=fila.shift();if(n===b)break;for(const l of T[n].ligas||[]){const p=+l.para;if(!isNaN(p)&&T[p]&&!ant.has(p)){ant.set(p,n);fila.push(p);}}}
  if(!ant.has(b))return null;const r=[];for(let n=b;n!=null;n=ant.get(n))r.unshift(n);return r;
}
function numeros(r){
  if(r.cenario){let c=window.UF_CAMINHOS?.[r.cenario];try{c=JSON.parse(localStorage.getItem('uf-caminhos')||'{}')[r.cenario]||c;}catch{}return c||[];}
  return caminho(r.de,r.para)||[];
}
const nomeFigma=n=>(typeof UF_DADOS!=='undefined'&&UF_DADOS.telas[n]?.nome)||('tela '+n);
function passosDe(nums){const r=[];for(const n of nums){const sn=MET.snDoFigma(n);if(r.length&&r.at(-1).sn&&r.at(-1).sn===sn)continue;r.push({n,sn,nome:nomeFigma(n)});}return r;}
// rotas prontas e salvas do Sitemap (aparecem quando o Sitemap tem rotas)
function funisRota(){
  let L=[...(window.UF_ROTAS||[])];try{L=L.concat(JSON.parse(localStorage.getItem('uf-rotas')||'[]'));}catch{}
  return L.map(r=>({id:'r:'+r.id,grupo:'Rotas do Sitemap',nome:r.nome,passos:passosDe(numeros(r))})).filter(f=>f.passos.length>1);
}
// caminho que está aberto no mapa agora (menu Caminho do Sitemap)
function funilAberto(){
  const nums=[...document.querySelectorAll('#uf .uf-pl li button[data-n]')].map(b=>+b.dataset.n).filter(Boolean);
  return nums.length>1?[{id:'cam',grupo:'No mapa agora',nome:'Caminho aberto no mapa',passos:passosDe(nums)}]:[];
}
const funis=()=>[...funilAberto(),...funisRota(),...funisJornada()];
const atual=()=>{const L=funis();return L.find(f=>f.id===sel)||null;};

/* ---------- aba Métricas ---------- */
const cont=sn=>(sn&&MET.cont.get(sn))||0;
function linhas(f){
  const base=Math.max(1,cont(f.passos.find(p=>p.sn)?.sn));let ant=null;
  return f.passos.map((p,i)=>{
    const n=cont(p.sn),pc=Math.min(100,Math.round(100*n/base)),queda=!f.id.startsWith('j:')&&ant!=null&&ant>0&&n<ant?Math.round(100*(ant-n)/ant):0;ant=p.sn?n:ant;
    const ev=p.sn?MET.nEventos(p.sn):0,jor=p.sn?D[p.sn].jornada.map(j=>j.ev):[];
    return `<li class="mt-fp${n?' ok':''}${p.sn?'':' sem'}"><i>${i+1}</i><div><b>${esc(p.sn?rotulo(p.sn):p.nome||'tela')}</b><span class="mt-id">${esc(p.sn||'sem tela no mapa')}</span>
      <div class="mt-fb" role="img" aria-label="${pc}% chegaram"><u style="width:${pc}%"></u></div>
      <small>${p.sn?`${ev} ${ev===1?'evento':'eventos'} previstos${jor.length?' · '+esc([...new Set(jor)].slice(0,3).join(', ')):''}`:'fora do mapa'}</small></div>
      <em>${p.sn?n+'×':'—'}${queda?`<s>−${queda}%</s>`:''}</em></li>`;}).join('');
}
MET.secoes.push(ui=>{
  const L=funis(),f=atual();let h='';
  const grupos=[...new Set(L.map(x=>x.grupo))];
  h+=`<p class="mt-res">Escolha um funil. A contagem vem dos screen_view que disparam enquanto você navega no protótipo (zera em “Limpar”); no Sitemap as telas do funil ganham o número do passo.</p>`;
  h+=grupos.map(g=>`<div class="mt-fg"><b>${esc(g)}</b><div class="mt-fc">${L.filter(x=>x.grupo===g).map(x=>`<button data-pn-mt="x:fn:${esc(x.id)}" aria-pressed="${x.id===sel}">${esc(x.nome)} <small>${x.passos.length}</small></button>`).join('')}</div></div>`).join('');
  if(f){const ps=f.passos,mapeadas=ps.filter(p=>p.sn).length;
    h+=`<p class="mt-res"><b>${esc(f.nome)}</b> · ${ps.length} telas, ${mapeadas} no mapa de métricas · <button class="mt-lk" data-pn-mt="x:fn:">Tirar do mapa</button></p><ol class="mt-fl">${linhas(f)}</ol>`;}
  return ui.sec('mt-funil','Funis',h,{n:L.length});
});
MET.aoClicar=(k)=>{if(k.startsWith('fn:')){const id=k.slice(3);guarda(id===sel?'':id);MET.redesenha();marca(document.getElementById('uf'));}};

/* ---------- Sitemap: numera as telas do funil ---------- */
function marca(R){
  if(!R)return;const f=atual(),mapa=new Map();
  if(f)f.passos.forEach((p,i)=>{if(p.n!=null)mapa.set(p.n,i+1);});
  const porSn=new Map();if(f)f.passos.forEach((p,i)=>{if(p.sn&&!porSn.has(p.sn))porSn.set(p.sn,i+1);});
  R.classList.toggle('met-fn',!!f);
  for(const n of R.querySelectorAll('.uf-n')){
    const m=(n.getAttribute('aria-label')||'').match(/tela (\d+):/);const num=m&&+m[1],sn=num&&MET.snDoFigma(num);
    const passo=f?(mapa.get(num)||(sn&&porSn.get(sn))||0):0;let b=n.querySelector('.met-fnb');
    n.classList.toggle('met-fn-fora',!!f&&!passo);
    if(passo){const t=`${passo}${sn?' · '+cont(sn)+'×':''}`;if(!b){b=document.createElement('span');b.className='met-fnb';n.querySelector('.tt')?.before(b);}if(b.textContent!==t)b.textContent=t;}
    else if(b)b.remove();}
  seletor(R);
}
function seletor(R){
  const top=R.querySelector('#uf-top');if(!top)return;let s=document.getElementById('met-fn-s');
  const L=funis();
  if(!s){s=document.createElement('select');s.id='met-fn-s';s.setAttribute('aria-label','Funil de métricas no mapa');s.title='Numera no mapa as telas de um funil';
    s.onchange=()=>{guarda(s.value);MET.redesenha();marca(R);};(top.querySelector('#met-uf-b')?.parentElement||top).append(s);}
  const chave=L.map(x=>x.id).join('|')+'#'+sel;
  if(s.dataset.k!==chave){s.dataset.k=chave;s.innerHTML=`<option value="">Funil: nenhum</option>`+[...new Set(L.map(x=>x.grupo))].map(g=>`<optgroup label="${esc(g)}">${L.filter(x=>x.grupo===g).map(x=>`<option value="${esc(x.id)}"${x.id===sel?' selected':''}>${esc(x.nome)} (${x.passos.length})</option>`).join('')}</optgroup>`).join('');}
  s.value=L.some(x=>x.id===sel)?sel:'';
}
MET.aoMarcarMapa=marca;
setInterval(()=>{const R=document.getElementById('uf');if(R&&R.classList.contains('met-fn'))marca(R);},700);   // mantém as contagens do mapa em dia
})();
