/* Memória do protótipo: os dados (S), as telas abertas e o que cada módulo registrar em GUARDA ficam salvos só neste navegador.
   Recarregar volta para a tela que estava aberta. "Recomeçar", no painel, apaga tudo.
   MEM sobe quando uma mudança deixar sem sentido o que já estava salvo: quem tiver dados antigos recomeça.
   Só dados são salvos: texto, número, sim/não, listas e objetos simples. Função, elemento da tela, Date, Set e Map não voltam. */
const MEM=1,CHAVE=PROJETO.id+'-dados',ABERTA=PROJETO.id+'-aberta';
const SEM=new Set(['el','morto','vz','tw']);                         // só existem com a tela montada

/* Cada objeto entra uma vez em uma tabela e é citado por [posição]: dois lugares que apontam para o mesmo objeto continuam apontando. */
function empacota(raiz){const T=[],Q=new Map();
  const v=x=>{if(x===null||typeof x!=='object')return x;if(!Q.has(x)){const i=T.push(0)-1;Q.set(x,i);const fica=y=>typeof y!=='function'&&!(y instanceof Node);
    T[i]=Array.isArray(x)?x.filter(fica).map(v):Object.fromEntries(Object.entries(x).filter(([k,y])=>!SEM.has(k)&&fica(y)).map(([k,y])=>[k,v(y)]));}return[Q.get(x)];};
  v(raiz);return JSON.stringify(T);}
function desempacota(txt){const T=JSON.parse(txt),O=T.map(x=>Array.isArray(x)?[]:{});T.forEach((x,i)=>{for(const k in x)O[i][k]=Array.isArray(x[k])?O[x[k][0]]:x[k];});return O[0];}

let gravado=null,memT=0;
function salvaJa(){clearTimeout(memT);memT=0;if(!stack.length)return;
  try{const j=empacota({v:MEM,S,mod:Object.fromEntries(Object.entries(GUARDA).map(([k,g])=>[k,g.tira()]))});if(j!==gravado){localStorage.setItem(CHAVE,j);gravado=j;}
    sessionStorage.setItem(ABERTA,empacota(stack.map(s=>[s.n,s.p,s.dir||'x',s.org||0])));}catch{}}
function salva(){if(!memT)memT=setTimeout(salvaJa,250);}
function carrega(){try{const j=localStorage.getItem(CHAVE),g=j&&desempacota(j);if(g?.v!==MEM)return false;S={...estado0(),...g.S};for(const k in GUARDA)if(g.mod?.[k])GUARDA[k].poe(g.mod[k]);gravado=j;return true;}catch{return false;}}
function pilhaSalva(){try{const L=desempacota(sessionStorage.getItem(ABERTA));return L.length&&L.every(x=>V[x[0]])?L.map(([n,p,dir,org])=>[n,p,dir,org||undefined]):null;}catch{return null;}}
// Abre com o que estava salvo, ou do zero
function abre(){limpa();if(!carrega()){S=estado0();Object.values(GUARDA).forEach(g=>g.zera?.());return monta();}monta(pilhaSalva()||undefined);}

scr.addEventListener('click',()=>salva());
addEventListener('pagehide',salvaJa);
// Com o protótipo aberto em duas abas, vale o que foi feito por último: a aba que volta a aparecer se atualiza
document.addEventListener('visibilitychange',()=>{if(document.hidden)return salvaJa();try{const j=localStorage.getItem(CHAVE);if(j&&gravado&&j!==gravado)abre();}catch{}});
