/* Big product at the top, then departments. Prices and stock of TechAssured items refresh from the Cardiff store on every visit.
   To add a product: copy a .g link into a department and set data-p to its price in pounds.
   Help: https://shopify.dev/docs/api/ajax/reference/product */
(function(){var D=document,$=function(s,c){return(c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};D.documentElement.classList.remove('nojs');
var I=$$('.it'),B=$$('.tb button'),n=0,x0=null,box=$('.st');
function go(k){if(!I.length)return;n=(k+I.length)%I.length;I.forEach(function(e,i){e.classList.toggle('on',i===n);e.setAttribute('aria-hidden',i!==n)});B.forEach(function(e,i){e.setAttribute('aria-pressed',i===n)});var p=B[n].parentNode;if(p.scrollWidth>p.clientWidth)p.scrollTo({left:B[n].offsetLeft-60,behavior:'smooth'})}
B.forEach(function(b){b.onclick=function(){go(B.indexOf(b))}});$('.scr').addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)});
box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>45)go(n+(d<0?1:-1))});
var T=$$('.dt button'),P=$$('.pn'),phone=matchMedia('(max-width:900px)'),S={};
function fill(p){var s=S[p.dataset.d]=S[p.dataset.d]||{f:'',o:'d',all:false},g=$$('.g',p),lim=phone.matches?6:8,fit=0,box=$('.gr',p);
 if($('select',p))g.sort(function(a,b){var x=parseFloat(a.dataset.p),y=parseFloat(b.dataset.p);if(isNaN(x)||isNaN(y))return isNaN(x)-isNaN(y);return s.o==='a'?x-y:y-x}).forEach(function(a){box.appendChild(a)});
 g.forEach(function(a){var ok=!s.f||a.dataset.f===s.f;if(ok)fit++;a.hidden=!ok||(!s.all&&fit>lim)});var m=$('.more',p);m.hidden=fit<=lim;m.textContent=s.all?'Show fewer':'Show all '+fit}
function dep(d,fo){T.forEach(function(b){var on=b.dataset.d===d;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on){var r=b.parentNode;if(r.scrollWidth>r.clientWidth)r.scrollTo({left:b.offsetLeft-20,behavior:'smooth'});if(fo)b.focus()}});P.forEach(function(p){p.toggleAttribute('data-off',p.dataset.d!==d)})}
T.forEach(function(b,i){b.onclick=function(){dep(b.dataset.d)};b.onkeydown=function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();e.stopPropagation();dep(T[(i+k+T.length)%T.length].dataset.d,1)}}});
P.forEach(function(p){fill(p);$('.more',p).onclick=function(){var s=S[p.dataset.d];s.all=!s.all;fill(p)};var q=$('select',p);if(q)q.onchange=function(){S[p.dataset.d].o=q.value;fill(p)};$$('.fm button',p).forEach(function(b){b.onclick=function(){S[p.dataset.d].f=b.dataset.f;$$('.fm button',p).forEach(function(x){x.setAttribute('aria-pressed',x===b)});fill(p)}})});dep('phones');
/* old links such as /#iphones still open the right department */
function hash(){var e=location.hash.length>1&&D.getElementById(location.hash.slice(1)),p=e&&e.closest('.pn');if(p){dep(p.dataset.d);$('.dp').scrollIntoView()}}hash();addEventListener('hashchange',hash);$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){setTimeout(hash,0)})});
var mb=$('.mb'),nv=$('#nv');mb.onclick=function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'};nv.addEventListener('click',function(e){if(e.target.closest('a')&&nv.classList.contains('open'))mb.click()});
var dl=$('#stock-alert-dialog');$('.alert').onclick=function(){dl.showModal()};$('.dialog-close').onclick=function(){dl.close()};dl.addEventListener('click',function(e){if(e.target===dl)dl.close()});
/* live prices and stock */
var c=window.AbortController?new AbortController():null,to=setTimeout(function(){c&&c.abort()},8000);
fetch('https://fashtronixhub.com/products.json?limit=250',c?{signal:c.signal}:{}).then(function(r){return r.ok?r.json():null}).then(function(d){clearTimeout(to);if(!d||!d.products||!d.products.length)return;var m={};d.products.forEach(function(p){m[p.handle]=p});function pr(h){var v=m[h].variants&&m[h].variants[0];return v&&parseFloat(v.price)}function gbp(v){return'£'+v.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})}
 $$('.g[data-h]').forEach(function(a){if(!m[a.dataset.h])return a.remove();var v=pr(a.dataset.h);if(v){a.dataset.p=v;$('em',a).textContent=gbp(v)}});P.forEach(fill);
 $$('.it img[data-h]').forEach(function(i){var it=i.closest('.it'),k=I.indexOf(it);if(!m[i.dataset.h]){it.remove();B[k].remove();I.splice(k,1);B.splice(k,1);if(n>=k)go(Math.max(0,n===k?0:n-1))}else{var v=pr(i.dataset.h);if(v)$('strong',it).textContent=gbp(v)}})}).catch(function(){});
/* visitors outside the UK are offered their own storefront on BuyBestStore */
var C={DE:['Germany','de'],AT:['Austria','at'],CZ:['Czechia','cz'],SK:['Slovakia','sk'],HU:['Hungary','hu'],RO:['Romania','ro'],PL:['Poland','pl'],FR:['France','fr'],ES:['Spain','sp'],US:['the United States','us'],AE:['the UAE','uae']},ab=$('.abroad'),no=0;try{no=sessionStorage.getItem('ukStay')}catch(e){}
if(!no)fetch('/cdn-cgi/trace').then(function(r){return r.ok?r.text():''}).then(function(t){var c=(/^loc=([A-Z]{2})/m.exec(t)||[])[1];if(!c||/^(GB|IM|JE|GG|XX|T1)$/.test(c))return;var x=C[c];$('span',ab).textContent=x?'You are visiting from '+x[0]+'. These prices are for the UK.':'You are visiting from outside the UK. These prices are for the UK.';var a=$('a',ab);a.href='https://buybeststore.com/?store='+(x?x[1]:'eu');a.textContent=x?'Open the '+x[0].replace('the ','')+' storefront':'See shops that deliver across borders';ab.hidden=false}).catch(function(){});
$('button',ab).onclick=function(){ab.hidden=true;try{sessionStorage.setItem('ukStay','1')}catch(e){}}
})();
