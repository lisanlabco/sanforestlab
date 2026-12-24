/* 全站動態開關。小玻璃暫停鍵：電腦在左下角，窄螢幕在導覽列下方右側（跟著頁面捲走，不壓到作品）。
   still = 系統開了「減少動態」，或訪客按了暫停。頁面用 sanMotion.on(fn) 接收變化。 */
(function(){
  'use strict';
  var KEY='san-motion-paused',root=document.documentElement,mq=matchMedia('(prefers-reduced-motion: reduce)'),subs=[],paused=false,btn;
  try{paused=localStorage.getItem(KEY)==='1'}catch(e){}
  var M=window.sanMotion={get still(){return mq.matches||paused},get calm(){return mq.matches},on:function(f){subs.push(f)}};
  function mark(){
    root.classList.toggle('motion-paused',paused&&!mq.matches);
    if(!btn)return;
    btn.hidden=mq.matches;                                  // 系統已關動態：沒有東西要暫停
    var s=paused?'播放背景動畫':'暫停背景動畫';
    btn.setAttribute('aria-label',s);btn.title=s;btn.classList.toggle('is-paused',paused);
  }
  function change(){mark();subs.forEach(function(f){f(M.still)})}
  function set(p){if(p===paused)return;paused=p;change()}
  if(mq.addEventListener)mq.addEventListener('change',change);
  window.addEventListener('storage',function(e){if(e.key===KEY)set(e.newValue==='1')});
  window.addEventListener('pageshow',function(e){if(e.persisted)try{set(localStorage.getItem(KEY)==='1')}catch(x){}});
  var css=document.createElement('style');
  css.textContent=
    '.motion-paused *,.motion-paused *::before,.motion-paused *::after{animation-play-state:paused!important}'+
    '.motion-btn{position:fixed;z-index:15;left:calc(3rem - 4px);bottom:calc(2.25rem + env(safe-area-inset-bottom));width:44px;height:44px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#26302e;cursor:pointer;background:rgba(255,255,255,.42);border:1px solid rgba(255,255,255,.75);box-shadow:0 0 0 .5px rgba(40,60,56,.14),0 4px 14px rgba(40,60,56,.10);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:background .2s,transform .2s;-webkit-tap-highlight-color:transparent}'+
    '.motion-btn[hidden]{display:none}.motion-btn:active{transform:scale(.94)}'+
    '@media(hover:hover){.motion-btn:hover{background:rgba(255,255,255,.72)}}'+
    '.motion-btn:focus-visible{outline:2px solid rgba(0,0,0,.6);outline-offset:3px}'+
    '.motion-btn svg{width:14px;height:14px;display:block}.motion-btn .pl,.motion-btn.is-paused .pa{display:none}.motion-btn.is-paused .pl{display:block;transform:translateX(1px)}'+
    '@media(max-width:1239px){.motion-btn{position:absolute;left:auto;bottom:auto;right:1.25rem;top:calc(76px + env(safe-area-inset-top))}}'+
    '@media(min-width:768px) and (max-width:1239px){.motion-btn{right:46px;top:76px}}';
  document.head.appendChild(css);
  mark();
  document.addEventListener('DOMContentLoaded',function(){
    btn=document.createElement('button');btn.type='button';btn.className='motion-btn';
    btn.innerHTML='<svg class="pa" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="2.5" y="1.5" width="3" height="11" rx="1"/><rect x="8.5" y="1.5" width="3" height="11" rx="1"/></svg><svg class="pl" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 2.2c0-.8.9-1.3 1.6-.9l7 4.8c.6.4.6 1.3 0 1.7l-7 4.8c-.7.4-1.6-.1-1.6-.9z"/></svg>';
    btn.addEventListener('click',function(){try{localStorage.setItem(KEY,paused?'0':'1')}catch(e){}set(!paused)});
    mark();document.body.appendChild(btn);
  });
})();
