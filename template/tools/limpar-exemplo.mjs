/* Tira o app de exemplo da base (um mercado fictício) e deixa os arquivos do projeto vazios, prontos para as telas de verdade.
     node tools/limpar-exemplo.mjs            tudo: telas, cenários, personas, dados, regras, mapa do Figma, user flow e métricas do exemplo
     node tools/limpar-exemplo.mjs --figma    só o que vem do Figma do exemplo (mapa, ligações, user flow, métricas, rotas e objetivos);
                                              as telas do exemplo continuam, para consulta, até a primeira tela real entrar
   Não mexe no motor, no painel, no user flow nem nas ferramentas. Rode node tools/montar.mjs depois. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),so=process.argv.includes('--figma');
const tira=f=>{const p=path.join(R,f);if(fs.existsSync(p)){fs.rmSync(p,{recursive:true,force:true});console.log('apagado',f);}};
const poe=(f,s)=>{fs.mkdirSync(path.dirname(path.join(R,f)),{recursive:true});fs.writeFileSync(path.join(R,f),s);console.log('zerado',f);};
// o que vem do Figma do exemplo
tira('src/figma.js');tira('figma/relatorio.md');
const mapa=path.join(R,'figma/mapa.txt');if(fs.existsSync(mapa)&&/Mercado \(exemplo\)/.test(fs.readFileSync(mapa,'utf8')))tira('figma/mapa.txt');
for(const f of fs.existsSync(path.join(R,'metricas/raw'))?fs.readdirSync(path.join(R,'metricas/raw')):[])if(f==='mercado.txt')tira('metricas/raw/'+f);
poe('src/telas/_uf-dados.js','/* Gerado por tools/userflow.mjs: não edite. Telas e ligações do Figma (figma/mapa.txt) e miniaturas feitas no protótipo. */\nconst UF_DADOS={inicio:null,telas:{},img:/*IMG*/{}/*FIM*/};\n');
poe('src/telas/_uf-caminhos.js','/* Gerado por tools/sitemap-gravar.mjs: não edite. Caminho feliz de cada cenário (números de tela do Figma), gravado tocando o cenário até o fim. */\nwindow.UF_CAMINHOS={};\n');
poe('src/telas/_uf-rotas.js',`/* Rotas prontas do Sitemap. Cada uma tem um link que abre direto no modo apresentação:
     ?userflow&rota=<id>             (rota de cenário: o celular toca o cenário sozinho)
     ?userflow&de=<tela>&para=<tela> (qualquer caminho: traça o mais curto pelas ligações do Figma)
   {id:'comprar',nome:'Comprar um produto',desc:'Da lista à confirmação',cenario:'01'} ou {id:'x',nome:'…',de:1,para:5} */
window.UF_ROTAS=[];
`);
poe('src/telas/_met-dados.js','/* Gerado por tools/metricas-gerar.mjs a partir do mapa de métricas: não edite. Uma entrada por screen_name. */\nconst MET_DADOS={};\n');
poe('src/telas/_met-mapa.js',`/* Ligação entre as telas do protótipo (V.nome) e o screen_name do mapa de métricas (src/telas/_met-dados.js). Ver METRICAS.md. */
const MET_MAPA={};
/* Ações do protótipo (data-a) que o casamento automático por nome não acha: screen_name → { ação: sufixo do content_id } */
const MET_ALIAS={};
/* Folhas (sheets) cujo título no protótipo vira um screen_name: slug do título → screen_name */
const MET_FOLHAS={};
`);
poe('testes/objetivos.json','[]\n');tira('testes/fluxos.json');
const PJ=path.join(R,'projeto.json'),P=JSON.parse(fs.readFileSync(PJ,'utf8'));delete P.faixas;delete P.preferida;
if(so){fs.writeFileSync(PJ,JSON.stringify(P,null,2)+'\n');console.log('\nPronto: as telas do exemplo continuam até você rodar node tools/limpar-exemplo.mjs sem --figma.');process.exit(0);}
// o resto do exemplo
tira('src/telas/exemplo.js');tira('src/cen/personas.js');
poe('src/dados.js',`/* Dados fictícios do projeto. Fonte única: todo número que aparece na tela sai daqui ou é calculado daqui, nunca é escrito de novo.
   Fictícios, mas realistas e coerentes entre si: o mesmo nome, o mesmo endereço e os mesmos valores em todas as telas. */
// Dados fictícios de quem usa: os testes digitam estes valores nos campos, pelo nome do campo (data-campo)
const EXEMPLO={nome:'',email:'',codigo:'',texto:'Teste'};
// S é o que a pessoa muda usando o protótipo. É salvo no navegador: só dados simples.
// Cada fluxo soma o que é dele com inicial(S=>{S.<fluxo>={…}}), no próprio arquivo de src/telas
const estado0=()=>{const s={};INICIAIS.forEach(f=>f(s));return s;};
let S=estado0();
`);
poe('testes/regras.js',`/* Regras de MAPA.md. Teste o que precisa ser sempre verdade depois de cada ação, e os limites.
   noFigma(onde,valor no Figma,valor calculado): um por número que aparece nas telas. Se não bater, vai para a entrega. */
zera();
`);
P.grupos=P.grupos.filter(([g])=>g==='conversa');P.painel={prefixos:{car:'Carregamento das telas'},alias:{}};
fs.writeFileSync(PJ,JSON.stringify(P,null,2)+'\n');
console.log('\nPronto. Acerte "grupos" e "inicio" em projeto.json antes de montar: a tela inicial precisa existir.');
