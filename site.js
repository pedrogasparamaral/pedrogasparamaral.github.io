/* menu, modo escuro e impressão */
(function(){
var H=document.documentElement,b=document.querySelector('.bm.modo'),a=document.querySelector('.abre'),m=document.getElementById('menu');
function r(){var t=H.classList.contains('esc')?'Mudar para modo claro':'Mudar para modo escuro';b.setAttribute('aria-label',t);b.title=t}
b.onclick=function(){var e=H.classList.toggle('esc');try{localStorage.setItem('modo',e?'escuro':'claro')}catch(x){}r()};r();
a.onclick=function(){var o=m.classList.toggle('on');a.setAttribute('aria-expanded',o)};
var im=false;addEventListener('beforeprint',function(){im=H.classList.contains('esc');H.classList.remove('esc')});addEventListener('afterprint',function(){if(im)H.classList.add('esc')});
})();
