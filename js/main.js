/* 聲揚助聽器（新北林口）共用腳本：首頁與子頁面共用，各功能找不到對應元素時會自動略過 */
(function(){
 'use strict';
 var root=document.documentElement,
  reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 function behavior(){return reduce.matches?'auto':'smooth';}

 /* 1. 圖片備援：本地圖片不存在時顯示帶建議尺寸的佔位圖框 */
 function imgFallback(i){
  i.onerror=function(){
   i.onerror=null;
   var s=i.dataset.size,w=s.split('×')[0],h=s.split('×')[1];
   var name=(i.getAttribute('src')||'').split('/').pop();
   var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="#E8EEF5"/><text x="50%" y="46%" font-size="'+Math.round(h/12)+'" fill="#1E3A5F" text-anchor="middle" font-family="sans-serif">請放入圖片 '+name+'</text><text x="50%" y="58%" font-size="'+Math.round(h/14)+'" fill="#1E3A5F" text-anchor="middle" font-family="sans-serif">建議尺寸 '+s+' px (JPG)</text></svg>';
   i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  };
  if(i.complete&&i.naturalWidth===0)i.onerror();
 }
 [].forEach.call(document.querySelectorAll('img[data-size]'),imgFallback);

 /* 2. 選單：手機全螢幕覆蓋；桌面橫向。選單有 6 項以上的頁面在 <nav> 加 class="nav-6"，平板（768–991px）也改用漢堡選單 */
 var navEl=document.querySelector('nav.navbar'),
  btn=document.getElementById('menuBtn'),
  menu=document.getElementById('menu'),
  closeBtn=document.getElementById('menuClose'),
  setOpen=function(){};
 if(btn&&menu&&closeBtn){
  var label=btn.querySelector('.menu-label'),
   wide=navEl&&navEl.classList.contains('nav-6')?992:768,
   desktop=window.matchMedia('(min-width:'+wide+'px)');
  setOpen=function(open,returnFocus){
   menu.classList.toggle('open',open);
   root.classList.toggle('menu-open',open);
   btn.setAttribute('aria-expanded',open?'true':'false');
   if(label)label.textContent=open?'✕ 關閉':'選單';
   if(open){closeBtn.focus();}
   else if(returnFocus){btn.focus();}
  };
  btn.addEventListener('click',function(){setOpen(!menu.classList.contains('open'),false);});
  closeBtn.addEventListener('click',function(){setOpen(false,true);});
  document.addEventListener('keydown',function(e){
   if(!menu.classList.contains('open'))return;
   if(e.key==='Escape'){setOpen(false,true);return;}
   if(e.key==='Tab'){
    var f=menu.querySelectorAll('button,a[href]');
    if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
   }
  });
  var onChange=function(){if(desktop.matches&&menu.classList.contains('open'))setOpen(false,false);};
  if(desktop.addEventListener)desktop.addEventListener('change',onChange);else desktop.addListener(onChange);
 }

 /* 3. 頁內錨點（#xxx）：先關閉選單，再平滑捲動；其他連結（含 ../#xxx 回首頁區塊）照一般方式換頁 */
 [].forEach.call(document.querySelectorAll('a[href^="#"]:not([href="#"])'),function(a){
  a.addEventListener('click',function(e){
   var href=a.getAttribute('href');
   e.preventDefault();
   setOpen(false,false);
   if(href==='#top'){window.scrollTo({top:0,behavior:behavior()});return;}
   var t=document.querySelector(href);
   if(t){t.scrollIntoView({behavior:behavior(),block:'start'});try{if(history.replaceState)history.replaceState(null,'',href);}catch(err){}}
  });
 });
 /* 從其他頁面帶著 #區塊 進來時，待圖片載入、版面穩定後再對位一次 */
 if(location.hash&&location.hash.length>1){
  window.addEventListener('load',function(){
   var t=null;try{t=document.querySelector(location.hash);}catch(err){}
   if(t)t.scrollIntoView({block:'start'});
  });
 }

 /* 4. 門市實景：無限循環滑動（前後各複製一組，停止捲動時無縫跳回中間組） */
 (function(){
  var g=document.getElementById('gallery');if(!g)return;
  var prev=document.querySelector('.gprev'),next=document.querySelector('.gnext');
  var orig=[].slice.call(g.children),n=orig.length;
  function copies(){
   var f=document.createDocumentFragment();
   orig.forEach(function(li){
    var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');
    [].forEach.call(c.querySelectorAll('img'),function(i){i.alt='';imgFallback(i);});
    f.appendChild(c);
   });
   return f;
  }
  g.insertBefore(copies(),g.firstChild);
  g.appendChild(copies());
  var items=g.children;
  function setW(){return items[n].offsetLeft-items[0].offsetLeft;}
  function jump(x){
   g.style.scrollSnapType='none';g.scrollLeft=x;
   requestAnimationFrame(function(){requestAnimationFrame(function(){g.style.scrollSnapType='';});});
  }
  function norm(){
   var sw=setW(),x=g.scrollLeft;
   if(x<sw-2)jump(x+sw);else if(x>=2*sw-2)jump(x-sw);
  }
  var t;
  g.addEventListener('scroll',function(){
   var x=g.scrollLeft,max=g.scrollWidth-g.clientWidth;
   if(x<8||x>max-8){norm();return;}   /* 快到盡頭時立即跳回，避免撞邊 */
   clearTimeout(t);t=setTimeout(norm,120);
  },{passive:true});
  function step(){return items[1].offsetLeft-items[0].offsetLeft;}
  if(prev)prev.addEventListener('click',function(){g.scrollBy({left:-step(),behavior:behavior()});});
  if(next)next.addEventListener('click',function(){g.scrollBy({left:step(),behavior:behavior()});});
  g.addEventListener('keydown',function(e){
   if(e.key==='ArrowRight'){e.preventDefault();if(next)next.click();}
   if(e.key==='ArrowLeft'){e.preventDefault();if(prev)prev.click();}
  });
  function start(){jump(setW());}
  start();window.addEventListener('resize',norm);
  window.addEventListener('load',start);
 })();

 /* 5. 轉換事件追蹤：已貼上 GA4 / Meta Pixel 時才會送出 */
 document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href')||'',type=null;
  if(h.indexOf('lin.ee')>-1)type='line_click';else if(h.indexOf('tel:')===0)type='phone_click';
  if(!type)return;
  try{
   if(typeof gtag==='function')gtag('event',type,{link_url:h,link_text:(a.textContent||'').trim()});
   if(typeof fbq==='function')fbq('track','Contact');
  }catch(err){}
 });

 /* 6. 回到頂端 */
 var top=document.getElementById('toTop');
 if(top){
  var onScroll=function(){top.classList.toggle('show',window.pageYOffset>400);};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  top.addEventListener('click',function(){window.scrollTo({top:0,behavior:behavior()});});
 }

 /* 7. 嚴選產品：一次露出約 1.5 款（可看到下一款提示可滑動），每次進入頁面隨機從其中一款開始 */
 (function(){
  var st=document.getElementById('pc');if(!st)return;
  var cards=st.querySelectorAll('.pcard');if(cards.length<2)return;
  var prev=document.querySelector('.pnav.prev'),next=document.querySelector('.pnav.next');
  function step(){var w=cards[0].getBoundingClientRect().width;return w+16;}
  function upd(){
   var max=st.scrollWidth-st.clientWidth-2;
   if(prev)prev.disabled=st.scrollLeft<=2;
   if(next)next.disabled=st.scrollLeft>=max;
  }
  var n=Math.floor(Math.random()*(cards.length-1));
  st.style.scrollBehavior='auto';
  st.scrollLeft=n*step();
  st.style.scrollBehavior='';
  upd();
  st.addEventListener('scroll',upd,{passive:true});
  window.addEventListener('resize',upd);
  if(prev)prev.addEventListener('click',function(){st.scrollBy({left:-step(),behavior:'smooth'});});
  if(next)next.addEventListener('click',function(){st.scrollBy({left:step(),behavior:'smooth'});});
  st.addEventListener('keydown',function(e){
   if(e.key==='ArrowRight'){st.scrollBy({left:step(),behavior:'smooth'});e.preventDefault();}
   if(e.key==='ArrowLeft'){st.scrollBy({left:-step(),behavior:'smooth'});e.preventDefault();}
  });
 })();
})();
