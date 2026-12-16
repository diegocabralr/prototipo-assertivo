/* Lê no Figma as telas e as ligações do protótipo, e devolve o texto de figma/mapa.txt. SÓ LÊ: não cria, não muda e não apaga nada.
   Como usar: copie este arquivo inteiro para o campo "code" da ferramenta use_figma, trocando só a linha ALVO.
   ALVO: ids do link do Figma (node-id=12-345 vira '12:345').
     tela de início do fluxo -> lê essa tela e todas as que se alcançam a partir dela
     seção ou página         -> lê todas as telas que estão dentro
   Se vier "faltam telas", rode de novo com PULA igual ao número de telas que já vieram, e junte as linhas no mesmo arquivo. */
const ALVO=['0:0'],MAX=25,PULA=0;

figma.skipInvisibleInstanceChildren=true;
const limpo=s=>String(s||'').replace(/[|\n\r]+/g,' ').replace(/\s+/g,' ').trim().slice(0,48)||'sem nome',r=Math.round;
const nos=(await Promise.all(ALVO.map(i=>figma.getNodeByIdAsync(i)))).filter(Boolean);if(!nos.length)return 'Nenhum nó encontrado. Confira o node-id do link.';
const paginaDe=n=>{while(n&&n.type!=='PAGE')n=n.parent;return n;},pag=paginaDe(nos[0]);await figma.setCurrentPageAsync(pag);
const solta=n=>!n||n.type==='PAGE'||n.type==='SECTION',telaDe=n=>{while(n&&!solta(n)&&!solta(n.parent))n=n.parent;return solta(n)?null:n;};
const EH=['FRAME','INSTANCE','COMPONENT','GROUP'],dentro=n=>solta(n)?n.children.flatMap(c=>c.type==='SECTION'?dentro(c):EH.includes(c.type)?[c]:[]):[telaDe(n)];
const visivel=(n,fim)=>{for(;n&&n!==fim.parent;n=n.parent)if(n.visible===false)return false;return true;};

// o que fica preso enquanto a tela rola: os últimos filhos do quadro. "base" = preso no pé
const presos=T=>T.numberOfFixedChildren?T.children.slice(-T.numberOfFixedChildren):[],lado=(n,T)=>n.constraints?.vertical==='MAX'||n.y+n.height/2>T.height/2?'base':'topo';
const preso=(n,T)=>{let x=n;while(x&&x.parent!==T)x=x.parent;return x&&presos(T).includes(x)?' fixo '+lado(x,T):'';};

const GAT={ON_CLICK:'toque',ON_PRESS:'toque',MOUSE_DOWN:'toque',MOUSE_UP:'toque',ON_DRAG:'arrasta',ON_HOVER:'passa o mouse',MOUSE_ENTER:'passa o mouse',MOUSE_LEAVE:'tira o mouse',ON_KEY_DOWN:'tecla',ON_MEDIA_HIT:'vídeo',ON_MEDIA_END:'vídeo'},ACAO={NAVIGATE:'vai',OVERLAY:'folha',SWAP:'troca',SCROLL_TO:'rola',CHANGE_TO:'muda'};
const trans=t=>{if(!t)return 'sem animação';const e=t.easing||{},c=e.easingFunctionCubicBezier,m=e.easingFunctionSpring;return [t.type.toLowerCase()+(t.direction?' '+t.direction.toLowerCase():''),r((t.duration||0)*1000)+' ms',c?`curva ${[c.x1,c.y1,c.x2,c.y2].map(v=>+v.toFixed(2)).join(' ')}`:m?`mola ${[m.mass,m.stiffness,m.damping].map(v=>+v.toFixed(1)).join(' ')}`:(e.type||'').toLowerCase()].join(', ');};

// nome do elemento e, se for curto, o texto que aparece nele: "2nd Tab" sozinho não diz nada
const rotulo=n=>{const x=n.type==='TEXT'?null:'findOne' in n?n.findOne(x=>x.type==='TEXT'&&x.visible):null,s=x&&limpo(x.characters);return limpo(n.name)+(s&&s.length<=32&&s!==limpo(n.name)?` "${s}"`:'');};

// 1. Telas: a partir do alvo, seguindo as ligações. Alvo que é seção ou página não segue para fora dela
const num=new Map(),fila=[],L=[],segue=!nos.some(solta),inclui=n=>{if(n&&!num.has(n.id)){num.set(n.id,num.size+1);fila.push(n);}return n?num.get(n.id):0;};
nos.flatMap(dentro).forEach(inclui);const fora=new Map();
for(let i=0;i<fila.length&&i<PULA+MAX;i++){
  const T=fila[i],b=T.absoluteBoundingBox,achados=[T,...('findAll' in T?T.findAll(n=>'reactions' in n&&n.reactions.length>0):[])].filter(n=>n.reactions?.length&&visivel(n,T));
  for(const n of achados){const q=n.absoluteBoundingBox||b,cx=q&&b?[q.x-b.x,q.y-b.y,q.width,q.height].map(r).join(',')+(n===T?'':preso(n,T)):'';
    for(const R of n.reactions){const g=R.trigger||{},gat=g.type==='AFTER_TIMEOUT'?`espera ${r((g.timeout||0)*1000)} ms`:GAT[g.type]||(g.type||'sem gatilho').toLowerCase();
      for(const a of R.actions||(R.action?[R.action]:[])){
        if(!a)continue;let para='',acao='';
        if(a.type==='BACK')para='volta';else if(a.type==='CLOSE')para='fecha';else if(a.type==='URL')para='endereço';
        else if(a.type==='NODE'){acao=ACAO[a.navigation]||String(a.navigation).toLowerCase();const d=a.destinationId?await figma.getNodeByIdAsync(a.destinationId):null;
          if(!d)para='nada';else if(a.navigation==='CHANGE_TO')para=limpo(d.name);else if(a.navigation==='SCROLL_TO')para=limpo(d.name);
          else{const t=telaDe(d);if(segue||num.has(t?.id))para=inclui(t)||'nada';else{para='fora';fora.set(limpo(t?.name),1);}}}
        else{para='lógica';acao=String(a.type).toLowerCase();}
        L.push([num.get(T.id),para,n===T?'tela toda':rotulo(n),cx,gat,acao,a.type==='NODE'?trans(a.transition):'']);
      }}}
}

// 2. O que parece botão e não tem ligação: nem no elemento, nem em volta, nem dentro dele
const PAR=/\b(bot[aã]o|button|btn|cta|tab|chip|link|close|fechar|voltar|back|menu|switch|toggle|checkbox|radio|select|input|campo|fab)\b/i,soltos=new Map(),lidas=fila.slice(PULA,PULA+MAX);
for(const T of lidas){if(!('findAll' in T))continue;const b=T.absoluteBoundingBox;
  for(const n of T.findAll(n=>(n.type==='INSTANCE'||n.type==='FRAME')&&PAR.test(n.name)&&n.width>=16&&n.height>=16&&n.width<=T.width)){
    if(!visivel(n,T))continue;let p=n,tem=false;for(;p&&p!==T.parent&&!tem;p=p.parent)tem=p!==T&&p.reactions?.length>0;if(tem||n.findOne(x=>x.reactions?.length>0))continue;
    let dentroDeOutro=false;for(p=n.parent;p&&p!==T;p=p.parent)if(PAR.test(p.name))dentroDeOutro=true;if(dentroDeOutro)continue;
    const k=rotulo(n),q=n.absoluteBoundingBox;if(!q)continue;
    const s=soltos.get(k)||{em:[],cx:[q.x-b.x,q.y-b.y,q.width,q.height].map(r).join(',')};if(!s.em.includes(num.get(T.id)))s.em.push(num.get(T.id));soltos.set(k,s);}}

// 3. Letras e cores mais usadas, para projeto.json
const conta=new Map(),cores=new Map(),mais=(M,k,v=1)=>M.set(k,(M.get(k)||0)+v),hex=c=>'#'+[c.r,c.g,c.b].map(v=>r(v*255).toString(16).padStart(2,'0')).join('').toUpperCase(),nomeVar=new Map();
for(const T of lidas.slice(0,12)){if(!('findAllWithCriteria' in T))continue;
  for(const n of T.findAllWithCriteria({types:['TEXT']})){if(typeof n.fontName==='symbol'||typeof n.fontSize==='symbol')continue;const h=n.lineHeight;mais(conta,`${n.fontName.family} ${n.fontName.style} ${+n.fontSize.toFixed(1)}/${h?.unit==='PIXELS'?r(h.value):'auto'}`);}
  for(const n of T.findAll(n=>'fills' in n&&Array.isArray(n.fills)&&n.fills.length>0)){const f=n.fills.find(x=>x.type==='SOLID'&&x.visible!==false);if(!f)continue;const v=f.boundVariables?.color?.id,k=hex(f.color)+(f.opacity<1?` ${r(f.opacity*100)}%`:'');if(v&&!nomeVar.has(k))nomeVar.set(k,v);mais(cores,k);}}
const top=(M,n)=>[...M].sort((a,b)=>b[1]-a[1]).slice(0,n),cor=await Promise.all(top(cores,14).map(async([k,v])=>{const id=nomeVar.get(k),x=id&&await figma.variables.getVariableByIdAsync(id).catch(()=>null);return `cor | ${k} | ${v} usos${x?' | '+limpo(x.name):''}`;}));

const pos={CENTER:'centro',TOP_LEFT:'topo',TOP_CENTER:'topo',TOP_RIGHT:'topo',BOTTOM_LEFT:'base',BOTTOM_CENTER:'base',BOTTOM_RIGHT:'base',MANUAL:'solta'},ehFolha=new Set(L.filter(l=>l[5]==='folha').map(l=>l[1]));
for(let n=-1;n!==ehFolha.size;){n=ehFolha.size;L.filter(l=>l[5]==='troca'&&ehFolha.has(l[0])).forEach(l=>ehFolha.add(l[1]));} // trocar uma folha abre outra folha
const telas=lidas.map(T=>{const i=num.get(T.id),x=[];if(T.parent?.type==='SECTION')x.push('seção '+limpo(T.parent.name));if(ehFolha.has(i))x.push('folha '+(pos[T.overlayPositionType]||'centro')+(T.overlayBackground?.type==='SOLID_COLOR'?', escurece o fundo':''));if(T.overflowDirection&&T.overflowDirection!=='NONE')x.push('rola');if(ehFolha.has(i)&&T.overlayBackgroundInteraction==='CLOSE_ON_CLICK_OUTSIDE')x.push('fecha ao tocar fora');return `tela ${i} | ${T.id} | ${limpo(T.name)} | ${r(T.width)}x${r(T.height)} | ${x.join(', ')}`;});
const fix=lidas.flatMap(T=>presos(T).filter(n=>n.visible&&n.absoluteBoundingBox&&T.absoluteBoundingBox).map(n=>{const q=n.absoluteBoundingBox,b=T.absoluteBoundingBox;return `fixo ${num.get(T.id)} | ${limpo(n.name)} | ${[q.x-b.x,q.y-b.y,q.width,q.height].map(r).join(',')} | ${lado(n,T)}`;}));
const ini=pag.flowStartingPoints.map(f=>[num.get(f.nodeId),limpo(f.name)]).filter(([i])=>i);
const vis=new Set(),lig=L.filter(l=>l[0]>PULA).map(l=>`liga ${l[0]} > ${l.slice(1).join(' | ')}`).filter(x=>!vis.has(x)&&vis.add(x));
return ['mapa 1',`origem | ${figma.root.name} | ${limpo(pag.name)} | ${ALVO.join(' ')}`,...telas,...(fila.length>PULA+MAX?[`faltam telas | ${fila.length-PULA-MAX}`]:[]),...ini.map(([i,n])=>`inicio ${i} | ${n}`),...fix,...lig,...[...soltos].slice(0,30).map(([k,s])=>`solto ${s.em.slice(0,8).join(' ')} | ${k} | ${s.cx}`),...(fora.size?[`fora | ${[...fora.keys()].slice(0,12).join(' | ')}`]:[]),...top(conta,12).map(([k,v])=>`letra | ${k} | ${v} usos`),...cor].join('\n');
