/* Liga o modo user flow ao rascunho navegável (tools/rascunho.mjs). Usa as mesmas telas (D) e a mesma navegação. */
(function(){
  const destino=n=>{const t=atual(),l=(t.ligas||[]).find(l=>l.para===n&&!l.espera)||(t.ligas||[]).find(l=>l.para===n);if(l)age(l);else comeca(n);};
  const UF=UserFlow.monta({telas:D.telas,inicio:D.ini,nome:D.nome,tamanho:D.tela,altura:D.tela[1],
    atual:()=>atual().n,
    caminho:()=>hist.map(h=>h.n).concat(folha?[folha.t.n]:[]).filter((n,i,a)=>n!==a[i-1]),
    abre:destino,celular:document.getElementById('box'),
    escala:k=>{const c=document.getElementById('cel'),b=document.getElementById('box'),[W,H]=D.tela;c.style.transform='scale('+k+')';b.style.width=(W+24)*k+'px';b.style.height=(H+24)*k+'px';},
    ajusta:cabe,volta:()=>volta(),recomeca:()=>comeca()});
  const m=mostra;mostra=function(){m();UF.marca();};
})();
