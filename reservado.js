/* cifra: AES-GCM de 256 bits, com chave derivada da palavra-passe por PBKDF2 */
var Cifra=(function(){
var IT=600000,te=new TextEncoder(),td=new TextDecoder();
function b64(u){var s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function d64(s){s=atob(s);var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function chave(p,sal,it,uso){return crypto.subtle.importKey('raw',te.encode(p.normalize('NFC').trim()),'PBKDF2',false,['deriveKey']).then(function(k){return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:it},k,{name:'AES-GCM',length:256},false,[uso])})}
return {b64:b64,d64:d64,
nome:function(x){return x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[ºª.]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)},
fecha:function(o,p){var sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return chave(p,sal,IT,'encrypt').then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,te.encode(JSON.stringify(o)))}).then(function(c){return JSON.stringify({v:1,it:IT,sal:b64(sal),iv:b64(iv),dados:b64(new Uint8Array(c))})})},
abre:function(t,p){var f=typeof t=='string'?JSON.parse(t):t;if(f.v!==1||!(f.it>=100000&&f.it<=5000000))return Promise.reject(new Error('formato'));return chave(p,d64(f.sal),f.it,'decrypt').then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:d64(f.iv)},k,d64(f.dados))}).then(function(c){return JSON.parse(td.decode(c))})},
/* só deixa passar texto simples formatado */
limpa:function(h){var d=new DOMParser().parseFromString(h,'text/html'),ok=/^(P|H2|H3|UL|OL|LI|B|STRONG|I|EM|U|BR|BLOCKQUOTE|A|SUB|SUP)$/,f=document.createDocumentFragment();
(function anda(de,para){[].forEach.call(de.childNodes,function(n){if(n.nodeType==3){para.append(n.textContent);return}if(n.nodeType!=1||/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|TEMPLATE)$/i.test(n.tagName))return;var t=n.tagName=='DIV'?'P':n.tagName=='H1'?'H2':n.tagName;if(!ok.test(t)){anda(n,para);return}var e=document.createElement(t);if(t=='A'){var u=n.getAttribute('href')||'';if(/^(https?:|mailto:)/i.test(u)||/^[a-z0-9_-]+\.html(#[\w-]*)?$/i.test(u)){e.href=u;e.rel='noopener';if(/^http/i.test(u))e.target='_blank'}}anda(n,e);para.append(e)})})(d.body,f);return f}}
})();
(function(){
var $=function(i){return document.getElementById(i)},urls=[];
function tam(n){return n<1048576?Math.max(1,Math.round(n/1024))+' kB':(n/1048576).toFixed(1).replace('.',',')+' MB'}
function area(){var h=decodeURIComponent(location.hash.slice(1));if(h){$('area').value=h;$('passe').focus()}}
$('entra').addEventListener('submit',function(e){e.preventDefault();var n=Cifra.nome($('area').value),p=$('passe').value,b=this.querySelector('button');if(!n||!p)return;
if(!window.crypto||!crypto.subtle){$('aviso').textContent='Este navegador não consegue abrir a área. Experimente outro, atualizado.';return}
b.disabled=true;$('aviso').textContent='A abrir…';
fetch('areas/'+n+'.json',{cache:'no-cache'}).then(function(r){if(r.status==404)throw new Error('nao');if(!r.ok)throw new Error('rede');return r.json()},function(){throw new Error('rede')}).then(function(f){return Cifra.abre(f,p)}).then(mostra).catch(function(x){$('aviso').textContent=x&&x.message=='rede'?'Não foi possível chegar ao site. Verifique a ligação à Internet.':'O nome da área ou a palavra-passe não estão certos.';$('passe').select()}).then(function(){b.disabled=false})});
function mostra(o){$('aviso').textContent='';$('passe').value='';$('titulo').textContent=o.titulo||'';$('corpo').textContent='';$('corpo').append(Cifra.limpa(o.texto||''));var l=$('lista');l.textContent='';
(o.ficheiros||[]).forEach(function(f){var u=Cifra.d64(f.dados),li=document.createElement('li'),s=document.createElement('span'),m=document.createElement('small'),a=document.createElement('a');s.append(f.nome+' ');m.textContent=tam(u.length);s.append(m);a.className='bt';a.textContent='Descarregar';a.href=URL.createObjectURL(new Blob([u],{type:'application/octet-stream'}));urls.push(a.href);a.download=f.nome;li.append(s,a);l.append(li)});
$('fich').hidden=!(o.ficheiros||[]).length;$('porta').hidden=true;$('dentro').hidden=false;$('titulo').focus()}
function sai(){urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];$('corpo').textContent='';$('lista').textContent='';$('titulo').textContent='';$('dentro').hidden=true;$('porta').hidden=false;$('passe').value='';$('passe').focus()}
$('sai').onclick=sai;addEventListener('pagehide',sai);addEventListener('hashchange',area);area();
})();
