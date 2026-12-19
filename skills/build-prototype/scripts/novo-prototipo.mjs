/* Cria um projeto de protótipo a partir do template do plugin (pasta template/ na raiz do repositório).
     node novo-prototipo.mjs <pasta> --nome "Protótipo de compra" [--mapa mapa.txt] [--tema claro|escuro] [--cor "#FF6600"] [--aparelho iphone|android|nenhum]
                             [--idiomas pt,en,es] [--abre en] [--nome-en "Checkout prototype"] [--moeda BRL] [--chat] [--tela 390x844] [--id compra] [--porta 4180]
   --mapa: o texto que figma-ler-mapa.js devolveu. O tamanho da tela sai dele.
   --idiomas: o primeiro é o idioma em que os textos são escritos no código. Cada outro pode ter --nome-<idioma>.
   --chat: traz a conversa com IA. Sem ele, esses arquivos não são copiados.
   Não escreve em uma pasta que já tem arquivos. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {execFileSync} from 'node:child_process';
const erro=m=>{console.error('ERRO '+m);process.exit(1);};
if(+process.versions.node.split('.')[0]<22)erro('precisa do Node 22 ou mais novo. Este é o '+process.version);
const K=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),T=[process.env.CLAUDE_PLUGIN_ROOT&&path.join(process.env.CLAUDE_PLUGIN_ROOT,'template'),path.resolve(K,'../../template')].find(d=>d&&fs.existsSync(path.join(d,'src/motor.js'))),a=process.argv.slice(2),op=(n,d)=>{const i=a.indexOf('--'+n);return i<0?d:a.splice(i,2)[1];};
const limpo=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const chat=a.includes('--chat')&&!!a.splice(a.indexOf('--chat'),1),nome=op('nome','Protótipo'),mapa=op('mapa'),medida=op('tela'),tema=op('tema','claro'),cor=op('cor'),aparelho=op('aparelho','iphone'),idiomas=op('idiomas','pt').split(',').map(x=>x.trim()),abre=op('abre'),moeda=op('moeda','BRL').toUpperCase(),porta=op('porta','4180'),id=limpo(op('id',nome)),nomes=Object.fromEntries(idiomas.slice(1).map(l=>[l,op('nome-'+l,nome)])),pasta=a[0]&&path.resolve(a[0]);
if(!T)erro('não achei a pasta template/ do plugin');
if(!pasta||pasta.includes('--'))erro('diga a pasta do projeto');if(a.length>1)erro('não entendi: '+a.slice(1).join(' '));if(fs.existsSync(pasta)&&fs.readdirSync(pasta).length)erro('a pasta já tem arquivos: '+pasta);
if(!['claro','escuro'].includes(tema))erro('--tema precisa ser claro ou escuro');if(!['iphone','android','nenhum'].includes(aparelho))erro('--aparelho precisa ser iphone, android ou nenhum');if(cor&&!/^#[0-9a-f]{6}$/i.test(cor))erro('--cor precisa ser como #FF6600');
for(const l of idiomas)if(!/^[a-z]{2,3}$/.test(l))erro('--idiomas usa códigos de duas letras, como pt,en,es');if(abre&&!idiomas.includes(abre))erro('--abre precisa ser um dos idiomas');try{new Intl.NumberFormat('en',{style:'currency',currency:moeda});}catch{erro('--moeda precisa ser um código como BRL, USD ou EUR');}
if(mapa&&!fs.existsSync(mapa))erro('não achei o mapa: '+mapa);
let tela=medida?medida.split('x').map(Number):[390,844];if(mapa&&!medida){const {leMapa}=await import(pathToFileURL(path.join(T,'tools/mapa.mjs')));tela=leMapa(path.resolve(mapa)).tela;}
if(tela.length!==2||tela.some(x=>!(x>200)))erro('--tela precisa ser largura x altura, como 390x844');if(tela[0]>560)erro(`a tela tem ${tela[0]} de largura. Esta base é para celular, até 560 px`);

fs.cpSync(T,pasta,{recursive:true,filter:f=>!/^[\\/](index\.html|site|tmp|conferencia|revisoes|fotos|rascunho\.html)$/.test(f.slice(T.length))});for(const f of['gitignore','vercelignore'])fs.renameSync(path.join(pasta,'_'+f),path.join(pasta,'.'+f));for(const d of['src/cen','src/icones','src/fontes','img','figma/telas','referencias'])fs.mkdirSync(path.join(pasta,d),{recursive:true});
if(!chat)for(const f of['src/chat.js','src/chat.css','src/conduz.js','tools/frases.mjs','tools/frases.txt'])fs.rmSync(path.join(pasta,f));
const P=JSON.parse(fs.readFileSync(path.join(pasta,'projeto.json'),'utf8'));Object.assign(P,{id,nome,tela,tema,idiomas,moeda,aparelho,chat});if(idiomas.length>1)P.nomes=nomes;if(abre)P.abre=abre;if(!chat){delete P.textosChat;P.grupos=P.grupos.filter(([g])=>g!=='conversa');}
if(cor){const[r,g,b]=[1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),l=.2126*r+.7152*g+.0722*b;P.cores={pri:cor,'sobre-pri':1.05/(l+.05)>(l+.05)/.0555?'#FFFFFF':'#121212'};}
fs.writeFileSync(path.join(pasta,'projeto.json'),JSON.stringify(P,null,2)+'\n');
fs.writeFileSync(path.join(pasta,'README.md'),`# ${nome}\n\nProtótipo navegável em um único arquivo. Abra \`index.html\` no navegador.\n\n- O que foi combinado: \`MAPA.md\`\n- Como fazer telas e cenários: \`COMO-FAZER.md\`\n- Painel, sitemap, métricas e testes: \`PAINEL.md\`, \`SITEMAP.md\`, \`METRICAS.md\`, \`TESTES.md\`\n- Montar: \`node tools/montar.mjs\`\n- Ver no navegador: \`node tools/servir.mjs 4180\`\n- Conferir tudo: \`node tools/conferir.mjs\`\n- Comparar com o Figma: \`node tools/figma.mjs\`\n`);
const roda=(f,...x)=>{try{return execFileSync(process.execPath,[path.join(pasta,'tools',f),...x],{encoding:'utf8'}).trim();}catch(e){return String(e.stdout||'').trim()+'\n'+String(e.stderr||'').trim();}};
if(mapa){roda('limpar-exemplo.mjs','--figma');fs.copyFileSync(mapa,path.join(pasta,'figma/mapa.txt'));console.log(roda('mapa.mjs')+'\n');}
console.log(roda('montar.mjs'));
console.log(`\nProjeto criado em ${pasta}, tela de ${tela.join(' x ')}${chat?'':', sem chat'}\n1. ${mapa?'Ponha as imagens das telas em figma/telas e rode node tools/rascunho.mjs.':'Sem mapa do Figma: se houver um protótipo lá, leia com figma-ler-mapa.js e salve em figma/mapa.txt.'}\n2. Preencha MAPA.md com o que foi combinado e ajuste projeto.json: fonte, cores, grupos.\n3. Quando a primeira tela real entrar, rode node tools/limpar-exemplo.mjs: ele tira o app de exemplo e zera dados, regras e personas.\n\nPara a pré-visualização do app, em .claude/launch.json:\n${JSON.stringify({name:id,runtimeExecutable:'node',runtimeArgs:[path.relative(process.cwd(),path.join(pasta,'tools/servir.mjs')).replace(/\\/g,'/'),porta],port:+porta})}`);
