/* Condução pelo texto: o que a pessoa escreve leva ao cenário. Ordem de decisão:
   1. apos: o que vale só logo depois de um cenário ("pode confirmar")
   2. sim, não, obrigado, oi
   3. contexto: "e a outra?", "ela"
   4. gatilhos (gat): vence o casamento mais longo; no empate, o cenário registrado primeiro
   5. espera: resposta a uma pergunta aberta do assistente
   6. erro de digitação, e os gatilhos de novo
   7. palavras soltas (pistas)
   8. não sei */

const liso=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();               // sem acento, em minúsculas
const frase=x=>liso(x).replace(/[.!?,;:…"“”]+/g,' ').replace(/\s+/g,' ').trim();                    // e sem pontuação: é onde gat e apos são testados

/* Coisas citáveis na conversa: ENTES['conta de luz']='luz'. O cenário com ente:true vale para qualquer uma e se repete em "e a de água?" com a pergunta de Q(ente) */
const ENTES={};
const entesDe=l=>[...new Set(Object.keys(ENTES)
  .map(k=>[l.search(new RegExp('\\b'+k+'\\b')),-k.length,ENTES[k]]).filter(x=>x[0]>=0)
  .sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]))];

/* O que cada cenário recebe: orig = como a pessoa escreveu; txt = com o erro de digitação corrigido, se houve; liso = txt sem acento; ent = coisas citadas; n = números */
const info=(txt,orig=txt)=>({
  txt,orig,liso:liso(txt),ent:entesDe(frase(txt)),
  n:(txt.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g)||[]).map(x=>+x.replace(/\./g,'').replace(',','.')),
});

const R_SIM=/^(?:(?:ah|opa|ok|ta|bom) )*(?:s+i*m*|quero|aceito|claro|com certeza|pode(?: ser| sim| mostrar)?|manda(?: ver)?|mostra|me mostra|bora|vamos?(?: la)?|isso|beleza|ver|ok|y|yes|yeah|sure|please|go ahead|show me)(?: (?:sim|quero|claro|ver|por favor|please|obrigad[oa]))*$/;
const R_NAO=/^(?:(?:ah|ok|por enquanto) )*(?:n|nao|no|nope|agora nao|nao quero|nao precisa|depois|mais tarde|deixa(?: pra la)?|not now|no thanks?|later)(?: (?:obrigad[oa]|valeu|por enquanto|agora|thanks))*$/;
const R_OBG=/^(?:(?:ok|ta|muito) )*(?:obrigad[oa]|valeu|vlw|thanks|thank you|otimo|perfeito|legal|entendi|certo|great|perfect|got it|tchau|bye)(?: (?:mesmo|demais|pela ajuda|very much))*$/;
const R_OI=/^(?:oi+e?|ola|opa|e ?ai|bom dia|boa tarde|boa noite|hey|hi|hello|good (?:morning|afternoon|evening))(?: (?:tudo (?:bem|bom)|there))*$|^(?:ajuda|help|menu)$|o que (?:voce|vc) (?:faz|sabe|pode)|what can you/;
// Confirmação por escrito, só se a frase inteira confirmar: "e se eu confirmar?" não confirma nada. Use em apos
const R_CONFIRMA=/^(?:(?:sim|ok|ta|entao|isso|beleza|claro|eu|quero|pode|vamos|bora|perfeito|por favor|yes|sure|please|i|want|to) )*(?:sim|isso|claro|aceito|quero|pode|vamos|bora|ok|fechado|combinado|confirm\w*|fech(?:a|ar|e)|reserv(?:a|ar|e)|compr(?:a|ar|e)|envi(?:a|ar|e)|mand(?:a|ar|e)|faz|fazer|yes|sure|do it|go ahead|book it|send it)(?: (?:sim|ai|la|ja|agora|entao|ser|esse|este|essa|isso|por favor|pra mim|now|please))*$/;
const CASO=/^(?:e|mas|and|what about|how about)(?: (?:com|sobre|quanto))?(?: (?:a|o|as|os|na|no|da|do|de|the))*(?= \S)/;
const PRON=/\b(?:d|n)?(?:el[ae]|ess[ae]|est[ae])\b|\bit\b/;

// "sim" leva a c.sim ('id' ou ['id','pergunta']) quando a resposta terminou em pergunta, ou quando o cenário tem oferta:true
function seguinte(u){
  if(u?.fase!=='fim')return null;
  const c=CENAS[u.id],p=c.prox&&val(c.prox,u.s,u.info);
  if(!c.sim||!(c.oferta||/\?\s*$/.test(String(p).replace(/\*/g,''))))return null;
  const x=typeof c.sim==='function'?c.sim(u.s,u.info):c.sim,[id,q]=Array.isArray(x)?x:[x];
  return CENAS[id]?[id,q||perg(CENAS[id])]:null;
}
const ultimo=()=>CH.turnos.filter(k=>!CENAS[k.id].oculto).at(-1);

function entende(txt){
  const l=frase(txt),L=Object.values(CENAS).filter(c=>c.q||c.gat.length);
  const igual=L.find(c=>c.q&&frase(perg(c))===l);if(igual)return igual.id;
  let m=null,mp=0;
  for(const c of L)for(const g of c.gat){const r=l.match(g);if(r&&r[0].length>mp){mp=r[0].length;m=c.id;}}
  return m;
}

// Devolve [id do cenário, texto usado]
function conduz(txt){
  const l=frase(txt),vez=CH.turnos.at(-1),u=ultimo();if(!l)return['nao',txt];

  // apos:[[/frase/,'id',s=>vale,'texto usado']]
  for(const k of new Set([vez,u]))for(const[g,id,vale,usa]of k&&CENAS[k.id].apos||[])if(g.test(l)&&(!vale||vale(k.s)))return[id,usa||txt];

  const d=seguinte(vez);
  if(d&&R_SIM.test(l))return d;
  if(R_SIM.test(l)||R_NAO.test(l)||R_OBG.test(l))return['ok',txt];
  if(R_OI.test(l))return['oi',txt];

  const c=u&&CENAS[u.id],E=entesDe(l);
  if(c?.ente){
    if(E.length===1&&CASO.test(l)&&l.split(' ').length<7)return[u.id,val(c.Q,E[0])];
    const e=u.info.ent[0]||u.s.ente,nome=Object.keys(ENTES).find(k=>ENTES[k]===e);
    if(nome&&!E.length&&PRON.test(l)){const n=l.replace(PRON,nome),id=entende(n);if(id)return[id,n];}
  }

  const id=entende(txt);if(id)return[id,txt];
  const e=vez&&CENAS[vez.id].espera;if(e)return[typeof e==='function'?e(vez.s):e,txt];       // "Conte o que aconteceu": o próximo texto é a resposta
  const f=corrige(l);if(f!==l){const j=entende(f);if(j)return[j,f];}
  const p=pista(f);return p?[p,f]:['nao',txt];
}

/* ---------- Erros de digitação e palavras soltas ----------
   pistas:'fatura:3 conta:1' em cada cenário. A soma decide e precisa chegar a 2.
   Palavra comum parecida com uma pista seria "corrigida" por engano ("noite" viraria "noise"): por isso a lista COMUNS.
   frases.mjs mostra cada troca feita. Se uma estiver errada, acrescente a palavra: COMUNS.add('noite') */
let PIST=null,VOC;
function vocabulario(){
  PIST={};VOC=new Set();
  for(const c of Object.values(CENAS))for(const p of (c.pistas||'').split(' ').filter(Boolean)){
    const[w,n]=p.split(':');VOC.add(w);(PIST[w]??=[]).push([c.id,n===undefined?2:+n]);
  }
  Object.keys(ENTES).forEach(k=>k.split(' ').forEach(w=>VOC.add(w)));
}
const COMUNS=new Set(`minha minhas meus meu quanto quantos quanta quantas qual quais quando como onde quem porque por que para pela pelo pelos pelas sobre entre desde depois antes ainda agora sempre nunca hoje ontem amanha
  semana mes meses ano anos dia dias hora horas noite tarde manha cedo preciso precisa quero queria quer posso pode podia tenho tinha temos estou esta estao estava fazer faz feito ver vejo visto saber sei dizer diga falar fala fale pegar pego deixar deixa
  ficar fica ficou mudar muda chegar chega chegou sair sai vender vende vendo correr corre correm passar passa passou parar para parou abrir abre fechar fecha usar uso usa achar acho acha levar leva trazer traz voltar volta mandar manda
  tudo nada muito pouco muita pouca mais menos maior menor melhor pior esse essa este isso isto aquele aquela outro outra outros outras mesmo mesma cada algum alguma alguem ninguem todo toda todos todas
  conta contas casa carro tempo lugar coisa coisas gente pessoa pessoas filho filha criancas crianca vizinho vizinha corredor porta portao rua predio trabalho nome numero preco valor custa caro barato novo nova velho certo errado bom boa ruim
  with from this that what when where which who how much many have has need want will would could should about after before again today tomorrow yesterday week month year night morning please there their they them your mine
  make take give know tell show find open close change leave send more less same other some every only`.split(/\s+/));

function dista(a,b,mx){                                             // letras trocadas, a mais, a menos ou invertidas
  if(Math.abs(a.length-b.length)>mx)return 9;
  const D=[[...Array(b.length+1).keys()]];
  for(let i=1;i<=a.length;i++){D[i]=[i];for(let j=1;j<=b.length;j++){
    D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])D[i][j]=Math.min(D[i][j],D[i-2][j-2]+1);
  }}
  return D[a.length][b.length];
}
// Uma letra de diferença, ou duas em palavra de 10 letras ou mais, e sempre começando igual
function corrige(l){
  if(!PIST)vocabulario();
  return l.split(' ').map(w=>{
    if(w.length<4||/\d/.test(w)||VOC.has(w)||COMUNS.has(w))return w;
    const mx=w.length>9?2:1;let m=w,md=mx+1;
    for(const v of VOC){
      if(v.length<4||!(v[0]===w[0]||(v[0]===w[1]&&v[1]===w[0])))continue;
      const x=dista(w,v,mx);if(x<md){md=x;m=v;}
    }
    return m;
  }).join(' ');
}
function pista(l){
  const P={};
  new Set(l.split(' ')).forEach(w=>{for(const[id,n]of PIST[w]||[])P[id]=(P[id]||0)+n;});
  const[a]=Object.entries(P).sort((x,y)=>y[1]-x[1]);return a&&a[1]>=2?a[0]:'';
}

/* ---------- Respostas curtas ----------
   O que este chat sabe fazer vem de "sabe", em textosChat. Para recusar um assunto parecido com os seus: CENAS.nao.gat=[/\bcancel\w+/] */
cena('ok',{oculto:true,ini:i=>({v:R_OBG.test(frase(i.txt))?'obg':R_NAO.test(frase(i.txt))?'nao':'ok'}),
  fala:s=>t(s.v==='obg'?'Por nada. Se precisar de mais alguma coisa, é só escrever.':s.v==='nao'?'Tudo bem. Quando quiser, é só escrever.':'Certo. O que você quer ver agora?')});
cena('oi',{oculto:true,fala:()=>t('Olá. Posso ajudar com {x}.',{x:t(CHAT.sabe||'o que está no painel de cenários')}),prox:'Escreva do seu jeito.'});
cena('nao',{oculto:true,fala:()=>t('Ainda não sei responder isso. Posso ajudar com {x}.',{x:t(CHAT.sabe||'o que está no painel de cenários')})});

doKit({
  'Por nada. Se precisar de mais alguma coisa, é só escrever.':['You’re welcome. If you need anything else, just write.','De nada. Si necesitas algo más, escríbeme.'],'Tudo bem. Quando quiser, é só escrever.':['No problem. Whenever you’re ready, just write.','Está bien. Cuando quieras, escríbeme.'],
  'Certo. O que você quer ver agora?':['Got it. What would you like to see now?','Listo. ¿Qué quieres ver ahora?'],'Olá. Posso ajudar com {x}.':['Hello. I can help with {x}.','Hola. Puedo ayudar con {x}.'],'Escreva do seu jeito.':['Write it your own way.','Escribe a tu manera.'],
  'Ainda não sei responder isso. Posso ajudar com {x}.':['I can’t answer that yet. I can help with {x}.','Aún no sé responder eso. Puedo ayudar con {x}.'],'o que está no painel de cenários':['what is in the scenario panel','lo que está en el panel de escenarios'],
});
