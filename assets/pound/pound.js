/* Drag the pound: the visitor's budget drives the whole home page.
   Every product is a normal link in the page (.pd-it); this script reads them, so prices live in one place.
   To add a product, copy a .pd-it card into a department and set data-p to its price in pounds.
   Slider help: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range */
(function(){
var D=document,$=function(s,c){return(c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};
D.documentElement.classList.add('js');
var LO=35,HI=2500,wall=[],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:640px)');
var line=$('.pd-line'),r1=$('#pd-range'),r2=$('#pd-range2'),box=$('#pd-budget'),coin=$('.pd-coin'),bar=$('.pd-bar');
var budget=+r1.dataset.start,cat='all',turn=0,all=[];
/* the line is spaced by product, not by pound, so the coin always stands where the money runs out */
function pos(p){var n=wall.length,i=0;if(!n)return .5;while(i<n&&wall[i].p<=p)i++;if(p>=HI||i===n)return 1;var a=i?wall[i-1].p:LO,b=wall[i].p;return Math.max(0,Math.min(1,(i+(b>a?Math.max(0,Math.log(p/a)/Math.log(b/a)):0)*.98)/(n+1)))}
function price(x){if(x>=.999)return HI;if(x<=.001)return LO;var a=0,b=1,lo=Math.log(LO),hi=Math.log(HI);for(var k=0;k<22;k++){var m=(lo+hi)/2;if(pos(Math.exp(m))<x)lo=m;else hi=m}return Math.exp(hi)}
function tidy(v){var s=v<100?5:v<1000?10:v<1500?25:50;return Math.max(LO,Math.min(HI,Math.round(v/s)*s))}
function gbp(v,c){return'£'+v.toLocaleString('en-GB',c?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0})}
$$('.pd-it').forEach(function(a){var p=parseFloat(a.dataset.p);all.push({a:a,p:isNaN(p)?null:p,d:a.closest('.pd-panel').dataset.d,h:a.dataset.h,n:$('b',a).textContent,s:($('small',a)||{}).textContent||'',store:a.dataset.s,img:$('img',a).getAttribute('src')})});
function small(u,w){return/cdn\.shopify\.com/.test(u)?u.replace(/([?&])width=\d+/,'$1width='+w)+(/[?&]width=/.test(u)?'':(u.indexOf('?')<0?'?':'&')+'width='+w):u}
/* the product wall above the coin */
function hang(){var old=$('.pd-dots');if(old)old.remove();all.forEach(function(o){o.dot=null});
 wall=all.filter(function(o){return o.p&&(cat==='all'||o.d===cat)}).sort(function(a,b){return a.p-b.p});
 var n=wall.length,W=line.clientWidth,H=phone.matches?60:128,rows=n>70?(phone.matches?5:4):n>24?(phone.matches?3:2):1,cols=Math.ceil(n/rows),size=Math.min(W/cols-4,H/rows-4,132),f=D.createElement('div');f.className='pd-dots';
 wall.forEach(function(o,i){var b=D.createElement('button');b.type='button';b.className='pd-dot';b.tabIndex=-1;b.style.cssText='padding:'+Math.round(size*.05)+'px;left:'+(Math.floor(i/rows)+.5)*W/cols+'px;bottom:'+((phone.matches?58:62)+(i%rows)*(size+4))+'px;width:'+size+'px;height:'+size+'px';
  b.title=o.n+', '+gbp(o.p,1);b.setAttribute('aria-label',b.title);
  if(size>=24){var im=new Image();im.alt='';im.decoding='async';im.src=small(o.img,size>60?200:96);b.appendChild(im)}
  b.onclick=function(){stop=1;turn=0;want=o;go(Math.max(LO,Math.min(HI,Math.ceil(o.p))))};o.dot=b;f.appendChild(b)});
 line.insertBefore(f,line.firstChild);
 var t=$('.pd-ticks'),last=-99;t.textContent='';[50,100,200,300,500,800,1000,1500,2000].forEach(function(v){var x=pos(v)*W;if(x-last<52||x<14||x>W-14||v<wall[0].p||v>wall[n-1].p)return;last=x;var s=D.createElement('span');s.style.left=x+'px';s.textContent=gbp(v);t.appendChild(s)})}
var want=null;
function put(el,o){el.href=o.a.href;el.rel=o.a.rel;$('img',el).src=small(o.img,500);$('img',el).alt=o.n;}
function mini(o){var a=D.createElement('a');a.className='pd-mini';a.href=o.a.href;a.rel=o.a.rel;a.target='_blank';var i=new Image();i.src=small(o.img,140);i.alt='';var s=D.createElement('span');s.textContent=o.n+(o.p&&o.d==='phones'?' '+o.s.split(' · ')[0]:'');var e=D.createElement('em');e.textContent=gbp(o.p,1);a.append(i,s,e);return a}
function pool(){return all.filter(function(o){return o.p&&(cat==='all'||o.d===cat)})}
function stage(){
 var P=pool().sort(function(a,b){return b.p-a.p}),can=P.filter(function(o){return o.p<=budget}),one,lab;
 if(want&&want.p<=Math.max(budget,want.p)&&(cat==='all'||want.d===cat)&&Math.ceil(want.p)<=Math.max(budget,HI)){one=want;lab='Your pick'}
 else if(can.length){var near=can.filter(function(o){return o.p>=can[0].p*.78}).slice(0,12);one=near[turn%near.length];lab=turn?'Or this':'The most your money gets'}
 else{one=P[P.length-1];lab='Starts at '+gbp(one.p,1)}
 var c=$('.pd-one');put(c,one);$('.pd-lab',c).textContent=lab;$('b',c).textContent=one.n;$('small',c).textContent=one.s;$('.pd-buy span',c).textContent=gbp(one.p,1);$('.pd-buy span+span',c).textContent='Buy at '+one.store;
 $$('.pd-dot.on').forEach(function(d){d.classList.remove('on')});if(one.dot)one.dot.classList.add('on');
 /* split the budget between two different departments */
 var A=all.filter(function(o){return o.p&&o.p<=budget*.76&&o.p>=budget*.2&&o!==one&&o.d!=='home'}),best=[];
 for(var i=0;i<A.length;i++)for(var j=i+1;j<A.length;j++){var t=A[i].p+A[j].p;if(t<=budget&&A[i].d!==A[j].d&&(cat==='all'||A[i].d===cat||A[j].d===cat))best.push([t,A[i],A[j]])}
 best.sort(function(a,b){return b[0]-a[0]});var sp=$('.pd-split'),b=best.length&&best[(turn*3)%Math.min(best.length,24)];sp.hidden=!b;
 if(b){$$('.pd-mini',sp).forEach(function(x){x.remove()});$('i',sp).textContent=gbp(b[0],1)+' together';sp.append(mini(b[1].p>b[2].p?b[1]:b[2]),mini(b[1].p>b[2].p?b[2]:b[1]))}
 var ups=P.filter(function(o){return o.p>Math.max(budget,one.p)}).reverse(),up=ups[0],mo=$('.pd-more');mo.hidden=!up;var up2=up&&ups.filter(function(o){return o.n!==up.n&&o.p<=budget*1.35})[0];
 if(up){$$('.pd-mini',mo).forEach(function(x){x.remove()});$('i',mo).textContent='from '+gbp(Math.ceil(up.p-budget))+' more';mo.append(mini(up));if(up2)mo.append(mini(up2))}
}
function notes(){var n=budget<100?'#0d5c59':budget<300?'#8a3b12':budget<700?'#4b2c82':budget<1300?'#82173a':'#123064';D.documentElement.style.setProperty('--note',n);var m=$('meta[name=theme-color]');if(m)m.content=n}
var lazy,sit;
function go(v,quick){budget=v;var w=Math.max(0,Math.min(1,Math.log(v/LO)/Math.log(HI/LO))),x=pos(v),px=line.clientWidth*x;r1.value=r2.value=Math.round(x*1000);
 [r1,r2].forEach(function(r){r.setAttribute('aria-valuetext',gbp(v))});
 D.documentElement.style.setProperty('--x',x*100+'%');coin.classList.remove('rest');coin.style.setProperty('--a',px/28+'rad');clearTimeout(sit);sit=setTimeout(function(){coin.classList.add('rest');coin.style.setProperty('--a',Math.round(px/28/6.2832)*6.2832+'rad')},160);
 if(D.activeElement!==box)box.value=v.toLocaleString('en-GB');box.style.width=(box.value.replace(/,/g,'').length*.66+(/,/.test(box.value)?.3:0)+.08)*(.62+w*.5)+'em';$('.pd-num').classList.toggle('big',v>=1000);$('.pd-num').style.setProperty('--w',62+w*54+'%');
 $$('[data-pd-b]').forEach(function(e){e.textContent=gbp(v)});
 all.forEach(function(o){if(o.dot){o.dot.classList.toggle('over',o.p>v)}});
 notes();stage();if(!quick){clearTimeout(lazy);lazy=setTimeout(shelves,90)}}
/* departments follow the budget: what you can afford first, dearest first, then what costs more */
var open={},fam={};
function shelves(){var total=0;
 $$('.pd-panel').forEach(function(p){var d=p.dataset.d,L=all.filter(function(o){return o.d===d}),priced=L.some(function(o){return o.p}),yes=0;
  L.sort(function(a,b){if(!a.p||!b.p)return 0;var x=a.p>budget,y=b.p>budget;return x!==y?(x?1:-1):x?a.p-b.p:b.p-a.p});
  var g=$('.pd-grid',p),shown=0,lim=open[d]?999:(phone.matches?6:8),fit=0;
  L.forEach(function(o){var over=o.p&&o.p>budget;if(o.p&&!over){yes++;total++}o.a.classList.toggle('over',!!over);
   var t=$('.p i',o.a);if(o.p&&t)t.textContent=over?gbp(Math.ceil(o.p-budget))+' over':o.store;
   var ok=!fam[d]||o.a.dataset.f===fam[d];if(ok)fit++;o.a.hidden=!ok||shown>=lim;if(!o.a.hidden)shown++;g.appendChild(o.a)});
  var m=$('.pd-all',p);m.hidden=fit<=shown&&!open[d]||fit<=(phone.matches?6:8);m.textContent=open[d]?'Show fewer':'Show all '+fit;
  var c=$('[data-dep="'+d+'"] span');if(c)c.textContent=priced?yes+' of '+L.length:L.length;});
 $('.pd-bar output').textContent=phone.matches?total+' in budget':total+' things in your budget'}
function dep(d,move){$$('.pd-panel').forEach(function(p){p.hidden=p.dataset.d!==d});$$('[data-dep]').forEach(function(b){var on=b.dataset.dep===d;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&move&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.parentNode.scrollTo({left:b.offsetLeft-20,behavior:calm?'auto':'smooth'})})}
$$('[data-dep]').forEach(function(b,i,L){b.onclick=function(){dep(b.dataset.dep,1);var y=$('#shop').getBoundingClientRect().top;if(phone.matches&&y<-120)scrollTo({top:scrollY+$('.pd-shop-g').getBoundingClientRect().top-60})};
 b.onkeydown=function(e){var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();var n=L[(i+k+L.length)%L.length];dep(n.dataset.dep,1);n.focus()}}});
$$('.pd-all').forEach(function(b){b.onclick=function(){var d=b.closest('.pd-panel').dataset.d;open[d]=!open[d];shelves()}});
$$('.pd-fams button').forEach(function(b){b.onclick=function(){var p=b.closest('.pd-panel');fam[p.dataset.d]=b.dataset.f;$$('.pd-fams button',p).forEach(function(x){x.setAttribute('aria-pressed',x===b)});shelves()}});
$$('.pd-chips button').forEach(function(b){b.onclick=function(){cat=b.dataset.c;turn=0;want=null;$$('.pd-chips button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});stop=1;if(cat!=='all')dep(cat);hang();if(budget<wall[0].p)budget=tidy(wall[0].p*1.02);go(budget)}});
/* old links such as /#iphones still open the right department */
function hash(){var e=location.hash.length>1&&D.getElementById(location.hash.slice(1)),p=e&&(e.closest('.pd-panel')||e.dataset&&e.dataset.d&&e);if(p){dep(p.dataset.d,1);$('#shop').scrollIntoView()}}
addEventListener('hashchange',hash);$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){setTimeout(hash,0)})});
[r1,r2].forEach(function(r){r.addEventListener('input',function(){stop=1;turn=0;want=null;go(tidy(price(r.value/1000)))});
 r.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!k)return;e.preventDefault();stop=1;turn=0;want=null;var s=budget<100?5:budget<1000?10:budget<1500?25:50;go(tidy(budget+k*s))})});
box.addEventListener('focus',function(){stop=1;box.value=budget;box.select()});
box.addEventListener('input',function(){var v=parseInt(box.value.replace(/\D/g,''),10);if(v>=LO){turn=0;want=null;go(Math.min(HI,v))}});
box.addEventListener('blur',function(){var v=parseInt(box.value.replace(/\D/g,''),10)||budget;go(Math.max(LO,Math.min(HI,v)))});
box.addEventListener('keydown',function(e){if(e.key==='Enter')box.blur()});
$('.pd-flip').onclick=function(){stop=1;want=null;turn++;coin.classList.remove('flip');void coin.offsetWidth;coin.classList.add('flip');stage()};
$('.pd-menu').onclick=function(){var o=$('.pd-head nav').classList.toggle('open');this.setAttribute('aria-expanded',o);this.textContent=o?'Close':'Menu'};
$('.pd-head nav').addEventListener('click',function(e){if(e.target.closest('a')&&this.classList.contains('open'))$('.pd-menu').click()});
if('IntersectionObserver'in window)new IntersectionObserver(function(e){bar.classList.toggle('in',!e[0].isIntersecting&&e[0].boundingClientRect.top<0)}).observe($('.pd-stage'));
var dl=$('#stock-alert-dialog');$('.pd-alert').onclick=function(){dl.showModal()};$('.dialog-close').onclick=function(){dl.close()};dl.addEventListener('click',function(e){if(e.target===dl)dl.close()});
var stop=0;hang();dep('phones');go(budget);shelves();hash();
var rw=line.clientWidth,rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(line.clientWidth!==rw){rw=line.clientWidth;hang();go(budget)}},150)});
/* one short roll of the coin on arrival shows what the page does */
if(!calm&&!location.hash){var end=budget,t0=0;go(120,1);requestAnimationFrame(function f(t){t0=t0||t;if(stop)return;var k=Math.min(1,(t-t0)/1300);k=1-Math.pow(1-k,3);go(k>=1?end:tidy(price(pos(120)+(pos(end)-pos(120))*k)),k<1);if(k<1)requestAnimationFrame(f)})}
/* live prices and stock from the Cardiff store */
var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},8000);
fetch('https://fashtronixhub.com/products.json?limit=250',ctl?{signal:ctl.signal}:{}).then(function(r){return r.ok?r.json():null}).then(function(d){clearTimeout(to);if(!d||!d.products||!d.products.length)return;var m={};d.products.forEach(function(p){m[p.handle]=p});
 all=all.filter(function(o){if(!o.h)return true;var p=m[o.h];if(!p){o.a.remove();return false}var v=p.variants&&p.variants[0],n=v&&parseFloat(v.price);if(n){o.p=n;$('.p strong',o.a).textContent=gbp(n,1)}return true});
 if(want&&all.indexOf(want)<0)want=null;hang();go(budget)}).catch(function(){});
})();
