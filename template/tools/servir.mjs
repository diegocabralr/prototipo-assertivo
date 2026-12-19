// Abre o protótipo no computador: node tools/servir.mjs [porta]. Serve só index.html, sem cache.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const f=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../index.html'),porta=+(process.argv[2]||process.env.PORT||4180);
http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});r.end(fs.readFileSync(f));}).listen(porta,'127.0.0.1',()=>console.log('http://localhost:'+porta));
