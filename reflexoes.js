/* Reflexões: lê a folha pública do Google indicada em reflexoes-folha.js */
(function(){
var F=String(window.FOLHA_REFLEXOES||''),m=F.match(/\/d\/([\w-]{20,})/),id=m?m[1]:/^[\w-]{20,}$/.test(F)?F:'';
var L=document.getElementById('r-lista'),A=document.getElementById('r-texto'),V=document.getElementById('r-aviso'),S=document.getElementById('r-tema'),TP=document.getElementById('r-topo'),T=[],tt=document.title,feito=false;
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function slug(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'texto'}
function data(s){var d=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return d?+d[3]+' de '+['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][d[2]-1]+' de '+d[1]:''}
function temas(p){return p.temas.split(/[,;]/).map(function(x){return x.trim()}).filter(Boolean)}
function meta(p){return [data(p.data)].concat(temas(p)).filter(Boolean).join(' · ')}
/* *itálico* e endereços; tudo o resto entra como texto simples */
function linha(e,s){s.split(/(https?:\/\/[^\s<>"]+|\*[^*\n]+\*)/).forEach(function(x){if(/^https?:/.test(x)){var f=(x.match(/[.,;:!?)»]+$/)||[''])[0],u=x.slice(0,x.length-f.length),a=E('a','',u);a.href=u;a.target='_blank';a.rel='noopener';e.append(a,f)}else if(/^\*[^*]+\*$/.test(x))e.append(E('em','',x.slice(1,-1)));else e.append(x)})}
function corpo(a,t){t.replace(/\r/g,'').split(/\n\s*\n/).forEach(function(b){b=b.trim();if(!b)return;var e;if(/^#+ /.test(b)&&b.indexOf('\n')<0){e=E('h2');b=b.replace(/^#+ /,'')}else if(/^> ?/.test(b)){e=E('blockquote');b=b.replace(/^> ?/gm,'')}else e=E('p');b.split('\n').forEach(function(x,i){if(i)e.append(document.createElement('br'));linha(e,x)});a.append(e)})}
function resumo(t){t=t.replace(/^[#>]+ ?/gm,'').replace(/\*/g,'').replace(/\s+/g,' ').trim();return t.length<230?t:t.slice(0,220).replace(/\s+\S*$/,'')+'…'}
function lista(){L.textContent='';T.forEach(function(p){if(S.value&&temas(p).indexOf(S.value)<0)return;var l=E('li'),h=E('h2'),a=E('a','',p.titulo);a.href='#'+p.slug;h.append(a);l.append(h);if(meta(p))l.append(E('p','r-me',meta(p)));l.append(E('p','',resumo(p.texto)));L.append(l)})}
function ve(foco){var h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(x){}var i=T.findIndex(function(p){return p.slug===h}),p=T[i];TP.hidden=L.hidden=!!p;A.hidden=!p;document.title=p?p.titulo+' | Pedro Gaspar Amaral':tt;if(!p)return;
A.textContent='';var v=E('p','r-vo'),k=E('a','','← Todas as reflexões');k.href='#';v.append(k);var t=E('h1','',p.titulo);t.tabIndex=-1;A.append(v,t);if(meta(p))A.append(E('p','r-me',meta(p)));corpo(A,p.texto);
if(/^https?:\/\//i.test(p.ligacao)){var q=E('p'),g=E('a','','Ligação relacionada');g.href=p.ligacao;g.target='_blank';g.rel='noopener';q.append(g);A.append(q)}
var n=T[i+1];if(n){var w=E('p','r-se','A seguir: '),y=E('a','',n.titulo);y.href='#'+n.slug;w.append(y);A.append(w)}
if(foco){t.focus({preventScroll:true});scrollTo(0,0)}}
function nada(x){V.textContent=x;V.hidden=!x}
window.reflexoesRecebe=function(d){feito=true;if(!d||d.status==='error'||!d.table){nada('Não foi possível carregar as reflexões. Tente mais tarde.');return}
var H=['titulo','texto','data','temas','ligacao'],K=[/^t[ií]tulo/i,/^texto/i,/^data/i,/^temas/i,/^liga/i],I=K.map(function(r){return d.table.cols.findIndex(function(c){return r.test((c.label||'').trim())})}),u={};
T=d.table.rows.map(function(r){var p={};H.forEach(function(h,j){var c=I[j]<0?null:r.c[I[j]];p[h]=c&&c.v!=null?String(c.v).trim():''});return p}).filter(function(p){return p.titulo&&p.texto}).sort(function(a,b){return a.data<b.data?1:a.data>b.data?-1:0});
T.slice().reverse().forEach(function(p){var s=slug(p.titulo),n=u[s]=(u[s]||0)+1;p.slug=n>1?s+'-'+n:s});
var t=[];T.forEach(function(p){temas(p).forEach(function(x){if(t.indexOf(x)<0)t.push(x)})});S.textContent='';S.append(new Option('Todos os temas',''));t.sort(function(a,b){return a.localeCompare(b,'pt')}).forEach(function(x){S.append(new Option(x,x))});document.querySelector('.r-fi').hidden=t.length<2;
nada(T.length?'':'Ainda não há reflexões publicadas.');lista();ve(false)};
S.onchange=lista;addEventListener('hashchange',function(){ve(true)});
if(!id)nada('Ainda não há reflexões publicadas.');
else{var s=document.createElement('script');s.src='https://docs.google.com/spreadsheets/d/'+id+'/gviz/tq?tqx=responseHandler:reflexoesRecebe&headers=1';s.onerror=function(){window.reflexoesRecebe(null)};setTimeout(function(){if(!feito)nada('Não foi possível carregar as reflexões. Tente mais tarde.')},12000);document.head.append(s)}
})();
