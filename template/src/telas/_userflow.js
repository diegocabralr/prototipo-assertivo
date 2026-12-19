/* Modo "User flow": mostra o protótipo inteiro como um mapa de telas ligadas, ao vivo, agrupado por jornada.
   Lê as mesmas telas e ligações que o protótipo usa e segue a tela aberta.
   - Menu lateral (recolhível e redimensionável): cada pasta é uma jornada; abre a lista das telas dela.
   - Mapa: cada jornada é uma faixa; setas curvas; a tela atual em roxo; o caminho percorrido em destaque.
   - Painel do protótipo à direita (redimensionável e que fecha). Fechado, o celular passa a viver dentro do
     próprio mapa, no lugar da tela atual, e dá para usar o protótipo ali.

   const uf=UserFlow.monta({
     telas,          // {n:{n,nome,img,w,h,folha,ligas:[{para,el,espera,acao}]}}
     inicio,         // número da tela inicial
     nome,           // nome do protótipo
     tamanho,        // [largura, altura] da tela
     grupos,         // opcional: [{id,nome,tem:n=>bool}] na ordem das jornadas; tela sem grupo vai para "Outras telas"
     atual(),        // número da tela aberta agora
     caminho(),      // números das telas percorridas, em ordem
     abre(n),        // abre a tela n no protótipo
     celular,        // elemento do celular, que é levado para o painel ou para o mapa no modo user flow
     escala(k,ef),   // aplica a escala k ao celular; ef é a escala real na página (k × zoom do mapa)
     volta(), recomeca(), ajusta()  // ações do protótipo; ajusta() devolve o tamanho normal ao sair
   });
   uf.marca()  // chame sempre que a tela mudar
   uf.modo(true|false) */
(function(){
const CSS=`
#uf-tg{position:fixed;right:16px;top:16px;z-index:60;display:flex;gap:2px;padding:3px;border-radius:20px;background:rgba(17,19,24,.88);backdrop-filter:blur(8px);box-shadow:0 4px 16px rgba(0,0,0,.18)}
#uf-tg button{height:30px;padding:0 12px;border:0;border-radius:15px;background:none;color:#c9ceda;font:500 13px/1 var(--fonte,system-ui),system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;display:flex;align-items:center;gap:6px}
#uf-tg button[aria-pressed=true]{background:#f5f5f5;color:#111318}
#uf-tg svg,#uf-top svg,#uf-side svg,#uf-pn svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#uf{position:fixed;inset:0;z-index:50;background:#111318;color:#f5f5f5;font:13px/18px var(--fonte,system-ui),system-ui,-apple-system,'Segoe UI',sans-serif;display:none;flex-direction:column;overflow:hidden}
#uf.on{display:flex}body.uf-on{overflow:hidden}
#uf button{font-family:inherit}
#uf :focus-visible{outline:2px solid #a08cff;outline-offset:2px}
#uf-top{flex:none;height:52px;display:flex;align-items:center;gap:10px;padding:0 12px;border-bottom:1px solid #f5f5f514;background:#171a21}
#uf-top h1{font-size:14px;font-weight:600;white-space:nowrap;color:#f5f5f5;margin-right:4px}
#uf-crumb{flex:1;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap;mask-image:linear-gradient(90deg,transparent 0,#000 24px);padding-left:24px;justify-content:flex-end}
#uf-crumb>*{flex:none}
#uf-crumb button{border:0;background:none;color:#9196a1;font-size:12px;cursor:pointer;padding:2px 0}#uf-crumb button:last-child{color:#f5f5f5;font-weight:600}
#uf-crumb i{color:#f5f5f540;font-style:normal}
#uf-vw{display:flex;gap:2px;padding:3px;border-radius:10px;background:#20242d;flex:none}#uf-vw button{height:26px;padding:0 10px;border:0;border-radius:7px;background:none;color:#9196a1;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px}#uf-vw button[aria-pressed=true]{background:#f5f5f529;color:#f5f5f5}
#uf-top #uf-tg{position:static;box-shadow:none;background:#20242d;flex:none;backdrop-filter:none}#uf-top #uf-tg button{color:#9196a1}#uf-top #uf-tg button[aria-pressed=true]{background:#f5f5f529;color:#f5f5f5}
.uf-b{height:30px;padding:0 12px;border:1px solid #f5f5f529;border-radius:8px;background:#20242d;color:#f5f5f5;font-weight:500;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
.uf-b:hover{background:#222d48}.uf-b.pri[aria-pressed=true]{background:#7c5cff;border-color:#7c5cff;color:#f5f5f5}.uf-b.pri[aria-pressed=true]:hover{background:#a08cff}
.uf-b[aria-pressed=true]{border-color:#7c5cff;color:#f5f5f5}
.uf-i{width:32px;height:32px;padding:0;border:0;border-radius:8px;background:none;color:#b3bac9;cursor:pointer;display:inline-grid;place-items:center;flex:none}
.uf-i:hover{background:#222d48;color:#f5f5f5}
#uf-main{flex:1;min-height:0;display:flex;position:relative}
/* menu lateral */
#uf-side{flex:none;width:var(--sw,264px);background:#171a21;border-right:1px solid #f5f5f514;display:flex;flex-direction:column;min-width:0;position:relative}
#uf.semside #uf-side{display:none}
#uf-sh{display:flex;align-items:center;gap:6px;padding:10px 8px 6px 14px}
#uf-sh b{flex:1;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8996b4;font-weight:600}
#uf-busca{margin:2px 10px 8px;height:32px;border:1px solid #f5f5f51f;border-radius:8px;background:#111318;color:#f5f5f5;padding:0 10px;font:inherit;font-size:13px}
#uf-busca::placeholder{color:#6b7590}
#uf-ls{flex:1;overflow:auto;padding:0 6px 16px;scrollbar-width:thin;scrollbar-color:#f5f5f529 transparent}
.uf-gp>button{width:100%;display:flex;align-items:center;gap:8px;height:34px;padding:0 8px;border:0;border-radius:8px;background:none;color:#f5f5f5;font-size:13px;cursor:pointer;text-align:left}
.uf-gp>button:hover{background:#20242d}
.uf-gp>button svg.ch{width:14px;height:14px}.uf-gp>button .ch{transition:transform .15s;color:#6b7590}.uf-gp.ab>button .ch{transform:rotate(90deg)}
.uf-gp>button span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.uf-gp>button small{color:#6b7590;font-size:11px}
.uf-gp.at>button{color:#f5f5f5}.uf-gp.at>button .fd{color:#a08cff}
.uf-gp ul{list-style:none;margin:0 0 4px;padding:0 0 0 22px;display:none}.uf-gp.ab ul{display:block}
.uf-gp li button{width:100%;display:flex;gap:8px;align-items:baseline;padding:5px 8px;border:0;border-radius:6px;background:none;color:#b3bac9;font-size:12px;line-height:16px;cursor:pointer;text-align:left}
.uf-gp li button:hover{background:#20242d;color:#f5f5f5}
.uf-gp li button em{font-style:normal;color:#6b7590;flex:none;min-width:24px;font-variant-numeric:tabular-nums}
.uf-gp li button.vi{color:#f2b4be}.uf-gp li button.at{background:#3a1f33;color:#f5f5f5}.uf-gp li button.at em{color:#f0a3af}
.uf-gp li.x{display:none}
/* puxadores para redimensionar */
.uf-rz{position:absolute;top:0;bottom:0;width:9px;cursor:col-resize;z-index:5;touch-action:none}
.uf-rz::after{content:"";position:absolute;top:0;bottom:0;left:4px;width:1px;background:transparent;transition:background .15s}
.uf-rz:hover::after,.uf-rz.g::after{background:#7c5cff;width:2px;left:3px}
#uf-side .uf-rz{right:-5px}#uf-pn .uf-rz{left:-5px}
body.uf-rzg,body.uf-rzg *{cursor:col-resize!important;user-select:none!important}
/* mapa */
#uf-cv{flex:1;min-width:0;position:relative;overflow:hidden}
#uf-vp{position:absolute;inset:0;overflow:hidden;cursor:grab;touch-action:none;background-color:#111318;background-image:radial-gradient(#f5f5f529 1.1px,transparent 1.2px)}
#uf-vp.g{cursor:grabbing}
#uf-w{position:absolute;left:0;top:0;transform-origin:0 0}
#uf-sv{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
#uf-sv path{fill:none;stroke:#6b7590;stroke-width:1.4;opacity:.55;transition:opacity .2s,stroke .2s}
#uf-sv path.x{opacity:.22;stroke-dasharray:2 4}
#uf-sv path.bk{stroke-dasharray:4 5;opacity:.25}#uf.semvolta #uf-sv path.bk,#uf.semvolta .uf-lb.bk{display:none}
#uf-sv path.lg{stroke:#f5f5f5;opacity:.95;stroke-width:1.8;stroke-dasharray:none;display:inline!important}
#uf-sv path.pc{stroke:#a08cff;opacity:1;stroke-width:2.6;stroke-dasharray:none;display:inline!important}
#uf-sv path.dm{opacity:.1}
#uf-sv path.vs{stroke:#8996b4;stroke-dasharray:1 5;stroke-linecap:round}
.uf-ln{position:absolute;border-radius:24px;background:rgba(255,255,255,.018);border:1px solid #20242d;pointer-events:none}
.uf-ln.at{border-color:#3a1f33;background:rgba(223,69,93,.04)}
.uf-ln h2{position:absolute;left:24px;top:18px;font-size:22px;line-height:28px;font-weight:600;color:#f5f5f5;margin:0;white-space:nowrap}
.uf-ln h2 small{font-size:13px;font-weight:500;color:#6b7590;margin-left:10px}
.uf-n{position:absolute;width:180px;cursor:pointer;transition:opacity .2s}
.uf-n .tt{font-size:11px;line-height:14px;font-weight:600;color:#f5f5f5;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.uf-n .tt b{color:#6b7590;font-weight:500;margin-right:4px}
.uf-n .cd{position:relative;width:180px;border-radius:16px;overflow:hidden;background:#20242d;box-shadow:0 0 0 1px #f5f5f529,0 6px 20px rgba(0,0,0,.45);transition:box-shadow .2s,transform .2s}
.uf-n img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
.uf-n.fl .cd{box-shadow:0 0 0 1px #f5f5f540,0 6px 20px rgba(0,0,0,.45);outline:1px dashed #6b7590;outline-offset:4px}
.uf-n .tag{position:absolute;left:8px;top:8px;padding:2px 6px;border-radius:6px;background:rgba(17,19,24,.8);color:#c9ceda;font-size:10px;line-height:14px}
.uf-n:hover .cd{box-shadow:0 0 0 2px #9196a1,0 8px 24px rgba(0,0,0,.5)}
.uf-n.vi .cd{box-shadow:0 0 0 2px #b8364b,0 6px 20px rgba(0,0,0,.45)}
.uf-n.at .cd{box-shadow:0 0 0 3px #a08cff,0 0 0 9px rgba(229,104,123,.22),0 10px 32px rgba(0,0,0,.6);transform:scale(1.03)}
.uf-n.at .tt{color:#f5f5f5}
.uf-n .aq{display:none;position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);padding:3px 8px;border-radius:10px;background:#7c5cff;color:#f5f5f5;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.04em;white-space:nowrap}
.uf-n.at .aq{display:block}
.uf-n.dm{opacity:.5}
.uf-n.vivo{cursor:default}.uf-n.vivo .cd{height:auto!important;background:none;overflow:visible;border-radius:0;box-shadow:none;transform:none}
.uf-n.vivo .cd>img,.uf-n.vivo .cd>.tag{display:none}
.uf-n.vivo .cd #box{position:relative;filter:drop-shadow(0 0 0 #a08cff) drop-shadow(0 0 10px rgba(229,104,123,.45))}
.uf-n:focus-visible{outline:none}.uf-n:focus-visible .cd{box-shadow:0 0 0 3px #f5f5f5}
.uf-lb{position:absolute;transform:translate(-50%,-50%);padding:3px 8px;border-radius:8px;background:#20242d;border:1px solid #f5f5f529;color:#f5f5f5;font-size:10px;line-height:14px;white-space:nowrap;pointer-events:none;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.uf-lb.pc{border-color:#7c5cff}
#uf-mm{position:absolute;left:12px;bottom:12px;width:180px;height:150px;border-radius:10px;background:rgba(17,19,24,.92);border:1px solid #f5f5f51f;overflow:hidden;cursor:pointer;z-index:2}
#uf-mm i{position:absolute;background:#f5f5f540;border-radius:1px}#uf-mm i.at{background:#a08cff}#uf-mm i.vi{background:#b8364b}
#uf-mm b{position:absolute;border:1px solid #9196a1;border-radius:2px}
#uf-zm{position:absolute;right:12px;bottom:12px;display:flex;gap:6px;z-index:2}
#uf-lg{position:absolute;left:12px;top:12px;display:flex;gap:12px;align-items:center;padding:7px 12px;border-radius:10px;background:rgba(17,19,24,.92);border:1px solid #f5f5f51f;color:#9196a1;font-size:11px;z-index:2;white-space:nowrap}
#uf-lg span{display:inline-block;width:18px;border-top:2px solid #6b7590;vertical-align:middle;margin-right:5px}
#uf-dica{position:absolute;right:12px;top:12px;padding:6px 12px;border-radius:10px;background:rgba(17,19,24,.92);border:1px solid #f5f5f51f;color:#c9ceda;font-size:12px;z-index:2;display:none;white-space:nowrap}
#uf.sempn:not(.telas) #uf-dica{display:block}
/* checagens */
#uf-ckm{position:absolute;right:0;top:36px;z-index:9;min-width:270px;padding:8px;border-radius:10px;background:#20242d;border:1px solid #f5f5f529;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#uf-ckm label{display:flex;gap:8px;align-items:center;padding:8px;border-radius:6px;color:#f5f5f5;font-size:13px;cursor:pointer}#uf-ckm label:hover{background:#222d48}
#uf-ckm b{margin-left:auto;color:#a08cff;font-weight:600}
#uf-ck.on{border-color:#a08cff;color:#f5f5f5}
[data-uf44]{outline:2px solid #7c5cff!important;outline-offset:-2px;background-color:rgba(223,69,93,.18)!important}
/* visão Telas */
#uf-gr{position:absolute;inset:0;overflow:auto;display:none;padding:0 24px 48px;background:#111318;scrollbar-width:thin;scrollbar-color:#f5f5f529 transparent}
#uf.telas #uf-gr{display:block}#uf.telas #uf-vp,#uf.telas #uf-mm,#uf.telas #uf-lg,#uf.telas #uf-zm{display:none}
#uf-chips{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;padding:14px 0 12px;background:#111318}
.uf-cp{height:26px;padding:0 10px;border-radius:13px;border:1px solid #f5f5f529;background:#20242d;color:#c9ceda;font-size:11px;letter-spacing:.05em;text-transform:uppercase;font-weight:600;cursor:pointer}
.uf-cp:hover{border-color:#f5f5f540}.uf-cp[aria-pressed=true]{background:#3a1f33;border-color:#7c5cff;color:#f5f5f5}.uf-cp small{color:#9196a1;margin-left:5px;font-size:11px}
.uf-sec h3{font-size:16px;line-height:22px;color:#f5f5f5;margin:18px 0 14px;font-weight:600}.uf-sec h3 small{font-size:12px;color:#6b7590;font-weight:500;margin-left:8px}
.uf-gd{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:28px 20px}
.uf-c{display:block;cursor:pointer;border:0;background:none;padding:0;text-align:left;color:inherit;min-width:0}
.uf-c .im{position:relative;aspect-ratio:375/812;border-radius:14px;overflow:hidden;background:#20242d;box-shadow:0 0 0 1px #f5f5f529;transition:box-shadow .15s}
.uf-c img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.uf-c p{margin:8px 2px 0;font-size:12px;line-height:16px;color:#c9ceda;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.uf-c p b{color:#6b7590;font-weight:500;margin-right:4px}
.uf-c:hover .im{box-shadow:0 0 0 2px #9196a1}.uf-c.vi .im{box-shadow:0 0 0 2px #b8364b}.uf-c.at .im{box-shadow:0 0 0 3px #a08cff,0 0 0 8px rgba(229,104,123,.2)}
.uf-c.at p{color:#f5f5f5}
.uf-c.vivo{cursor:default}.uf-c.vivo .im{aspect-ratio:auto;background:none;box-shadow:none;overflow:visible;display:flex;justify-content:center}.uf-c.vivo .im>img{display:none}
.uf-c.x,.uf-sec.x{display:none}
/* painel do protótipo */
#uf-pn{flex:none;width:var(--pw,520px);border-left:1px solid #f5f5f514;background:#171a21;display:flex;flex-direction:column;position:relative;min-width:0}
#uf.sempn #uf-pn{display:none}
#uf-ph{display:flex;align-items:flex-start;gap:8px;padding:12px 12px 4px 20px}
#uf-ph div{flex:1;min-width:0}
#uf-ph small{display:block;color:#8996b4;font-size:11px;letter-spacing:.06em;text-transform:uppercase}
#uf-ph h2{font-size:15px;line-height:21px;margin:2px 0 0;color:#f5f5f5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#uf-cel{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden}
#uf-ac{display:flex;gap:8px;padding:0 20px 10px;justify-content:center}
#uf-sai{flex:none;border-top:1px solid #f5f5f514;padding:0 20px}
#uf-sai summary{cursor:pointer;list-style:none;padding:10px 0;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8996b4;font-weight:600;display:flex;gap:6px;align-items:center}
#uf-sai summary::-webkit-details-marker{display:none}
#uf-sai summary::before{content:"›";font-size:14px;transition:transform .15s}#uf-sai[open] summary::before{transform:rotate(90deg)}
#uf-sai .l{max-height:180px;overflow:auto;padding-bottom:12px}
#uf-sai button{display:flex;width:100%;gap:8px;align-items:baseline;text-align:left;border:0;background:none;color:#f5f5f5;font-size:13px;padding:5px 0;cursor:pointer}
#uf-sai button:disabled{cursor:default;color:#8996b4}
#uf-sai button:not(:disabled):hover span{color:#f5f5f5;text-decoration:underline}#uf-sai em{font-style:normal;color:#8996b4;flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:900px){#uf-main{flex-direction:column}#uf-side{display:none}#uf-pn{width:auto;height:52%;border-left:0;border-top:1px solid #f5f5f514}#uf-pn .uf-rz,#uf-mm,#uf-lg,#uf-sai,#uf-crumb,#uf-ab-side{display:none}}
#uf-cm{position:absolute;inset:0;overflow:auto;display:none;padding:0 24px 56px;background:#111318;scrollbar-width:thin;scrollbar-color:#f5f5f529 transparent}
#uf.cms #uf-cm{display:block}#uf.cms #uf-vp,#uf.cms #uf-mm,#uf.cms #uf-lg,#uf.cms #uf-zm,#uf.cms #uf-dica{display:none!important}
#uf-cmh{position:sticky;top:0;z-index:3;background:#111318;padding:16px 0 12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid #f5f5f514}
#uf-cmh p{margin:0;color:#9196a1;font-size:12px;line-height:18px;flex:1;min-width:240px}#uf-cmh b{color:#f5f5f5;font-weight:600}
.uf-cg h3{font-size:16px;line-height:22px;color:#f5f5f5;margin:22px 0 12px;font-weight:600}.uf-cg h3 small{font-size:12px;color:#6b7590;font-weight:500;margin-left:8px}
.uf-cn{border:1px solid #f5f5f514;border-radius:14px;background:#16203a;padding:14px 16px 16px;margin:0 0 12px}
.uf-cn.rod{border-color:#7c5cff;box-shadow:0 0 0 1px #7c5cff inset}
.uf-cnh{display:flex;align-items:flex-start;gap:12px}.uf-cnh>div{flex:1;min-width:0}
.uf-cnh h4{margin:0;font-size:14px;line-height:20px;color:#f5f5f5;font-weight:600}.uf-cnh p{margin:2px 0 0;font-size:12px;line-height:18px;color:#9196a1}
.uf-cnh .st{font-size:11px;line-height:16px;color:#8996b4;margin-top:4px}.uf-cnh .st.ok{color:#25bd4e}.uf-cnh .st.er{color:#a08cff}
.uf-tr{display:flex;align-items:flex-start;gap:0;overflow-x:auto;padding:14px 2px 4px;scrollbar-width:thin;scrollbar-color:#f5f5f529 transparent}
.uf-pa{flex:none;width:112px;display:flex;flex-direction:column;align-items:stretch}
.uf-pa>button{all:unset;cursor:pointer;display:block;border-radius:10px}
.uf-pa .im{width:112px;height:180px;border-radius:10px;overflow:hidden;background:#20242d;border:1px solid #f5f5f529;position:relative}
.uf-pa .im img{width:100%;display:block}
.uf-pa>button:hover .im{border-color:#6b7590}.uf-pa>button:focus-visible .im{outline:2px solid #a08cff;outline-offset:2px}
.uf-pa.at .im{border-color:#a08cff;box-shadow:0 0 0 2px #a08cff}
.uf-pa p{margin:6px 0 0;font-size:11px;line-height:15px;color:#c9ceda;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.uf-pa p b{color:#9196a1;font-weight:600;margin-right:4px}
.uf-ar{flex:none;width:28px;height:180px;display:flex;align-items:center;justify-content:center;color:#6b7590}
.uf-ar svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.uf-rm{display:flex;flex-direction:column;gap:4px;margin-top:6px}
.uf-rm button{all:unset;cursor:pointer;font-size:11px;line-height:15px;color:#b3bac9;padding:4px 6px;border-radius:6px;border:1px dashed #f5f5f529;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.uf-rm button:hover{color:#f5f5f5;border-color:#7c5cff}.uf-rm button small{display:block;color:#6b7590;font-size:10px;line-height:13px;overflow:hidden;text-overflow:ellipsis}
.uf-rm span{font-size:10px;color:#6b7590;padding-left:6px}
.uf-vz{font-size:12px;color:#8996b4;padding:14px 0 2px}
.uf-b:disabled{opacity:.45;cursor:default}
.uf-b svg{flex:none;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#uf-ap{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 1px 1px,#20242d 1px,transparent 0) 0 0/24px 24px,#111318;display:none;color:#f5f5f5;font:14px/20px var(--fonte,system-ui),system-ui,-apple-system,'Segoe UI',sans-serif}
#uf-ap.on{display:flex}
#uf-apc{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;position:relative}
#uf-apl{flex:none;width:380px;border-left:1px solid #f5f5f514;background:#171a21;display:flex;flex-direction:column;padding:20px 22px;gap:14px;overflow:auto}
#uf-apl small.k{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#9196a1;font-weight:600}
#uf-apl h2{margin:0;font-size:22px;line-height:28px;font-weight:600;color:#f5f5f5}#uf-apl p.d{margin:0;color:#b3bac9;font-size:13px;line-height:19px}
#uf-apl select{height:34px;border-radius:8px;border:1px solid #f5f5f529;background:#20242d;color:#f5f5f5;padding:0 10px;font:inherit;font-size:13px;width:100%}
#uf-apbar{height:4px;border-radius:2px;background:#f5f5f514;overflow:hidden}#uf-apbar i{display:block;height:100%;width:0;background:#a08cff;transition:width .3s}
#uf-apn{font-size:12px;color:#9196a1}
#uf-aps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;counter-reset:p}
#uf-aps li{counter-increment:p;display:flex;gap:10px;align-items:baseline;padding:6px 8px;border-radius:8px;color:#9196a1;font-size:13px;line-height:18px}
#uf-aps li::before{content:counter(p);flex:none;width:20px;height:20px;border-radius:10px;background:#222d48;color:#c9ceda;font-size:11px;line-height:20px;text-align:center;font-weight:600}
#uf-aps li.f{color:#c9ceda}#uf-aps li.f::before{background:#3a1f33}
#uf-aps li.at{background:#2a1a2c;color:#f5f5f5}#uf-aps li.at::before{background:#a08cff;color:#f5f5f5}
#uf-apk{display:flex;flex-wrap:wrap;gap:8px}#uf-apk .uf-b{height:34px}
#uf-apl label{display:flex;align-items:center;gap:8px;font-size:12px;color:#b3bac9}
#uf-apx{position:absolute;top:16px;left:16px}
#uf-apm{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);font-size:12px;color:#9196a1;background:#16203a;border:1px solid #f5f5f51f;border-radius:16px;padding:6px 12px;white-space:nowrap}
#uf-apm:empty{display:none}
@media (max-width:820px){#uf-ap.on{flex-direction:column}#uf-apl{width:auto;border-left:0;border-top:1px solid #f5f5f514;max-height:42vh}}
/* ---------- Tema do user flow: neutro e escuro, com a fonte do projeto. Para seguir o DS do app, troque só estas variáveis ---------- */
#uf,#uf-ap{--uf-bg:#111318;--uf-pn:#171a21;--uf-card:#20242d;--uf-pri:#7c5cff;--uf-pri-txt:#a08cff;--uf-txt:#f5f5f5;--uf-lab:#9196a1;--uf-hint:#8996b4;--uf-w12:#f5f5f51f;--uf-ln:#f5f5f529;--uf-tit:var(--titulo,var(--fonte,system-ui)),system-ui,sans-serif;
  -webkit-font-smoothing:antialiased}
#uf-top h1,.uf-ln h2,#uf-ph h2,.uf-sec h3,.uf-cg h3,.uf-cnh h4,#uf-apl h2{font-family:var(--uf-tit);font-weight:500;letter-spacing:0}
#uf-top h1{font-size:20px;line-height:1.1}
.uf-ln h2{font-size:28px;line-height:1.1}
#uf-ph h2{font-size:20px;line-height:1.1}
.uf-sec h3,.uf-cg h3{font-size:20px;line-height:1.1}
.uf-cnh h4{font-size:16px;line-height:1.1}
#uf-apl h2{font-size:24px;line-height:1.1}
/* Button: Secondary Small 32, pílula, surface/container + borda, system-ui SemiBold 12; Primary = primária com rótulo sobre-primária */
.uf-b{height:32px;padding:0 16px;border:0;border-radius:999px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-ln);color:var(--uf-txt);font-size:12px;line-height:16px;font-weight:600;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}
.uf-b:hover{background:#f5f5f529}
.uf-b[aria-pressed=true]{background:var(--uf-txt);color:var(--uf-bg);box-shadow:none}
.uf-b.pri[aria-pressed=true],#uf-apk .uf-b.pri{background:var(--uf-pri);color:var(--uf-bg);box-shadow:none}
.uf-b.pri[aria-pressed=true]:hover{background:var(--uf-pri-txt)}
#uf-apk .uf-b{height:40px;font-size:14px;line-height:20px;font-weight:500}
.uf-i{width:40px;height:40px;border-radius:50%;background:var(--uf-w12);color:var(--uf-txt)}
.uf-i:hover{background:#f5f5f529}
/* Segment Control: trilho pílula surface/container, padding 4; ativo surface/inverse com system-ui Medium 14 content/inverse */
#uf-vw,#uf-top #uf-tg{height:40px;gap:0;padding:4px;border-radius:999px;background:var(--uf-w12);box-shadow:none}
#uf-vw button,#uf-top #uf-tg button{height:32px;padding:0 12px;border-radius:999px;color:var(--uf-lab);font-size:14px;line-height:20px;font-weight:400}
#uf-vw button[aria-pressed=true],#uf-top #uf-tg button[aria-pressed=true]{background:var(--uf-txt);color:var(--uf-bg);font-weight:500}
/* Chips Filter: pílula 32, surface/container + borda, system-ui Medium 14; selecionado content/pure com texto content/inverse */
.uf-cp{height:32px;padding:6px 12px;border:0;border-radius:999px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-w12);color:var(--uf-txt);font-size:14px;line-height:20px;font-weight:500;letter-spacing:0;text-transform:none}
.uf-cp:hover{box-shadow:inset 0 0 0 1px var(--uf-ln)}
.uf-cp[aria-pressed=true]{background:var(--uf-txt);color:var(--uf-bg);box-shadow:none}
.uf-cp small{color:inherit;opacity:.6;font-size:12px}
/* Campo de busca (Input ): raio 16, surface/container, borda surface/border */
#uf-busca{height:44px;margin:4px 12px 10px;border:0;border-radius:16px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-ln);padding:0 16px;font-size:14px;color:var(--uf-txt)}
#uf-busca:focus{outline:0;box-shadow:inset 0 0 0 1px var(--uf-txt)}
#uf-busca::placeholder{color:var(--uf-lab)}
#uf-apl select{height:44px;border:0;border-radius:16px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-ln);padding:0 14px;color:var(--uf-txt)}
/* rótulos em caixa alta viram legenda (system-ui Medium 12) */
#uf-sh b,#uf-ph small,#uf-apl small.k,#uf-sai summary{font-size:12px;line-height:16px;letter-spacing:0;text-transform:none;font-weight:500;color:var(--uf-hint)}
/* cartões e superfícies */
.uf-cn,.uf-c,#uf-ckm,#uf-mm,#uf-lg,#uf-apm{border-radius:16px}
.uf-cn{background:var(--uf-card);border-color:var(--uf-w12)}
.uf-gp li button.at{background:#7c5cff1f;color:var(--uf-txt)}.uf-gp li button.at em{color:var(--uf-pri-txt)}
.uf-gp li button.vi{color:var(--uf-pri-txt)}
.uf-n .tag,.uf-n .aq{border-radius:999px}
.uf-n .aq{background:var(--uf-pri);color:var(--uf-bg)}
#uf-aps li.at{background:#7c5cff1f}#uf-aps li.at::before{background:var(--uf-pri);color:var(--uf-bg)}
#uf-apbar i{background:var(--uf-pri)}
#uf input[type=checkbox],#uf-ap input[type=checkbox]{accent-color:var(--uf-pri)}
#uf :focus-visible,#uf-ap :focus-visible{outline:2px solid var(--uf-txt);outline-offset:2px}
/* fundo pontilhado atrás do mapa e da apresentação */
#uf-vp{background-color:var(--uf-bg);background-image:radial-gradient(#f5f5f51a 1.1px,transparent 1.2px)}
#uf-ap{background:radial-gradient(60% 50% at 20% 10%,#5c8dff24,transparent 70%),radial-gradient(50% 45% at 80% 0%,#7c5cff2b,transparent 70%),radial-gradient(circle at 1px 1px,#f5f5f514 1px,transparent 0) 0 0/24px 24px,var(--uf-bg)}
/* Botão "Sitemap" fora do user flow: mesmo molde do Configurar protótipo, no canto superior esquerdo */
#uf-sm{position:fixed;left:16px;top:16px;height:44px;padding:0 18px 0 14px;border:0;border-radius:22px;display:flex;align-items:center;gap:8px;font:var(--forte,600) 14px/20px var(--fonte,system-ui),system-ui,sans-serif;white-space:nowrap;background:#fff;color:var(--ink,#111318);z-index:101;cursor:pointer;transition:background .15s,color .15s}
#uf-sm:hover{background:#F7F7F5}
#uf-sm svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#uf-sm:focus-visible{outline:2px solid #0B57D0;outline-offset:2px}
body.uf-on #uf-sm{display:none}
body.m #uf-sm{left:12px;top:10px;width:40px;height:40px;padding:0;justify-content:center;background:#f5f5f51f;color:#f5f5f5;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}
body.m #uf-sm span{display:none}
/* Busca que foca no mapa, Caminho entre duas telas e Rotas com link */
#uf-bres{margin:-4px 12px 8px;font-size:12px;line-height:16px;color:var(--uf-lab);display:flex;flex-direction:column;gap:8px}
#uf-bres[hidden]{display:none}
#uf-bres .rs{display:flex;align-items:center;gap:8px}#uf-bres .rs span{flex:1;min-width:0;color:var(--uf-txt)}
#uf-bres .rs button{flex:none;height:28px;padding:0 12px}
#uf-bres .cs{display:flex;flex-wrap:wrap;gap:6px}
#uf-bres .uf-cp{height:28px;padding:4px 10px;font-size:12px;line-height:16px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#uf-st{display:flex;margin:0 12px 8px;padding:4px;height:40px;border-radius:999px;background:var(--uf-w12);flex:none}
#uf-st button{flex:1;height:32px;padding:0;border:0;border-radius:999px;background:none;color:var(--uf-lab);font-size:13px;line-height:20px;font-weight:400;cursor:pointer}
#uf-st button[aria-pressed=true]{background:var(--uf-txt);color:var(--uf-bg);font-weight:500}
.uf-pane{flex:1;min-height:0;overflow:auto;padding:0 12px 16px;scrollbar-width:thin;scrollbar-color:#f5f5f529 transparent}
.uf-pane[hidden],#uf-ls[hidden]{display:none}
.uf-fm{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:end}
.uf-fm label{grid-column:1/-1;font-size:12px;line-height:16px;color:var(--uf-hint);font-weight:500;margin-top:4px}
.uf-fm input{height:44px;min-width:0;border:0;border-radius:16px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-ln);padding:0 16px;font:inherit;font-size:14px;color:var(--uf-txt)}
.uf-fm input:focus{outline:0;box-shadow:inset 0 0 0 1px var(--uf-txt)}.uf-fm input::placeholder{color:var(--uf-lab)}
.uf-fm #uf-de{grid-column:1/2}.uf-fm #uf-pa{grid-column:1/2}.uf-fm #uf-sw{grid-column:2;grid-row:2/5;align-self:center;width:40px;height:40px}
.uf-fm .uf-ra{grid-column:1/-1}
.uf-ra{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.uf-b.pr{background:var(--uf-pri);color:var(--uf-bg);box-shadow:none}.uf-b.pr:hover{background:var(--uf-pri-txt)}
#uf-pr{margin-top:16px}
#uf-pr .sm{margin:0 0 10px;font-size:13px;line-height:18px;color:var(--uf-lab)}#uf-pr .sm b{color:var(--uf-txt);font-weight:600}
#uf-pr .nv{margin:0;padding:12px 14px;border-radius:16px;background:var(--uf-w12);color:var(--uf-txt);font-size:13px;line-height:18px}
.uf-pl{list-style:none;margin:0;padding:0}
.uf-pl li>button{display:flex;width:100%;gap:10px;align-items:center;padding:6px 8px;border:0;border-radius:10px;background:none;color:var(--uf-txt);font-size:13px;line-height:18px;cursor:pointer;text-align:left}
.uf-pl li>button:hover{background:var(--uf-w12)}
.uf-pl li>button em{flex:none;width:22px;height:22px;border-radius:11px;background:var(--uf-w12);font-style:normal;font-size:11px;line-height:22px;text-align:center;font-weight:600;color:var(--uf-lab)}
.uf-pl li>button span{flex:1;min-width:0}.uf-pl li>button small{color:var(--uf-hint);font-size:11px;flex:none}
.uf-pl li.at>button{background:#7c5cff1f}.uf-pl li.at>button em{background:var(--uf-pri);color:var(--uf-bg)}
.uf-pl li.f>button em{background:#7c5cff33;color:var(--uf-pri-txt)}
.uf-pl .hp{display:block;margin:0 0 0 18px;padding:2px 0 2px 18px;border-left:1px dashed var(--uf-ln);color:var(--uf-hint);font-size:11px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.uf-lkr{display:flex;gap:8px;align-items:center;margin-top:10px}
.uf-lkr input{flex:1;min-width:0;height:36px;border:0;border-radius:12px;background:var(--uf-w12);color:var(--uf-lab);font:inherit;font-size:11px;padding:0 12px}
.uf-sv{display:flex;gap:8px;margin-top:10px}.uf-sv input{flex:1;min-width:0;height:40px;border:0;border-radius:16px;background:var(--uf-w12);box-shadow:inset 0 0 0 1px var(--uf-ln);padding:0 14px;font:inherit;font-size:13px;color:var(--uf-txt)}
.uf-rc{border:1px solid var(--uf-w12);border-radius:16px;background:var(--uf-card);padding:14px 14px 12px;margin:0 0 10px}
.uf-rc h4{margin:0;font-family:var(--uf-tit);font-weight:500;font-size:16px;line-height:1.2;color:var(--uf-txt)}
.uf-rc p{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--uf-lab)}.uf-rc small{display:block;margin-top:4px;font-size:11px;line-height:16px;color:var(--uf-hint)}
.uf-rc .uf-ra{margin-top:10px}.uf-rc .uf-b{height:32px;padding:0 12px}.uf-rc .uf-ra{gap:6px}
.uf-rt{margin:12px 0 8px;font-size:12px;line-height:16px;color:var(--uf-hint);font-weight:500}
#uf.foco .uf-n:not(.fc){opacity:.1}#uf.foco .uf-n.at:not(.fc){opacity:.3}
#uf.foco .uf-n.fc{opacity:1}
#uf.foco .uf-n.fc:not(.vivo) .cd{box-shadow:0 0 0 2px var(--uf-txt),0 6px 20px rgba(0,0,0,.45)}
#uf.foco.fcam .uf-n.fc:not(.vivo) .cd{box-shadow:0 0 0 3px var(--uf-pri-txt),0 6px 20px rgba(0,0,0,.45)}
#uf.foco .uf-ln{opacity:.35}
#uf.foco #uf-sv path:not(.fc){opacity:.04!important}
#uf-sv path.fc{stroke:var(--uf-txt);stroke-width:2.2;opacity:1!important;stroke-dasharray:none;display:inline!important}
#uf.fcam #uf-sv path.fc{stroke:var(--uf-pri-txt);stroke-width:2.8}
#uf-mm i.fc{background:var(--uf-pri-txt)}
.uf-n .sp{position:absolute;right:8px;top:8px;min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:var(--uf-pri);color:var(--uf-bg);font-size:12px;line-height:24px;font-weight:600;text-align:center;box-sizing:border-box}
.uf-n.vivo .sp{display:none}
@media(prefers-reduced-motion:reduce){#uf *,#uf-ap *{transition:none!important}}`;
const IC={proto:'<svg viewBox="0 0 16 16"><rect x="4.5" y="1.5" width="7" height="13" rx="1.8"/></svg>',
  flow:'<svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="4" height="5" rx="1"/><rect x="10.5" y="9" width="4" height="5" rx="1"/><path d="M5.5 4.5h2.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 0 1 1.4"/></svg>',
  side:'<svg viewBox="0 0 16 16"><rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2"/><path d="M6 2.5v11"/></svg>',
  pn:'<svg viewBox="0 0 16 16"><rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2"/><path d="M10 2.5v11"/></svg>',
  x:'<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  ch:'<svg viewBox="0 0 16 16" class="ch" width="14" height="14"><path d="M6 4l4 4-4 4"/></svg>',
  cm:'<svg viewBox="0 0 16 16"><circle cx="3.5" cy="4" r="1.75"/><circle cx="12.5" cy="12" r="1.75"/><path d="M5.25 4h4.25a2.25 2.25 0 0 1 0 4.5h-3a2.25 2.25 0 0 0 0 4.5h4.25"/></svg>',
  play:'<svg viewBox="0 0 16 16"><path d="M5 3.5v9l7-4.5z"/></svg>',
  fd:'<svg viewBox="0 0 16 16" class="fd"><path d="M1.75 4.25a1.5 1.5 0 0 1 1.5-1.5h3l1.5 1.75h5a1.5 1.5 0 0 1 1.5 1.5v6.25a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5z"/></svg>'};
const NW=180,GX=150,GY=110,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const curto=s=>String(s).replace(/^(Button Icon|Button|Input Code Group|Input|Action Buttons|Keyboard|Primary|List Item)\s*[\/"]?\s*/,'').replace(/"$/,'').replace(/^tela toda$/,'automático');
const guarda=(k,v)=>{try{localStorage.setItem('uf-'+k,JSON.stringify(v));}catch{}},le=(k,d)=>{try{const v=localStorage.getItem('uf-'+k);return v==null?d:JSON.parse(v);}catch{return d;}};

function monta(o){
  const T=o.telas,ids=Object.keys(T).map(Number).filter(n=>!isNaN(n)).sort((a,b)=>a-b),[TW,TH]=o.tamanho||[375,812];
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  /* ---------- jornadas ---------- */
  const GR=(o.grupos||[]).map(g=>({...g,L:[]})),outras={id:'outras',nome:o.grupos?'Outras telas':'Todas as telas',L:[]};
  const gDe={};for(const n of ids){const g=GR.find(g=>g.tem(n))||outras;g.L.push(n);gDe[n]=g;}
  if(outras.L.length)GR.push(outras);
  const JN=GR.filter(g=>g.L.length);JN.forEach((g,i)=>g.i=i);
  /* ---------- DOM ---------- */
  const tg=document.createElement('div');tg.id='uf-tg';tg.setAttribute('role','group');tg.setAttribute('aria-label','Visualização');
  tg.innerHTML=`<button data-m="0" aria-pressed="true">${IC.proto}Protótipo</button><button data-m="1" aria-pressed="false">${IC.flow}User flow</button>`;
  const R=document.createElement('div');R.id='uf';R.className='semvolta';R.setAttribute('aria-label','User flow do protótipo');
  R.innerHTML=`<div id="uf-top"><button class="uf-i" id="uf-ab-side" aria-label="Mostrar ou esconder o menu de jornadas" title="Menu de jornadas">${IC.side}</button><h1>${esc(o.nome||'Protótipo')}</h1>
     <div id="uf-vw" role="group" aria-label="Visão"><button data-v="graph" aria-pressed="true">${IC.flow}Graph</button><button data-v="telas" aria-pressed="false"><svg viewBox="0 0 16 16"><rect x="1.75" y="1.75" width="5" height="5" rx="1"/><rect x="9.25" y="1.75" width="5" height="5" rx="1"/><rect x="1.75" y="9.25" width="5" height="5" rx="1"/><rect x="9.25" y="9.25" width="5" height="5" rx="1"/></svg>Telas</button>${o.cenarios&&o.cenarios().length?`<button data-v="caminhos" aria-pressed="false">${IC.cm}Caminhos</button>`:''}</div>
     <nav id="uf-crumb" aria-label="Caminho percorrido"></nav>
     <button class="uf-b" id="uf-es" aria-pressed="true" title="Juntar no mapa as telas que são estados da mesma tela">Agrupar estados</button><button class="uf-b" id="uf-bk" aria-pressed="false">Mostrar voltas</button>
     <div style="position:relative"><button class="uf-b" id="uf-ck" aria-expanded="false" aria-controls="uf-ckm">Checar</button><div id="uf-ckm" hidden><label><input type="checkbox" id="uf-c44"> Áreas de toque menores que 44 px <b id="uf-n44"></b></label><label><input type="checkbox" id="uf-ctx"> Texto 130%</label></div></div><button class="uf-b" id="uf-pc">Ver caminho</button>${o.roda&&o.cenarios&&o.cenarios().length?`<button class="uf-b" id="uf-apb">${IC.play}Apresentar</button>`:''}
     <button class="uf-b pri" id="uf-ab-pn" aria-pressed="true" title="Mostrar ou fechar o protótipo ao lado">${IC.pn}<span>Protótipo ao lado</span></button></div>
   <div id="uf-main">
     <nav id="uf-side" aria-label="Jornadas"><div id="uf-sh"><b>Jornadas</b><button class="uf-i" id="uf-fx-side" aria-label="Recolher o menu" title="Recolher">${IC.side}</button></div>
       <input id="uf-busca" type="search" placeholder="Buscar tela ou fluxo" aria-label="Buscar tela ou fluxo" autocomplete="off"><div id="uf-bres" aria-live="polite" hidden></div>
       <div id="uf-st" role="group" aria-label="Menu do mapa"><button data-p="jn" aria-pressed="true">Jornadas</button><button data-p="cm" aria-pressed="false">Caminho</button><button data-p="rt" aria-pressed="false">Rotas</button></div>
       <div id="uf-ls"></div>
       <div id="uf-pth" class="uf-pane" hidden><div class="uf-fm"><label for="uf-de">De</label><input id="uf-de" list="uf-dl" placeholder="Tela atual" autocomplete="off" aria-label="Tela de origem"><button class="uf-i" id="uf-sw" aria-label="Trocar origem e destino" title="Trocar origem e destino"><svg viewBox="0 0 16 16"><path d="M5 13V3M2.5 5.5L5 3l2.5 2.5M11 3v10M8.5 10.5L11 13l2.5-2.5"/></svg></button><label for="uf-pa">Para</label><input id="uf-pa" list="uf-dl" placeholder="Número ou nome da tela" autocomplete="off" aria-label="Tela de destino"><datalist id="uf-dl"></datalist>
         <div class="uf-ra"><button class="uf-b pr" id="uf-tr">Traçar caminho</button><button class="uf-b" id="uf-ta">Usar tela atual como origem</button></div></div><div id="uf-pr"></div></div>
       <div id="uf-rot" class="uf-pane" hidden></div><div class="uf-rz" data-rz="side" role="separator" aria-orientation="vertical" aria-label="Largura do menu" tabindex="0"></div></nav>
     <div id="uf-cv"><div id="uf-vp"><div id="uf-w"><svg id="uf-sv"></svg></div></div>
       <div id="uf-gr"><div id="uf-chips" role="group" aria-label="Filtrar por jornada"></div><div id="uf-secs"></div></div><div id="uf-cm"></div>
       <div id="uf-dica">Use o protótipo direto na tela em destaque</div>
       <div id="uf-mm" aria-hidden="true"></div>
       <div id="uf-lg"><span style="border-color:#a08cff"></span>seu caminho<span style="border-color:#f5f5f5;margin-left:6px"></span>saídas da tela atual<span style="border-top-style:dashed;margin-left:6px"></span>voltas<span style="border-top-style:dotted;border-color:#8996b4;margin-left:6px"></span>visto num cenário</div>
       <div id="uf-zm"><button class="uf-b" data-z="-" aria-label="Menos zoom">−</button><button class="uf-b" data-z="+" aria-label="Mais zoom">+</button><button class="uf-b" data-z="fit">Ver tudo</button><button class="uf-b" data-z="at">Tela atual</button></div></div>
     <aside id="uf-pn" aria-label="Protótipo"><div class="uf-rz" data-rz="pn" role="separator" aria-orientation="vertical" aria-label="Largura do protótipo" tabindex="0"></div>
       <div id="uf-ph"><div><small>Tela atual</small><h2 id="uf-nm"></h2></div><button class="uf-i" id="uf-fx-pn" aria-label="Fechar o protótipo ao lado" title="Fechar">${IC.x}</button></div>
       <div id="uf-cel"></div><div id="uf-ac"><button class="uf-b" id="uf-vo">Voltar</button><button class="uf-b" id="uf-re">Recomeçar</button></div>
       <details id="uf-sai"><summary>Para onde dá para ir</summary><div class="l"></div></details></aside>
   </div>`;
  document.body.append(R,tg);
  const sm=document.createElement('button');sm.id='uf-sm';sm.type='button';sm.title='Ver o sitemap: o user flow com todas as telas (tecla U)';sm.innerHTML=IC.flow.replace('viewBox','width="20" height="20" viewBox')+'<span>Sitemap</span>';sm.setAttribute('aria-label','Sitemap');document.body.append(sm);sm.onclick=()=>modo(true);
  const $=s=>R.querySelector(s),vp=$('#uf-vp'),w=$('#uf-w'),sv=$('#uf-sv'),mm=$('#uf-mm');
  /* ---------- mapa (Graph): refeito quando liga ou desliga o agrupamento de estados ---------- */
  let RP={},MB={},GI=[],E,ED=[],SAI={},CHEGA={},col={},orfa=new Set(),pos={},WW=0,WH=0,NO={},MI={},mk=1,LB=null,mv=null;
  function grafo(){
    RP={};MB={};const pri={};
    for(const n of ids){const k=UI.est&&o.estadoDe?o.estadoDe(n):null,c=k==null?null:gDe[n].id+'|'+k;RP[n]=c==null?n:(pri[c]??=n);(MB[RP[n]]??=[]).push(n);}
    GI=ids.filter(n=>RP[n]===n);
  /* ---------- ligações: uma por par de telas ---------- */
  E=new Map();
  for(const n0 of ids)for(const l of T[n0].ligas||[]){if(typeof l.para!=='number'||!T[l.para])continue;const n=RP[n0],b=RP[l.para];if(n===b)continue;const k=n+'>'+b;const e=E.get(k)||{a:n,b,el:[],auto:0};if(l.espera)e.auto=l.espera;else e.el.push(curto(l.el));E.set(k,e);}
  // ligações vistas ao gravar os cenários (Caminhos): ligam telas que o Figma deixou sem ligação
  for(const P of Object.values(Object.assign({},window.UF_CAMINHOS||{},le('caminhos',{}))))for(let i=1;i<(P||[]).length;i++){const a0=P[i-1],b0=P[i];if(!T[a0]||!T[b0])continue;const n=RP[a0],b=RP[b0];if(n===b)continue;const k=n+'>'+b;if(!E.has(k))E.set(k,{a:n,b,el:['visto num cenário'],auto:0,vs:1});}
  ED=[...E.values()];ED.forEach(e=>{e.el=[...new Set(e.el)];e.txt=(e.el.join(' · ')||'')+(e.auto?(e.el.length?' · ':'')+'auto '+(e.auto/1000)+'s':'');});
  SAI={};CHEGA={};GI.forEach(n=>{SAI[n]=[];CHEGA[n]=[];});ED.forEach(e=>{SAI[e.a].push(e);CHEGA[e.b].push(e);});
  /* ---------- camadas dentro de cada jornada: colunas pela distância desde a entrada da jornada ---------- */
  col={};orfa=new Set();pos={};let topo=0,maxX=0;
  const alt=n=>{const t=T[n];return Math.round(NW*Math.min(TH,t.folha?t.h:Math.min(t.h,TH))/t.w);};
  for(const g of JN){
    g.GL=[...new Set(g.L.map(n=>RP[n]))];
    const em=new Set(g.GL),sai=n=>SAI[n].filter(e=>em.has(e.b)),chega=n=>CHEGA[n].filter(e=>em.has(e.a));
    const bfs=(r,c)=>{const q=[r];col[r]=c;while(q.length){const a=q.shift();for(const e of sai(a))if(col[e.b]===undefined){col[e.b]=col[a]+1;q.push(e.b);}}};
    // entradas: a tela inicial, as que recebem ligação de outra jornada, ou a de menor número
    const ent=g.GL.filter(n=>n===RP[o.inicio]||(CHEGA[n].some(e=>!em.has(e.a))&&!chega(n).length));
    bfs(em.has(RP[o.inicio])?RP[o.inicio]:ent[0]??g.GL[0],0);ent.forEach(n=>{if(col[n]===undefined)bfs(n,0);});
    for(;;){const r=g.GL.filter(n=>col[n]===undefined);if(!r.length)break;const n=r[0];orfa.add(n);
      const ant=g.GL.filter(m=>m<n&&col[m]!==undefined).sort((a,b)=>b-a)[0];
      const alvo=sai(n).filter(e=>col[e.b]!==undefined).map(e=>col[e.b]-1);
      bfs(n,ant!==undefined?col[ant]:alvo.length?Math.max(0,Math.min(...alvo)):0);}
    const cols={};g.GL.forEach(n=>(cols[col[n]]??=[]).push(n));
    const C=Object.keys(cols).map(Number).sort((a,b)=>a-b),row={};
    for(let it=0;it<3;it++)for(const c of C){const bc=n=>{const p=chega(n).filter(e=>row[e.a]!==undefined&&col[e.a]<c);return p.length?p.reduce((s,e)=>s+row[e.a],0)/p.length:(row[n]??1e3+n);};
      cols[c].sort((x,y)=>(T[x].folha?1:0)-(T[y].folha?1:0)||bc(x)-bc(y)||x-y);cols[c].forEach((n,i)=>row[n]=i);}
    // coluna com muitas telas (estados da mesma tela) quebra em colunas vizinhas, até 5 telas em cada
    const y0=84;let fundo=y0,dir=0,cx=0;
    for(const c of C){const L=cols[c],pp=Math.ceil(L.length/5);for(let j=0;j<pp;j++){let y=y0;const X=40+cx*(NW+GX);
      for(const n of L.slice(j*5,j*5+5)){col[n]=cx;pos[n]={x:X,y,h:alt(n)};y+=alt(n)+GY+20;}dir=Math.max(dir,X+NW);fundo=Math.max(fundo,y);cx++;}}
    g.box={w:Math.max(dir+40,560),h:fundo-GY+40};
  }
  // jornadas em prateleiras: da esquerda para a direita, na ordem, quebrando a linha perto de uma proporção de tela larga
  {const area=JN.reduce((a,g)=>a+g.box.w*g.box.h,0),lim=Math.max(...JN.map(g=>g.box.w),Math.sqrt(area*1.9));let x=20,y=20,alto=0;
   for(const g of JN){if(x>20&&x+g.box.w>lim+20){x=20;y+=alto+80;alto=0;}g.box.x=x;g.box.y=y;x+=g.box.w+80;alto=Math.max(alto,g.box.h);maxX=Math.max(maxX,x);
     for(const n of g.GL){pos[n].x+=g.box.x;pos[n].y+=g.box.y;}}
   topo=y+alto+60;}
  WW=maxX;WH=topo;
  w.querySelectorAll('.uf-ln,.uf-n,.uf-lbs').forEach(x=>x.remove());sv.replaceChildren();mm.replaceChildren();
  sv.setAttribute('width',WW);sv.setAttribute('height',WH);w.style.width=WW+'px';w.style.height=WH+'px';
  for(const g of JN){const d=document.createElement('div');d.className='uf-ln';Object.assign(d.style,{left:g.box.x+'px',top:g.box.y+'px',width:g.box.w+'px',height:g.box.h+'px'});d.innerHTML=`<h2>${esc(g.nome)}<small>${g.L.length} telas${g.GL.length<g.L.length?' · '+g.GL.length+' no mapa':''}</small></h2>`;w.append(d);g.el=d;}
  NO={};
  for(const n of GI){const nE=(MB[n]||[]).length-1;const t=T[n],p=pos[n],d=document.createElement('div');d.className='uf-n'+(t.folha?' fl':'');d.tabIndex=0;d.setAttribute('role','button');d.style.left=p.x+'px';d.style.top=(p.y-20)+'px';
    d.setAttribute('aria-label','Abrir tela '+n+': '+t.nome);
    d.innerHTML=`<div class="tt"><b>${n}</b>${esc(t.nome)}</div><div class="cd" style="height:${p.h}px">${t.img?`<img alt="" loading="lazy" decoding="async" src="${t.img}">`:`<div style="display:grid;place-content:center;height:100%;padding:16px;text-align:center;color:#9196a1;font-size:14px;line-height:20px">${esc(t.nome)}</div>`}${nE>0?`<span class="tag" title="Estados agrupados: ${(MB[n]||[]).join(', ')}">+${nE} estado${nE>1?'s':''}</span>`:t.folha?'<span class="tag">folha</span>':orfa.has(n)?'<span class="tag" title="Nenhuma ligação do Figma chega a esta tela">sem origem</span>':''}</div><span class="aq">Você está aqui</span>`;
    d.addEventListener('click',e=>{if(arrastou||e.target.closest('.uf-n.vivo .cd'))return;o.abre(n);});
    d.addEventListener('keydown',e=>{if(e.target!==d)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();o.abre(n);}});
    w.append(d);NO[n]=d;}
  const NS='http://www.w3.org/2000/svg',mid=p=>p.y+Math.min(p.h,300)/2;
  for(const e of ED){const a=pos[e.a],b=pos[e.b],p=document.createElementNS(NS,'path');let d,mx,my,k='';
    const mesma=gDe[e.a]===gDe[e.b];
    if(!mesma){k='x';const dn=b.y>a.y,sx=a.x+NW/2,sy=dn?a.y+a.h:a.y-22,ex=b.x+NW/2,ey=dn?b.y-22:b.y+b.h,dy=(ey-sy)/2;d=`M${sx} ${sy}C${sx} ${sy+dy} ${ex} ${ey-dy} ${ex} ${ey}`;mx=(sx+ex)/2;my=(sy+ey)/2;}
    else if(col[e.b]>col[e.a]){const sx=a.x+NW,sy=mid(a),ex=b.x,ey=mid(b),dx=Math.max(50,(ex-sx)/2);d=`M${sx} ${sy}C${sx+dx} ${sy} ${ex-dx} ${ey} ${ex} ${ey}`;mx=(sx+ex)/2;my=(sy+ey)/2;}
    else if(col[e.b]===col[e.a]){const dn=b.y>a.y,x=a.x+NW/2+(dn?-24:24),sy=dn?a.y+a.h:a.y-22,ey=dn?b.y-22:b.y+b.h;d=`M${x} ${sy}L${x} ${ey}`;mx=x;my=(sy+ey)/2;if(!dn)k='bk';}
    else{k='bk';const sx=a.x+NW*.3,sy=a.y-24,ex=b.x+NW*.7,ey=b.y-24,up=Math.min(sy,ey)-50-Math.abs(sx-ex)*.05;d=`M${sx} ${sy}C${sx} ${up} ${ex} ${up} ${ex} ${ey}`;mx=(sx+ex)/2;my=up+12;}
    p.setAttribute('d',d);p.setAttribute('marker-end','url(#uf-ar)');if(k)p.classList.add(k);if(e.vs)p.classList.add('vs');sv.append(p);e.p=p;e.m=[mx,my];e.k=k;}
  const df=document.createElementNS(NS,'defs');df.innerHTML='<marker id="uf-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="#9196a1" stroke="none"/></marker>';sv.prepend(df);
  LB=document.createElement('div');LB.className='uf-lbs';LB.style.cssText='position:absolute;left:0;top:0';w.append(LB);
  // minimapa
  mk=Math.min(180/WW,150/WH);MI={};for(const n of GI){const i=document.createElement('i'),p=pos[n];Object.assign(i.style,{left:p.x*mk+'px',top:p.y*mk+'px',width:Math.max(2,NW*mk)+'px',height:Math.max(2,p.h*mk)+'px'});mm.append(i);MI[n]=i;}
  mv=document.createElement('b');mm.append(mv);
  }
  const UI=Object.assign({vw:'graph',est:true,chk:false,txt:false,side:true,sw:264,pn:true,pw:Math.round(Math.min(640,Math.max(420,innerWidth*.36)))},le('ui',{}));
  grafo();
  /* ---------- menu de jornadas ---------- */
  const abertas=new Set(le('abertas',[]));const LI={},GB={};
  $('#uf-ls').innerHTML=JN.map(g=>`<div class="uf-gp${abertas.has(g.id)?' ab':''}" data-g="${esc(g.id)}"><button aria-expanded="${abertas.has(g.id)}">${IC.ch}${IC.fd}<span>${esc(g.nome)}</span><small>${g.L.length}</small></button>
    <ul>${g.L.map(n=>`<li data-n="${n}"><button data-n="${n}"><em>${n}</em><span>${esc(T[n].nome)}</span></button></li>`).join('')}</ul></div>`).join('');
  JN.forEach(g=>{GB[g.id]=$(`.uf-gp[data-g="${CSS.escape?CSS.escape(g.id):g.id}"]`);});
  R.querySelectorAll('#uf-ls li').forEach(li=>LI[li.dataset.n]=li.firstChild);
  $('#uf-ls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.n){const n=+b.dataset.n;o.abre(n);return;}
    const gp=b.parentNode,g=JN.find(x=>x.id===gp.dataset.g),ab=!gp.classList.contains('ab');
    gp.classList.toggle('ab',ab);b.setAttribute('aria-expanded',ab);ab?abertas.add(g.id):abertas.delete(g.id);guarda('abertas',[...abertas]);if(ab){if(UI.vw==='telas'){filtra(null);SEC[g.id].scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});}else enquadra(g.L,450,.8);}});
  $('#uf-busca').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    for(const g of JN){let tem=0;for(const n of g.L){const ok=!q||casaQ(q.split(/\s+/),n+' '+T[n].nome+' '+gDe[n].nome);LI[n].parentNode.classList.toggle('x',!ok);CARD[n].classList.toggle('x',!ok);tem+=ok;}SEC[g.id].dataset.vazia=tem?'0':'1';SEC[g.id].classList.toggle('x',!tem||!!filtro&&g.id!==filtro);
      GB[g.id].style.display=tem?'':'none';GB[g.id].classList.toggle('ab',q?true:abertas.has(g.id));}});
  /* ---------- visão Telas: grade de todas as telas por jornada ---------- */
  const CARD={},SEC={};let filtro=null;
  $('#uf-chips').innerHTML=`<button class="uf-cp" data-f="" aria-pressed="true">Todas<small>${ids.length}</small></button>`+JN.map(g=>`<button class="uf-cp" data-f="${esc(g.id)}" aria-pressed="false">${esc(g.nome)}<small>${g.L.length}</small></button>`).join('');
  $('#uf-secs').innerHTML=JN.map(g=>`<section class="uf-sec" data-g="${esc(g.id)}"><h3>${esc(g.nome)}<small>${g.L.length} telas</small></h3><div class="uf-gd">${g.L.map(n=>`<button class="uf-c" data-n="${n}" aria-label="Abrir tela ${n}: ${esc(T[n].nome)}"><div class="im">${T[n].img?`<img alt="" loading="lazy" decoding="async" src="${T[n].img}">`:''}</div><p><b>${n}</b>${esc(T[n].nome)}</p></button>`).join('')}</div></section>`).join('');
  R.querySelectorAll('.uf-c').forEach(c=>CARD[c.dataset.n]=c);R.querySelectorAll('.uf-sec').forEach(x=>SEC[x.dataset.g]=x);
  $('#uf-secs').addEventListener('click',e=>{const c=e.target.closest('.uf-c');if(!c||e.target.closest('.uf-c.vivo .im'))return;o.abre(+c.dataset.n);});
  const filtra=f=>{filtro=f||null;R.querySelectorAll('.uf-cp').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.f||null)===filtro));JN.forEach(g=>SEC[g.id].classList.toggle('x',!!filtro&&g.id!==filtro||SEC[g.id].dataset.vazia==='1'));$('#uf-gr').scrollTop=0;};
  $('#uf-chips').addEventListener('click',e=>{const b=e.target.closest('.uf-cp');if(b)filtra(b.dataset.f);});
  /* ---------- câmera ---------- */
  let s=.6,tx=0,ty=0,anim=0;
  const ap=()=>{w.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;const gg=24*s;vp.style.backgroundSize=gg+'px '+gg+'px';vp.style.backgroundPosition=tx+'px '+ty+'px';
    const r=vp.getBoundingClientRect();Object.assign(mv.style,{left:-tx/s*mk+'px',top:-ty/s*mk+'px',width:r.width/s*mk+'px',height:r.height/s*mk+'px'});if(vivo)o.escala(kv,kv*s);};
  const vai=(ns,nx,ny,ms=480)=>{cancelAnimationFrame(anim);if(RM||!ms){s=ns;tx=nx;ty=ny;return ap();}const s0=s,x0=tx,y0=ty,t0=performance.now();
    const f=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);s=s0+(ns-s0)*e;tx=x0+(nx-x0)*e;ty=y0+(ny-y0)*e;ap();if(k<1)anim=requestAnimationFrame(f);};anim=requestAnimationFrame(f);};
  const enquadra=(L0,ms,max=1)=>{const L=[...new Set(L0.map(n=>RP[n]??n))].filter(n=>pos[n]);if(!L.length)return;const r=vp.getBoundingClientRect(),x0=Math.min(...L.map(n=>pos[n].x))-60,y0=Math.min(...L.map(n=>pos[n].y))-110,x1=Math.max(...L.map(n=>pos[n].x+NW))+60,y1=Math.max(...L.map(n=>pos[n].y+pos[n].h))+70;
    const ns=Math.max(.06,Math.min(max,r.width/(x1-x0),r.height/(y1-y0)));vai(ns,(r.width-(x1-x0)*ns)/2-x0*ns,(r.height-(y1-y0)*ns)/2-y0*ns,ms);};
  const centra=(n0,ms)=>{const n=RP[n0]??n0,r=vp.getBoundingClientRect(),p=pos[n];if(!p)return;const hh=vivo?(TH+24)*kv:Math.min(p.h,400);let ns=Math.max(s,vivo?Math.min(1.25,(r.height-120)/hh):.55);ns=Math.min(ns,1.6);vai(ns,r.width/2-(p.x+NW/2)*ns,r.height/2-(p.y+hh/2)*ns,ms);};
  const zoom=(f,cx,cy)=>{const r=vp.getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const ns=Math.min(2.5,Math.max(.05,s*f));tx=cx-(cx-tx)*ns/s;ty=cy-(cy-ty)*ns/s;s=ns;ap();};
  const noCel=e=>vivo&&e.target.closest&&e.target.closest('.uf-n.vivo .cd');
  vp.addEventListener('wheel',e=>{if(noCel(e)&&!e.ctrlKey&&!e.metaKey)return;e.preventDefault();cancelAnimationFrame(anim);const r=vp.getBoundingClientRect();
    if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);
    else if(e.deltaMode===0&&(Math.abs(e.deltaX)>0||e.deltaY%1!==0||Math.abs(e.deltaY)<40)){tx-=e.deltaX;ty-=e.deltaY;ap();}
    else zoom(Math.exp(-e.deltaY*.0018),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  const pts=new Map();let arrastou=false,pd=0,mov=0;
  vp.addEventListener('pointerdown',e=>{if(noCel(e))return;pts.set(e.pointerId,[e.clientX,e.clientY]);mov=0;arrastou=false;pd=0;cancelAnimationFrame(anim);});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const q=pts.get(e.pointerId);
    if(pts.size===1){const dx=e.clientX-q[0],dy=e.clientY-q[1];mov+=Math.abs(dx)+Math.abs(dy);if(mov>5){arrastou=true;vp.classList.add('g');tx+=dx;ty+=dy;ap();}}
    else{pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=vp.getBoundingClientRect();if(pd)zoom(d/pd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pd=d;arrastou=true;}
    pts.set(e.pointerId,[e.clientX,e.clientY]);});
  const solta=e=>{pts.delete(e.pointerId);vp.classList.remove('g');setTimeout(()=>{if(!pts.size)arrastou=false;},0);};
  addEventListener('pointerup',solta);addEventListener('pointercancel',solta);
  mm.addEventListener('click',e=>{const r=mm.getBoundingClientRect(),v=vp.getBoundingClientRect();vai(s,v.width/2-(e.clientX-r.left)/mk*s,v.height/2-(e.clientY-r.top)/mk*s,300);});
  $('#uf-zm').addEventListener('click',e=>{const z=e.target.closest('button')?.dataset.z;if(z==='+')zoom(1.25);else if(z==='-')zoom(.8);else if(z==='fit')enquadra(ids,450,.7);else if(z==='at')centra(o.atual(),450);});
  $('#uf-bk').onclick=e=>{const on=R.classList.toggle('semvolta');e.currentTarget.setAttribute('aria-pressed',!on);};
  $('#uf-es').onclick=()=>{UI.est=!UI.est;guarda('ui',UI);$('#uf-es').setAttribute('aria-pressed',UI.est);const v=!!vivo;tira();grafo();ultimo=null;if(v||!UI.pn)lugarCel();ap();marca();};
  $('#uf-ck').onclick=e=>{const m=$('#uf-ckm'),ab=m.hidden;m.hidden=!ab;e.currentTarget.setAttribute('aria-expanded',ab);};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#uf-ck,#uf-ckm'))$('#uf-ckm').hidden=true;});
  const tela=()=>o.celular.querySelector('#screen')||o.celular;
  function checa(){const sc=tela();sc.querySelectorAll('[data-uf44]').forEach(x=>x.removeAttribute('data-uf44'));
    sc.querySelectorAll('[data-uftx]').forEach(x=>{x.style.fontSize=x.dataset.uftx;x.removeAttribute('data-uftx');});
    if(UI.txt){const L=[...sc.querySelectorAll('*')].filter(x=>[...x.childNodes].some(c=>c.nodeType===3&&c.textContent.trim()));L.forEach(x=>{const f=parseFloat(getComputedStyle(x).fontSize);x.dataset.uftx=x.style.fontSize||'';x.style.fontSize=f*1.3+'px';});}
    let n=0;if(UI.chk){const k=sc.getBoundingClientRect().width/TW||1;sc.querySelectorAll('button,a,input,textarea,select,[data-a],[role=button],[onclick]').forEach(x=>{if(x.closest('[inert]'))return;const r=x.getBoundingClientRect();if(!r.width||!r.height)return;const w2=r.width/k,h2=r.height/k;if(w2<44-.5||h2<44-.5){x.setAttribute('data-uf44','');n++;}});}
    $('#uf-n44').textContent=UI.chk?n:'';$('#uf-ck').classList.toggle('on',UI.chk||UI.txt);$('#uf-ck').textContent=UI.chk?'Checar · '+n:'Checar';}
  $('#uf-c44').checked=UI.chk;$('#uf-ctx').checked=UI.txt;
  $('#uf-c44').onchange=e=>{UI.chk=e.target.checked;guarda('ui',UI);checa();};$('#uf-ctx').onchange=e=>{UI.txt=e.target.checked;guarda('ui',UI);checa();};
  let ckT=0;const reChecar=()=>{if(!ligado||!(UI.chk||UI.txt))return;clearTimeout(ckT);ckT=setTimeout(checa,350);};
  $('#uf-pc').onclick=()=>enquadra([...new Set(o.caminho())].filter(n=>pos[n]),500,.9);
  $('#uf-vo').onclick=()=>o.volta();$('#uf-re').onclick=()=>o.recomeca();
  /* ---------- menu, painel e redimensionar ---------- */
  const aplicaUI=()=>{R.classList.toggle('semside',!UI.side);R.classList.toggle('sempn',!UI.pn);R.classList.toggle('telas',UI.vw==='telas');R.classList.toggle('cms',UI.vw==='caminhos');R.querySelectorAll('#uf-vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===UI.vw));R.style.setProperty('--sw',UI.sw+'px');R.style.setProperty('--pw',UI.pw+'px');
    $('#uf-ab-pn').setAttribute('aria-pressed',UI.pn);$('#uf-ab-side').setAttribute('aria-pressed',UI.side);guarda('ui',UI);};
  const lugarCel=()=>{if(!ligado||AS.on)return;if(UI.pn)noPainel();else if(UI.vw==='telas')naGrade();else noMapa();};
  $('#uf-vw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===UI.vw)return;UI.vw=b.dataset.v;aplicaUI();lugarCel();if(UI.vw==='caminhos')desenhaCm();else if(UI.vw==='graph'){ap();if(UI.pn)centra(o.atual(),0);}else{const c=CARD[o.atual()];c?.scrollIntoView({block:'center'});}});
  $('#uf-ab-side').onclick=()=>{UI.side=!UI.side;aplicaUI();ap();};$('#uf-fx-side').onclick=()=>{UI.side=false;aplicaUI();ap();};
  $('#uf-ab-pn').onclick=()=>{UI.pn=!UI.pn;aplicaUI();lugarCel();};$('#uf-fx-pn').onclick=()=>{UI.pn=false;aplicaUI();lugarCel();};
  R.querySelectorAll('.uf-rz').forEach(h=>{const qual=h.dataset.rz;
    const limite=v=>qual==='side'?Math.max(200,Math.min(440,v)):Math.max(340,Math.min(Math.round(innerWidth*.7),v));
    h.addEventListener('pointerdown',e=>{e.preventDefault();h.setPointerCapture(e.pointerId);h.classList.add('g');document.body.classList.add('uf-rzg');const x0=e.clientX,v0=qual==='side'?UI.sw:UI.pw;
      const m=ev=>{const d=ev.clientX-x0;if(qual==='side')UI.sw=limite(v0+d);else UI.pw=limite(v0-d);R.style.setProperty(qual==='side'?'--sw':'--pw',(qual==='side'?UI.sw:UI.pw)+'px');if(qual==='pn')celular();};
      const f=()=>{h.classList.remove('g');document.body.classList.remove('uf-rzg');h.removeEventListener('pointermove',m);h.removeEventListener('pointerup',f);h.removeEventListener('pointercancel',f);aplicaUI();celular();ap();};
      h.addEventListener('pointermove',m);h.addEventListener('pointerup',f);h.addEventListener('pointercancel',f);});
    h.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?-24:e.key==='ArrowRight'?24:0;if(!d)return;e.preventDefault();if(qual==='side')UI.sw=limite(UI.sw+d);else UI.pw=limite(UI.pw-d);aplicaUI();celular();ap();});
    h.addEventListener('dblclick',()=>{if(qual==='pn'){UI.pw=Math.round(Math.min(640,Math.max(420,innerWidth*.36)));aplicaUI();celular();}});});
  /* ---------- celular: no painel ou dentro do mapa ---------- */
  let vivo=null,vg=null,kv=NW/(TW+24);
  function celular(){if(!ligado||AS.on||!UI.pn||vivo||vg)return;o.escala(.05,.05);const c=$('#uf-cel'),r=c.getBoundingClientRect();const k=Math.max(.2,Math.min((r.width-16)/(TW+24),(r.height-16)/(TH+24),1.2));o.escala(k,k);}
  const tira=()=>{if(vivo){NO[vivo].classList.remove('vivo');vivo=null;}if(vg){CARD[vg].classList.remove('vivo');vg=null;}};
  function noPainel(){if(AS.on)return;tira();$('#uf-cel').append(o.celular);celular();}
  function naGrade(){const n=o.atual(),c=CARD[n];if(!c)return noPainel();if(vg!==n){tira();vg=n;c.classList.add('vivo');c.querySelector('.im').append(o.celular);}
    const k=Math.max(.2,c.offsetWidth/(TW+24));o.escala(k,k);c.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});}
  function noMapa(){const n=RP[o.atual()];if(!NO[n])return noPainel();if(vivo!==n){tira();vivo=n;NO[n].classList.add('vivo');NO[n].querySelector('.cd').append(o.celular);}o.escala(kv,kv*s);centra(n,420);}
  /* ---------- Caminhos: o caminho feliz de cada cenário e os ramos que saem dele ---------- */
  const CEN=o.cenarios?o.cenarios():[],CAM=Object.assign({},window.UF_CAMINHOS||{},le('caminhos',{}));
  let rodando=null,lote=null;const ERR=le('cerros',{});
  const nomeDe=n=>T[n]?T[n].nome:'';
  const ramos=(n,em)=>{const vis=new Set(),L=[];for(const l of T[n]?.ligas||[]){const m=l.para;if(typeof m!=='number'||!T[m]||em.has(m)||vis.has(m))continue;vis.add(m);L.push({m,el:l.espera?'auto '+l.espera/1000+'s':curto(l.el)});}return L;};
  function trilha(c){const P=(rodando?.id===c.id?rodando.cam:CAM[c.id])||[],em=new Set(P),at=o.atual();
    if(!P.length)return `<div class="uf-vz">${o.roda?'Caminho ainda não gravado. Toque em Rodar para gravar.':'Sem caminho gravado.'}</div>`;
    return `<div class="uf-tr">${P.map((n,i)=>{const R0=ramos(n,em),mais=R0.length-3;
      return `${i?`<span class="uf-ar" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span>`:''}<div class="uf-pa${rodando?.id===c.id&&n===at?' at':''}"><button data-n="${n}" aria-label="Abrir tela ${n}: ${esc(nomeDe(n))}"><div class="im">${T[n]?.img?`<img alt="" loading="lazy" decoding="async" src="${T[n].img}">`:''}</div></button><p><b>${n}</b>${esc(nomeDe(n))}</p>
        ${R0.length?`<div class="uf-rm" aria-label="Ramos">${R0.slice(0,3).map(r=>`<button data-n="${r.m}" title="${esc(r.m+' · '+nomeDe(r.m))}">↳ ${r.m} · ${esc(nomeDe(r.m))}<small>${esc(r.el)}</small></button>`).join('')}${mais>0?`<span>+${mais} ramos</span>`:''}</div>`:''}</div>`;}).join('')}</div>`;}
  function cartao(c){const g=CAM[c.id],r=rodando?.id===c.id;
    return `<article class="uf-cn${r?' rod':''}" data-c="${esc(c.id)}"><div class="uf-cnh"><div><h4>${esc(c.l)}</h4>${c.d?`<p>${esc(c.d)}</p>`:''}<div class="st${r?'':ERR[c.id]?' er':g?.length?' ok':''}">${r?`Rodando… ${rodando.cam.length} telas`:ERR[c.id]?`Parou: ${esc(ERR[c.id])}`:g?.length?`${g.length} ${g.length>1?'telas':'tela'} no caminho feliz`:''}</div></div>
      ${o.roda?`<button class="uf-b" data-rodar="${esc(c.id)}">${r?'Parar':'Rodar'}</button><button class="uf-b" data-apr="${esc(c.id)}">Apresentar</button>`:''}</div>${trilha(c)}</article>`;}
  function desenhaCm(){const el=$('#uf-cm');if(!el||!CEN.length)return;const y=el.scrollTop,gs=[...new Set(CEN.map(c=>c.grupo))];
    const tot=CEN.filter(c=>CAM[c.id]?.length).length;
    el.innerHTML=`<div id="uf-cmh"><p><b>Caminhos dos cenários.</b> Cada linha é o caminho feliz de um cenário, tela por tela; embaixo de cada tela, os ramos que saem dela para fora do caminho. ${tot} de ${CEN.length} gravados.</p>${o.roda?`<button class="uf-b" id="uf-gt">${lote?`Parar (${lote.volta?'repetindo devagar ':''}${lote.i+1} de ${lote.L.length})`:'Gravar todos'}</button>`:''}</div>`+
      gs.map(g=>{const L=CEN.filter(c=>c.grupo===g);return `<section class="uf-cg"><h3>${esc(L[0].grupoNome)}<small>${L.length} cenários</small></h3>${L.map(cartao).join('')}</section>`;}).join('');el.scrollTop=y;}
  const atualizaCartao=id=>{const a=$(`.uf-cn[data-c="${window.CSS.escape(id)}"]`),c=CEN.find(x=>x.id===id);if(a&&c){const t=document.createElement('div');t.innerHTML=cartao(c);a.replaceWith(t.firstChild);}};
  function rodar(id,op={}){paraTudo(false);const c=CEN.find(x=>x.id===id);if(!c||!o.roda)return null;
    if(!UI.pn&&!AS.on&&UI.vw==='caminhos'){UI.pn=true;aplicaUI();lugarCel();}
    rodando={id,cam:[]};atualizaCartao(id);
    const ctl=o.roda(id,{get ritmo(){return typeof op.ritmo==='function'?op.ritmo():(op.ritmo||1);},limite:op.limite,aoPasso:op.aoPasso,
      aoTela:n=>{if(!rodando||rodando.id!==id)return;if(rodando.cam.at(-1)!==n)rodando.cam.push(n);if(UI.vw==='caminhos')atualizaCartao(id);op.aoTela?.(n);},
      aoFim:(ok,erro,cam)=>{if(erro!=='parado'){if(ok)delete ERR[id];else ERR[id]=erro;guarda('cerros',ERR);}if(rodando?.ctl===ctl){if(cam.length&&(ok||!CAM[id]?.length)){CAM[id]=cam;guarda('caminhos',CAM);}rodando=null;}
        if(UI.vw==='caminhos')atualizaCartao(id);op.aoFim?.(ok,erro,cam);}});
    rodando.ctl=ctl;return ctl;}
  function paraTudo(eLote=true){if(rodando){const r=rodando;rodando=null;r.ctl?.para();atualizaCartao(r.id);}if(eLote&&lote){lote=null;desenhaCm();}}
  function gravaTodos(){if(lote){paraTudo();return;}lote={L:CEN.map(c=>c.id),i:0,falhas:[],volta:false};const vai=()=>{if(!lote)return;
      // no fim, tenta de novo no ritmo normal os que pararam no rápido
      if(lote.i>=lote.L.length){if(lote.falhas.length&&!lote.volta){lote.L=lote.falhas;lote.falhas=[];lote.i=0;lote.volta=true;}else{lote=null;desenhaCm();refazMapa();return;}}desenhaCm();
      rodar(lote.L[lote.i],{ritmo:lote.volta?1:3,limite:lote.volta?90000:45000,aoFim:(ok,erro)=>{if(!lote||erro==='parado')return;if(!ok)lote.falhas.push(lote.L[lote.i]);lote.i++;setTimeout(vai,300);}});};vai();}
  function refazMapa(){const v=!!vivo;tira();grafo();ultimo=null;if(v||!UI.pn)lugarCel();ap();marca();}
  const cm=$('#uf-cm');
  if(cm)cm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='uf-gt')return gravaTodos();
    if(b.dataset.rodar){const id=b.dataset.rodar;if(rodando?.id===id)paraTudo();else{lote=null;rodar(id);}return;}
    if(b.dataset.apr)return apresenta(b.dataset.apr);
    if(b.dataset.n){paraTudo();o.abre(+b.dataset.n);}});
  /* ---------- Apresentar: o celular grande, o cenário tocando sozinho e os passos ao lado ---------- */
  const AS={on:false,id:null,ctl:null,ritmo:1,pausa:false,i:0,tot:0,cam:[]};
  const AP=document.createElement('div');AP.id='uf-ap';AP.setAttribute('role','dialog');AP.setAttribute('aria-modal','true');AP.setAttribute('aria-label','Apresentar cenário');
  if(o.roda&&CEN.length){
    const gs=[...new Set(CEN.map(c=>c.grupo))];
    AP.innerHTML=`<div id="uf-apc"><button class="uf-b" id="uf-apx">Sair <span style="color:#8996b4">Esc</span></button><div id="uf-apcel"></div><div id="uf-apm" aria-live="polite"></div></div>
      <aside id="uf-apl"><small class="k">Apresentação</small>
        <select id="uf-apsel" aria-label="Cenário">${gs.map(g=>{const L=CEN.filter(c=>c.grupo===g);return `<optgroup label="${esc(L[0].grupoNome)}">${L.map(c=>`<option value="${esc(c.id)}">${esc(c.l)}</option>`).join('')}</optgroup>`;}).join('')}</select>
        <div><h2 id="uf-apt"></h2><p class="d" id="uf-apd"></p></div>
        <div id="uf-apbar"><i></i></div><div id="uf-apn"></div>
        <div id="uf-apk"><button class="uf-b pri" aria-pressed="true" id="uf-app">Pausar</button><button class="uf-b" id="uf-apr">Recomeçar</button><button class="uf-b" id="uf-apnx">Próximo cenário</button></div>
        <label>Ritmo <select id="uf-aprt" style="width:auto"><option value=".6">Devagar</option><option value="1" selected>Normal</option><option value="1.8">Rápido</option></select></label>
        <label><input type="checkbox" id="uf-apem" checked> Emendar o próximo cenário ao terminar</label>
        <ol id="uf-aps" aria-label="Telas do caminho"></ol></aside>`;
    document.body.append(AP);}
  const A$=s=>AP.querySelector(s);
  function apCel(){if(!AS.on)return;const c=A$('#uf-apcel'),r=A$('#uf-apc').getBoundingClientRect();const k=Math.max(.3,Math.min((r.width-80)/(TW+24),(r.height-110)/(TH+24),1.4));o.escala(k,k);c.style.width=(TW+24)*k+'px';c.style.height=(TH+24)*k+'px';}
  function apPassos(){const c=CEN.find(x=>x.id===AS.id);if(!c)return;const P=AS.cam.length?AS.cam:(CAM[AS.id]||[]),at=o.atual(),viu=new Set(AS.cam);
    A$('#uf-aps').innerHTML=P.map(n=>`<li class="${n===at&&AS.cam.length?'at':viu.has(n)?'f':''}">${esc(nomeDe(n)||String(n))}</li>`).join('')||'<li>As telas aparecem aqui conforme o cenário anda.</li>';
    A$('#uf-apbar i').style.width=(AS.tot?Math.min(100,AS.i/AS.tot*100):0)+'%';A$('#uf-apn').textContent=AS.tot?`Passo ${Math.min(AS.i+1,AS.tot)} de ${AS.tot}`:'';
    A$('#uf-aps li.at')?.scrollIntoView({block:'nearest'});}
  function apRoda(id){AS.ctl?.para();AS.id=id;AS.cam=[];AS.i=0;AS.pausa=false;const c=CEN.find(x=>x.id===id);if(!c)return;
    A$('#uf-apsel').value=id;A$('#uf-apt').textContent=c.l;A$('#uf-apd').textContent=c.d||'';A$('#uf-apm').textContent='';A$('#uf-app').textContent='Pausar';A$('#uf-app').setAttribute('aria-pressed','true');AS.tot=c.passos;apPassos();
    AS.ctl=rodar(id,{ritmo:()=>AS.ritmo,aoPasso:(i,t)=>{AS.i=i;AS.tot=t;apPassos();},aoTela:n=>{if(AS.cam.at(-1)!==n)AS.cam.push(n);apPassos();},
      aoFim:(ok,erro)=>{if(!AS.on||AS.id!==id||erro==='parado')return;AS.i=AS.tot;apPassos();AS.ctl=null;
        if(!ok){A$('#uf-apm').textContent='Parou: '+erro;return;}
        const nx=CEN[CEN.findIndex(x=>x.id===id)+1];A$('#uf-apm').textContent=nx&&A$('#uf-apem').checked?'Fim do cenário. Próximo: '+nx.l:'Fim do cenário';
        if(nx&&A$('#uf-apem').checked)setTimeout(()=>{if(AS.on&&AS.id===id&&!AS.ctl)apRoda(nx.id);},2600);}});}
  function apresenta(id){if(!o.roda||!CEN.length)return;if(!ligado)modo(true);lote=null;AS.on=true;AP.classList.add('on');tira();A$('#uf-apcel').append(o.celular);requestAnimationFrame(apCel);
    apRoda(id||CEN[0].id);setTimeout(()=>A$('#uf-app').focus({preventScroll:true}),50);}
  function apSai(){if(!AS.on)return;AS.on=false;AS.ctl?.para();AS.ctl=null;paraTudo();AP.classList.remove('on');o.celular.style.cssText='';if(UI.pn)noPainel();else lugarCel();$('#uf-apb')?.focus({preventScroll:true});}
  if(o.roda&&CEN.length){
    A$('#uf-apx').onclick=apSai;
    A$('#uf-app').onclick=()=>{if(!AS.ctl){apRoda(AS.id);return;}AS.pausa=!AS.pausa;AS.ctl.pausar(AS.pausa);A$('#uf-app').textContent=AS.pausa?'Continuar':'Pausar';A$('#uf-app').setAttribute('aria-pressed',!AS.pausa);};
    A$('#uf-apr').onclick=()=>apRoda(AS.id);
    A$('#uf-apnx').onclick=()=>{const nx=CEN[(CEN.findIndex(x=>x.id===AS.id)+1)%CEN.length];apRoda(nx.id);};
    A$('#uf-apsel').onchange=e=>apRoda(e.target.value);
    A$('#uf-aprt').onchange=e=>{AS.ritmo=+e.target.value;};
    addEventListener('keydown',e=>{if(!AS.on)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();apSai();}else if(e.key===' '&&!/select|input|button/i.test(e.target.tagName)){e.preventDefault();A$('#uf-app').click();}},true);
    addEventListener('resize',()=>{if(AS.on)apCel();});
    $('#uf-apb').onclick=()=>apresenta(rodando?.id||CEN[0].id);}
  /* ---------- Busca que foca no mapa, Caminho entre duas telas e Rotas com link ---------- */
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const nomeTela=n=>n+' · '+(T[n]?.nome||'');
  const rotulo=s=>{const m=String(s).match(/"([^"]+)"/);return m?m[1]:curto(s);};
  const bres=$('#uf-bres'),busca=$('#uf-busca'),paneP=$('#uf-pth'),paneR=$('#uf-rot'),paneJ=$('#uf-ls');
  let FOCO=null,PL=null,painelAt='jn',ultCam=null;
  function aplicaFoco(){
    R.classList.toggle('foco',!!FOCO);R.classList.toggle('fcam',!!FOCO?.cam);
    w.querySelectorAll('.sp,.uf-lb[data-f]').forEach(x=>x.remove());
    for(const n of GI){NO[n].classList.toggle('fc',!!FOCO?.nos.has(n));MI[n]?.classList.toggle('fc',!!FOCO?.nos.has(n));}
    for(const e of ED)e.p.classList.toggle('fc',!!FOCO?.ar.has(e.a+'>'+e.b));
    if(!FOCO?.cam)return;
    FOCO.cam.forEach((n,i)=>{if(FOCO.cam.indexOf(n)!==i)return;const c=NO[n]?.querySelector('.cd');if(c)c.insertAdjacentHTML('beforeend',`<span class="sp">${i+1}</span>`);});
    if(FOCO.cam.length<=16)for(const e of ED){if(!FOCO.ar.has(e.a+'>'+e.b)||!e.txt||LB.querySelector(`[data-e="${e.a}>${e.b}"]`))continue;
      const l=document.createElement('span');l.className='uf-lb pc'+(e.k==='bk'?' bk':'');l.dataset.f='1';l.textContent=e.txt;l.style.left=e.m[0]+'px';l.style.top=e.m[1]+'px';LB.append(l);}
  }
  // L: números de telas; ordem: é um caminho (setas na sequência, telas numeradas); senão, as setas entre as telas achadas
  function defineFoco(L,ordem){
    const seq=[];for(const n of L){const r=RP[n]??n;if(pos[r]&&seq.at(-1)!==r)seq.push(r);}
    const nos=new Set(seq),ar=new Set();
    if(ordem)for(let i=1;i<seq.length;i++)ar.add(seq[i-1]+'>'+seq[i]);else ED.forEach(e=>{if(nos.has(e.a)&&nos.has(e.b))ar.add(e.a+'>'+e.b);});
    FOCO=seq.length?{nos,ar,cam:ordem?seq:null}:null;aplicaFoco();return seq;}
  function limpaFoco(){FOCO=null;aplicaFoco();}
  const noMapa2=(L,max=.9)=>{if(UI.vw==='graph'&&FOCO)enquadra(L,500,max);};
  /* Rotas: as prontas (window.UF_ROTAS, em _uf-rotas.js) e as que a pessoa salva no Caminho. cenario = cenário do painel; de/para = caminho mais curto no mapa */
  const meusRotas=()=>le('rotas',[]);
  const ROT=()=>[...(window.UF_ROTAS||[]),...meusRotas().map(r=>({...r,meu:1}))].filter(r=>r.cenario?CEN.some(c=>c.id===r.cenario):T[r.de]&&T[r.para]);
  const urlBase=()=>location.href.split(/[?#]/)[0];
  const linkRota=r=>urlBase()+'?userflow'+(r.cenario?'&rota='+encodeURIComponent(r.id):'&de='+r.de+'&para='+r.para);
  /* caminho mais curto entre duas telas do Figma, pelas ligações (mais as vistas nos cenários, que pesam um pouco mais) */
  function caminhoEntre(a,b){
    if(!T[a]||!T[b])return null;if(a===b)return{ids:[a],passos:[]};
    const A={};ids.forEach(n=>A[n]=[]);
    for(const n of ids)for(const l of T[n].ligas||[])if(typeof l.para==='number'&&T[l.para]&&l.para!==n)A[n].push({b:l.para,el:l.espera?'automático, '+l.espera/1000+' s':rotulo(l.el),w:1});
    for(const P of Object.values(CAM))for(let i=1;i<(P||[]).length;i++){const x=P[i-1],y=P[i];if(T[x]&&T[y]&&x!==y&&!A[x].some(z=>z.b===y))A[x].push({b:y,el:'visto num cenário',w:1.4});}
    const d={},pv={},fe=new Set();ids.forEach(n=>d[n]=Infinity);d[a]=0;
    for(;;){let u=null;for(const n of ids)if(!fe.has(n)&&d[n]<Infinity&&(u===null||d[n]<d[u]))u=n;if(u===null||u===b)break;fe.add(u);
      for(const e of A[u])if(d[u]+e.w<d[e.b]){d[e.b]=d[u]+e.w;pv[e.b]={a:u,el:e.el};}}
    if(d[b]===Infinity)return null;
    const P=[b],passos=[];for(let n=b;n!==a;){const p=pv[n];passos.unshift(p.el);P.unshift(p.a);n=p.a;}
    return{ids:P,passos};}
  const rotaCam=r=>r.cenario?(CAM[r.cenario]||[]):(caminhoEntre(r.de,r.para)?.ids||[]);
  const dedup=L=>L.filter((n,i)=>L[i-1]!==n);
  /* ---------- menu: Jornadas, Caminho, Rotas ---------- */
  function painel(p){painelAt=p;R.querySelectorAll('#uf-st button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p));
    paneJ.hidden=p!=='jn';paneP.hidden=p!=='cm';paneR.hidden=p!=='rt';if(p==='rt')desenhaRotas();if(p==='cm')preparaCam();}
  $('#uf-st').addEventListener('click',e=>{const b=e.target.closest('button');if(b)painel(b.dataset.p);});
  /* ---------- 1. Busca que foca no mapa ---------- */
  // cada palavra precisa aparecer no texto; palavra longa também vale pela raiz (reservar acha reservada)
  function casaQ(tk,s){s=norm(s);return tk.every(t=>!t||s.includes(t)||(t.length>=6&&s.includes(t.slice(0,t.length-2))));}
  let btm=0;
  function buscaFoco(raw){
    const tk=norm(raw).split(/\s+/).filter(Boolean);
    if(!tk.length){limpaFoco();bres.hidden=true;bres.replaceChildren();return;}
    const casa=s=>casaQ(tk,s);
    const cand=[...CEN.map(c=>({id:c.id,nome:c.l,txt:c.l+' '+(c.d||'')+' '+c.grupoNome,cam:dedup(CAM[c.id]||[]).filter(n=>T[n]),k:'cenário'})),
      ...ROT().filter(r=>!r.cenario).map(r=>({id:'r:'+r.id,nome:r.nome,txt:r.nome+' '+(r.desc||''),cam:dedup(rotaCam(r)),k:'rota'}))].filter(x=>x.cam.length>1);
    const porNome=cand.filter(x=>casa(x.nome)),porTudo=cand.filter(x=>!porNome.includes(x)&&casa(x.txt)),cs=[...porNome,...porTudo].slice(0,5);
    const telas=ids.filter(n=>casa(n+' '+T[n].nome+' '+gDe[n].nome));
    const usaCam=x=>{const seq=defineFoco(x.cam,true);bres.dataset.sel='c:'+x.id;mostra(`Caminho <b>${esc(x.nome)}</b> · ${seq.length} telas`,cs,telas.length,x.id);noMapa2(seq);};
    const usaTelas=()=>{const seq=defineFoco(telas,false);bres.dataset.sel='t';mostra(`<b>${seq.length}</b> ${seq.length===1?'tela':'telas'} no mapa`,cs,0,null);noMapa2(seq,.85);};
    function mostra(msg,L,nt,sel){bres.hidden=false;
      bres.innerHTML=`<div class="rs"><span>${msg}</span><button class="uf-b" data-x="1">Limpar</button></div>`+((L.length>1||nt)?`<div class="cs">${L.map(x=>`<button class="uf-cp" data-c="${esc(x.id)}" aria-pressed="${x.id===sel}" title="${esc(x.k+' · '+x.nome)}">${esc(x.nome)}</button>`).join('')}${nt?`<button class="uf-cp" data-t="1" aria-pressed="false">${nt} ${nt===1?'tela':'telas'} com esse nome</button>`:''}</div>`:'');
      bres.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const x=cs.find(y=>y.id===b.dataset.c);if(x)usaCam(x);});
      const bt=bres.querySelector('[data-t]');if(bt)bt.onclick=usaTelas;}
    bres._cs=cs;
    if(porNome.length)usaCam(porNome[0]);
    else if(telas.length)usaTelas();
    else if(cs.length)usaCam(cs[0]);
    else{limpaFoco();bres.hidden=false;bres.innerHTML=`<div class="rs"><span>Nada encontrado para “${esc(raw.trim())}”.</span></div>`;}
    if(painelAt==='rt')desenhaRotas();}
  busca.addEventListener('input',()=>{clearTimeout(btm);btm=setTimeout(()=>buscaFoco(busca.value),180);});
  busca.addEventListener('keydown',e=>{if(e.key==='Escape'&&(busca.value||FOCO)){e.preventDefault();e.stopPropagation();busca.value='';busca.dispatchEvent(new Event('input',{bubbles:true}));buscaFoco('');}
    else if(e.key==='Enter'&&FOCO){clearTimeout(btm);buscaFoco(busca.value);}});
  bres.addEventListener('click',e=>{if(e.target.closest('[data-x]')){busca.value='';busca.dispatchEvent(new Event('input',{bubbles:true}));buscaFoco('');busca.focus();}});
  /* ---------- 2. Caminho entre duas telas ---------- */
  const de=$('#uf-de'),pa=$('#uf-pa'),pr=$('#uf-pr');
  let preparado=false;
  function preparaCam(){if(preparado)return;preparado=true;$('#uf-dl').innerHTML=ids.map(n=>`<option value="${esc(nomeTela(n))}"></option>`).join('');}
  const quem=v=>{v=String(v||'').trim();if(!v)return null;const m=v.match(/^(\d+)/);if(m&&T[+m[1]])return+m[1];const q=norm(v);return ids.find(n=>norm(T[n].nome)===q)??ids.find(n=>norm(n+' '+T[n].nome).includes(q))??null;};
  const paraCam=()=>{if(PL){clearTimeout(PL.t);PL=null;}};
  function copia(txt,btn,campo){return(async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true;}catch{try{const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();}catch{}}
    const r0=btn.dataset.r0||btn.textContent;btn.dataset.r0=r0;btn.textContent=ok?'Link copiado':'Copie o link ao lado';if(!ok&&campo){campo.focus();campo.select();}setTimeout(()=>{btn.textContent=r0;},2000);})();}
  function lista(P,passos){return `<ol class="uf-pl" aria-label="Telas do caminho">${P.map((n,i)=>`<li data-i="${i}">${i?`<span class="hp">toca em “${esc(passos[i-1]||'o botão')}”</span>`:''}<button data-n="${n}"><em>${i+1}</em><span>${esc(T[n].nome)}</span><small>${n}</small></button></li>`).join('')}</ol>`;}
  function trace(a,b,op={}){
    paraCam();if(UI.vw==='caminhos'){UI.vw='graph';aplicaUI();}
    if(!UI.side){UI.side=true;aplicaUI();ap();}
    painel('cm');de.value=nomeTela(a);pa.value=nomeTela(b);
    busca.value='';bres.hidden=true;bres.replaceChildren();
    const c=caminhoEntre(a,b);ultCam=c?{a,b,...c}:null;
    if(!c){defineFoco([a,b],false);pr.innerHTML=`<p class="nv">Não há caminho de <b>${esc(nomeTela(a))}</b> até <b>${esc(nomeTela(b))}</b> nas ligações do Figma. As duas telas ficam em destaque no mapa.</p>`;noMapa2([a,b],.8);return;}
    const seq=defineFoco(c.ids,true),url=linkRota({de:a,para:b});
    pr.innerHTML=`<p class="sm"><b>${c.ids.length} ${c.ids.length>1?'telas':'tela'}</b>${c.passos.length?`, ${c.passos.length} ${c.passos.length>1?'toques':'toque'}`:''} · de ${esc(nomeTela(a))} até ${esc(nomeTela(b))}</p>${lista(c.ids,c.passos)}
      <div class="uf-ra"><button class="uf-b pr" id="uf-tc">Tocar no celular</button><button class="uf-b" id="uf-lk">Copiar link</button></div>
      <div class="uf-lkr"><input readonly id="uf-lki" value="${esc(url)}" aria-label="Link do caminho"></div>
      <div class="uf-sv"><input id="uf-rn" placeholder="Nome da rota" maxlength="40" aria-label="Nome da rota" value="${esc(T[a].nome+' até '+T[b].nome)}"><button class="uf-b" id="uf-sr">Salvar rota</button></div>`;
    noMapa2(seq,.9);if(op.tocar)tocaCam(c.ids);}
  function marcaPasso(i){paneP.querySelectorAll('.uf-pl li').forEach((li,k)=>{li.classList.toggle('at',k===i);li.classList.toggle('f',k<i);});paneP.querySelector('.uf-pl li.at')?.scrollIntoView({block:'nearest'});}
  /* o celular ao lado toca o caminho sozinho: abre cada tela na ordem, com uma pausa */
  function tocaCam(P){paraCam();if(!UI.pn){UI.pn=true;aplicaUI();lugarCel();}
    const bt=$('#uf-tc');if(bt)bt.textContent='Parar';const st={t:0};PL=st;let i=0;
    const passo=()=>{if(PL!==st)return;o.abre(P[i]);marcaPasso(i);i++;if(i<P.length)st.t=setTimeout(passo,RM?900:1800);else st.t=setTimeout(()=>{if(PL===st){PL=null;const b=$('#uf-tc');if(b)b.textContent='Tocar de novo';}},1800);};passo();}
  paneP.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='uf-tr'){const a=quem(de.value)??o.atual(),z=quem(pa.value);if(z==null){pr.innerHTML=`<p class="nv">Digite o número ou o nome da tela de destino.</p>`;pa.focus();return;}trace(a,z);return;}
    if(b.id==='uf-ta'){de.value=nomeTela(o.atual());return;}
    if(b.id==='uf-sw'){const x=de.value;de.value=pa.value;pa.value=x;return;}
    if(b.id==='uf-tc'){if(PL){paraCam();b.textContent='Tocar no celular';marcaPasso(-1);}else if(ultCam)tocaCam(ultCam.ids);return;}
    if(b.id==='uf-lk')return copia($('#uf-lki').value,b,$('#uf-lki'));
    if(b.id==='uf-sr'&&ultCam){const nome=$('#uf-rn').value.trim()||nomeTela(ultCam.a)+' até '+nomeTela(ultCam.b),L=meusRotas();L.push({id:'u'+Date.now().toString(36),nome,desc:'Caminho salvo',de:ultCam.a,para:ultCam.b});guarda('rotas',L);b.textContent='Rota salva';setTimeout(()=>{b.textContent='Salvar rota';},1600);return;}
    if(b.dataset.n){paraCam();o.abre(+b.dataset.n);}});
  paneP.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#uf-de,#uf-pa'))$('#uf-tr').click();});
  /* ---------- 3. Rotas salvas, cada uma com link ---------- */
  function desenhaRotas(){
    const tk=norm(busca.value).split(/\s+/).filter(Boolean),L=ROT().filter(r=>{const s=norm(r.nome+' '+(r.desc||''));return tk.every(t=>s.includes(t));});
    const card=r=>{const c=r.cenario?CEN.find(x=>x.id===r.cenario):null,cam=dedup(rotaCam(r)).filter(n=>T[n]);
      const meta=c?`${c.passos} passos${cam.length?' · '+cam.length+' telas':''}`:`${cam.length?cam.length+' telas':'sem caminho'} · de ${T[r.de].nome} até ${T[r.para].nome}`;
      return `<article class="uf-rc" data-r="${esc(r.id)}"><h4>${esc(r.nome)}</h4>${r.desc?`<p>${esc(r.desc)}</p>`:''}<small>${esc(meta)}</small>
        <div class="uf-ra"><button class="uf-b pr" data-ac="ap">${c?'Apresentar':'Tocar'}</button><button class="uf-b" data-ac="mapa"${cam.length>1?'':' disabled'}>Ver no mapa</button><button class="uf-b" data-ac="lk">Copiar link</button>${r.meu?`<button class="uf-i" data-ac="del" aria-label="Excluir a rota ${esc(r.nome)}" title="Excluir">${IC.x}</button>`:''}</div></article>`;};
    const prontas=L.filter(r=>!r.meu),minhas=L.filter(r=>r.meu);
    paneR.innerHTML=(prontas.length?`<div class="uf-rt">Rotas prontas</div>${prontas.map(card).join('')}`:'')+(minhas.length?`<div class="uf-rt">Minhas rotas</div>${minhas.map(card).join('')}`:'')
      +(!L.length?`<p class="nv" style="margin:8px 0;padding:12px 14px;border-radius:16px;background:var(--uf-w12);font-size:13px">${tk.length?'Nenhuma rota com esse nome.':'Nenhuma rota ainda. Trace um caminho e toque em Salvar rota.'}</p>`:'')
      +(!minhas.length&&!tk.length?`<p style="font-size:12px;line-height:18px;color:var(--uf-hint);margin:6px 2px">Para criar a sua, trace um caminho entre duas telas e toque em Salvar rota.</p>`:'');}
  paneR.addEventListener('click',e=>{const b=e.target.closest('button[data-ac]');if(!b)return;const id=b.closest('.uf-rc').dataset.r,r=ROT().find(x=>x.id===id);if(!r)return;
    if(b.dataset.ac==='del'){guarda('rotas',meusRotas().filter(x=>x.id!==id));desenhaRotas();return;}
    if(b.dataset.ac==='lk'){const t=document.createElement('input');t.value=linkRota(r);return copia(t.value,b,null);}
    if(b.dataset.ac==='mapa')return mostraRota(r);
    if(b.dataset.ac==='ap')return abreRota(r);});
  function mostraRota(r){if(UI.vw==='caminhos'){UI.vw='graph';aplicaUI();}paraCam();const seq=defineFoco(rotaCam(r),true);bres.dataset.sel='';bres.hidden=false;bres.innerHTML=`<div class="rs"><span>Rota <b>${esc(r.nome)}</b> · ${seq.length} telas</span><button class="uf-b" data-x="1">Limpar</button></div>`;noMapa2(seq);}
  function abreRota(r){if(r.cenario){apresenta(r.cenario);return;}trace(r.de,r.para,{tocar:true});}
  /* link: ?userflow&rota=ID abre a rota direto no modo apresentação; ?userflow&de=N&para=M traça o caminho e toca no celular */
  {const q=new URLSearchParams(location.search),rid=q.get('rota'),a=+q.get('de'),b=+q.get('para');
   if(rid||(a&&b))setTimeout(()=>{if(!ligado)modo(true);const r=rid?ROT().find(x=>x.id===rid):{de:a,para:b};if(r)setTimeout(()=>abreRota(r),500);},700);}
  /* ---------- estado ---------- */
  let ligado=false,ultimo=null;
  function marca(){
    if(!ligado)return;const at=o.atual(),cam=o.caminho().filter(n=>T[n]),vis=new Set(cam),ag=RP[at]??at,cg=cam.map(n=>RP[n]).filter((n,i,a)=>n!==a[i-1]),vg2=new Set(cg),par=new Set();for(let i=1;i<cg.length;i++)par.add(cg[i-1]+'>'+cg[i]);
    const viz=new Set([ag]);(SAI[ag]||[]).forEach(e=>viz.add(e.b));
    for(const n of GI){NO[n].classList.toggle('at',n===ag);NO[n].classList.toggle('vi',vg2.has(n)&&n!==ag);NO[n].classList.toggle('dm',!viz.has(n)&&!vg2.has(n));MI[n].className=n===ag?'at':vg2.has(n)?'vi':'';}
    for(const n of ids){LI[n].classList.toggle('at',n===at);LI[n].classList.toggle('vi',vis.has(n)&&n!==at);CARD[n].classList.toggle('at',n===at);CARD[n].classList.toggle('vi',vis.has(n)&&n!==at);}
    const ga=gDe[at];JN.forEach(g=>{g.el.classList.toggle('at',g===ga);GB[g.id].classList.toggle('at',g===ga);});
    LB.replaceChildren();
    for(const e of ED){const pc=par.has(e.a+'>'+e.b),lg=e.a===ag;e.p.classList.toggle('pc',pc);e.p.classList.toggle('lg',lg&&!pc);e.p.classList.toggle('dm',!pc&&!lg);
      if(lg&&e.txt){const l=document.createElement('span');l.className='uf-lb'+(pc?' pc':'')+(e.k==='bk'?' bk':'');l.dataset.e=e.a+'>'+e.b;l.textContent=e.txt;l.style.left=e.m[0]+'px';l.style.top=e.m[1]+'px';LB.append(l);}}
    if(T[at])$('#uf-nm').textContent=at+' · '+T[at].nome;
    const cr=$('#uf-crumb');cr.replaceChildren();const ult=cam.slice(-8);ult.forEach((n,i)=>{const b=document.createElement('button');b.textContent=T[n].nome;b.title=n+' · '+T[n].nome;b.onclick=()=>centra(n,400);cr.append(b);if(i<ult.length-1){const x=document.createElement('i');x.textContent='›';cr.append(x);}});
    const S=$('#uf-sai .l'),lig=(T[at]?.ligas||[]);S.replaceChildren();
    lig.forEach(l=>{const b=document.createElement('button'),ok=typeof l.para==='number'&&T[l.para],dest=ok?l.para+' · '+T[l.para].nome:l.para==='fecha'?'fecha a folha':l.para==='volta'?'volta':'fora do protótipo';
      b.innerHTML='<em></em><span></span>';b.firstChild.textContent=l.espera?'auto '+l.espera/1000+'s':curto(l.el);b.lastChild.textContent='→ '+dest;
      if(ok)b.onclick=()=>o.abre(l.para);else b.disabled=true;S.append(b);});
    if(!lig.length)S.insertAdjacentHTML('beforeend','<p style="color:#8996b4;margin:0 0 12px">Esta tela não leva a lugar nenhum.</p>');
    reChecar();aplicaFoco();
    if(at!==ultimo){const pri=ultimo===null;ultimo=at;
      if(!UI.pn)lugarCel();else if(UI.vw==='telas')CARD[at]?.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});else centra(at,pri?0:520);
      const li=LI[at];if(li&&UI.side){const gp=li.closest('.uf-gp');if(!gp.classList.contains('ab')){gp.classList.add('ab');abertas.add(gp.dataset.g);guarda('abertas',[...abertas]);}li.scrollIntoView({block:'nearest'});}}
  }
  let casa=null;
  function modo(on){if(on===ligado)return;ligado=on;R.classList.toggle('on',on);document.body.classList.toggle('uf-on',on);
    tg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='1')===on));
    if(on){if(UI.vw==='caminhos'&&!CEN.length)UI.vw='graph';$('#uf-top').insertBefore(tg,$('#uf-vw'));if(UI.vw==='caminhos')desenhaCm();casa={p:o.celular.parentNode,n:o.celular.nextSibling};aplicaUI();$('#uf-es').setAttribute('aria-pressed',UI.est);ultimo=null;ap();if(UI.pn)noPainel();marca();if(UI.vw==='telas')setTimeout(()=>CARD[o.atual()]?.scrollIntoView({block:'center'}),50);}
    else{apSai();paraTudo();const c0=UI.chk,t0=UI.txt;UI.chk=UI.txt=false;checa();UI.chk=c0;UI.txt=t0;tira();document.body.append(tg);casa.p.insertBefore(o.celular,casa.n);o.ajusta();}
    guarda('modo',on);}
  tg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)modo(b.dataset.m==='1');});
  addEventListener('resize',()=>{if(ligado){UI.pw=Math.min(UI.pw,Math.round(innerWidth*.7));aplicaUI();celular();ap();if(vg)naGrade();}});
  addEventListener('keydown',e=>{if(AS.on)return;if(e.key.toLowerCase()==='u'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/input|textarea|select/i.test(e.target.tagName)&&!e.target.isContentEditable)modo(!ligado);},true);
  if(le('modo',false)===true||location.search.includes('userflow'))setTimeout(()=>modo(true));
  return{marca,modo,get ligado(){return ligado;}};
}
window.UserFlow={monta};
})();
