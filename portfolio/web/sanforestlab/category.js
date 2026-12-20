/* Keeps the category pill in step with the hash; Chrome doesn't restyle
   the "#digital:target ~" rule after the hash changes back. */
(function(){
  var root=document.documentElement;
  function sync(){
    var digital=location.hash==='#digital';
    root.setAttribute('data-cat',digital?'digital':'brand');
    var b=document.querySelector('.category-nav .brand-tab'),d=document.querySelector('.category-nav .digital-tab');
    if(b)b.setAttribute('aria-current',digital?'false':'page');
    if(d)d.setAttribute('aria-current',digital?'page':'false');
  }
  sync();window.addEventListener('hashchange',sync);window.addEventListener('pageshow',sync);
})();
