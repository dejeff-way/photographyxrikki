(function(){
  var d=document,h=d.documentElement;
  var rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false,addEventListener:function(){}};
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}
  function pad(n){return (n<10?'0':'')+n}

  /* The Mat Opens: once per visit */
  if(h.classList.contains('mo-play')){
    var intro=$('.intro'),endIntro=function(){h.classList.remove('mo-play')};
    setTimeout(endIntro,2150);
    if(intro)intro.addEventListener('click',endIntro);
  }

  /* Bar over the opening photograph */
  var bar=$('.bar'),open=$('.open');
  if(bar&&open&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){bar.classList.toggle('over',e[0].isIntersecting)},
      {rootMargin:'-'+(bar.offsetHeight||52)+'px 0px 0px 0px'}).observe(open);
  }

  /* Menu */
  var mb=$('#menu-btn'),mn=$('#menu');
  function setMenu(o){
    if(!mn)return;
    mn.hidden=!o;h.classList.toggle('lock',o);h.classList.toggle('menu-open',o);
    mb.setAttribute('aria-expanded',o?'true':'false');mb.textContent=o?'Close':'Menu';
    if(o){var a=$('a',mn);if(a)a.focus({preventScroll:true});}
  }
  if(mb)mb.addEventListener('click',function(){setMenu(mn.hidden)});

  /* The one carousel */
  var car=$('[data-carousel]');
  var carPause=function(){},carResume=function(){};
  if(car){
    var tr=$('.track',car),vp=$('.vp',car),orig=$$('.fr',tr),n=orig.length,i=0,timer=null,held=0;
    var cnt=$('.cnt',car),cc=$('.ccap',car),moving=false;
    orig.forEach(function(f){var c=f.cloneNode(true);c.setAttribute('aria-hidden','true');c.setAttribute('tabindex','-1');c.removeAttribute('data-g');c.setAttribute('data-goto',f.getAttribute('data-g'));c.setAttribute('data-n',f.getAttribute('data-i'));tr.appendChild(c)});
    var all=$$('.fr',tr);
    function x(k){return all[k].offsetLeft-all[0].offsetLeft}
    function label(){var k=i%n;cnt.textContent=pad(k+1)+' / '+pad(n);if(cc)cc.textContent=orig[k].getAttribute('data-cap')||''}
    function go(){tr.style.transform='translateX('+(-x(i))+'px)';label()}
    tr.addEventListener('transitionend',function(){
      if(i>=n){tr.style.transition='none';i=i-n;go();void tr.offsetWidth;tr.style.transition='';}
    });
    function step(){if(held||d.hidden)return;i++;go()}
    function start(){stop();if(!rm.matches)timer=setInterval(step,6000)}
    function stop(){if(timer){clearInterval(timer);timer=null}}
    carPause=function(){held++;car.setAttribute('data-paused','true')};
    carResume=function(){held=Math.max(0,held-1);if(!held)car.removeAttribute('data-paused')};
    var hover=false,touch=false;
    car.addEventListener('mouseenter',function(){if(!hover){hover=true;carPause()}});
    car.addEventListener('mouseleave',function(){if(hover){hover=false;carResume()}});
    car.addEventListener('touchstart',function(){if(!touch){touch=true;carPause()}},{passive:true});
    function untouch(){if(touch){touch=false;setTimeout(carResume,3000)}}
    car.addEventListener('touchend',untouch);car.addEventListener('touchcancel',untouch);
    car.addEventListener('focusin',carPause);car.addEventListener('focusout',carResume);
    window.addEventListener('resize',function(){tr.style.transition='none';go();void tr.offsetWidth;tr.style.transition=''});
    rm.addEventListener&&rm.addEventListener('change',function(){if(rm.matches){stop();i=0;go()}else start()});
    label();start();
  }

  /* Lightbox */
  var lb=$('#lb'),items=[],cur=0,lastFocus=null;
  function render(){
    var a=items[cur],img=$('img',lb);
    img.src=a.getAttribute('href');img.alt=($('img',a)||{}).alt||'';
    var w=a.getAttribute('data-w'),hh=a.getAttribute('data-h');if(w){img.width=w;img.height=hh}
    $('.pl',lb).textContent=a.getAttribute('data-pl')||'';
    $('.t',lb).textContent=a.getAttribute('data-t')||'';
    $('.cap',lb).textContent=a.getAttribute('data-cap')||'';
    $('.cnt',lb).innerHTML=(cur+1)+'<i>/</i>'+items.length;
    [cur+1,cur-1].forEach(function(k){var b=items[(k+items.length)%items.length];if(b){var p=new Image();p.src=b.getAttribute('href')}});
  }
  function openLb(g,k){
    items=$$('a[data-g="'+g+'"]');if(!items.length)return;
    cur=Math.max(0,Math.min(k,items.length-1));lastFocus=d.activeElement;
    $('.lt .k',lb).textContent=items[0].getAttribute('data-room')||'';
    lb.hidden=false;h.classList.add('lock');carPause();render();$('[data-close]',lb).focus();
  }
  function closeLb(){lb.hidden=true;h.classList.remove('lock');carResume();if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
  function move(dx){cur=(cur+dx+items.length)%items.length;render()}
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-g],[data-goto]');
    if(!a||!lb||e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    if(a.hasAttribute('data-goto'))openLb(a.getAttribute('data-goto'),+a.getAttribute('data-n'));
    else openLb(a.getAttribute('data-g'),$$('a[data-g="'+a.getAttribute('data-g')+'"]').indexOf(a));
  });
  if(lb){
    $('[data-close]',lb).addEventListener('click',closeLb);
    $('[data-prev]',lb).addEventListener('click',function(){move(-1)});
    $('[data-next]',lb).addEventListener('click',function(){move(1)});
    var sx=null,sy=null,stage=$('.stage',lb);
    stage.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
    stage.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);sx=null});
    stage.addEventListener('click',function(e){if(e.target===stage)closeLb()});
  }
  d.addEventListener('keydown',function(e){
    if(lb&&!lb.hidden){
      if(e.key==='Escape')closeLb();else if(e.key==='ArrowRight')move(1);else if(e.key==='ArrowLeft')move(-1);
      else if(e.key==='Tab'){var f=$$('button',lb),first=f[0],last=f[f.length-1];if(e.shiftKey&&d.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&d.activeElement===last){e.preventDefault();first.focus()}}
    }else if(mn&&!mn.hidden&&e.key==='Escape'){setMenu(false);mb.focus()}
  });

  /* Booking */
  var f=$('#book-form');
  if(f){
    var inv=$('#inv'),invl=$('#invl'),done=$('#done');
    var names={winter:'Winter 2027 · Midwinter Vacation · Yeshiva Week',pesach:'Pesach 2027 · Chol Hamoed',shavuos:'Shavuos 2027'};
    var titles={winter:'Winter 2027',pesach:'Pesach 2027',shavuos:'Shavuos 2027'};
    function season(){var r=$('input[name=season]:checked',f);return r?r.value:'pesach'}
    function paint(){var s=season();inv.className='inv s-'+s;invl.textContent=names[s]}
    $$('input[name=season]',f).forEach(function(r){r.addEventListener('change',paint)});
    var q=(location.search.match(/season=(\w+)/)||[])[1];
    if(q){var r=$('input[name=season][value="'+q+'"]',f);if(r&&!r.disabled)r.checked=true}
    paint();
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(f.checkValidity&&!f.checkValidity()){f.reportValidity();return}
      var v=function(n){return (f.elements[n].value||'').trim()};
      var s=season(),rows=[['Season',titles[s]],['In Israel',v('dates')],['How many',v('party')],['Name',v('name')],['Email',v('email')],['Phone',v('phone')]];
      var body=rows.filter(function(r){return r[1]}).map(function(r){return r[0]+': '+r[1]}).join('\n');
      var href='mailto:bookings@photographyxrikki.com?subject='+encodeURIComponent('Sitting request — '+titles[s])+'&body='+encodeURIComponent(body+'\n');
      $('#send',done).href=href;
      $('#done-season',done).textContent=titles[s];
      var first=v('name').split(/\s+/)[0];
      $('#done-ttl',done).textContent=first?('Thank you, '+first+'.'):'Thank you.';
      var dl=$('dl',done);dl.innerHTML='';
      rows.forEach(function(r){if(!r[1])return;var w=d.createElement('div'),dt=d.createElement('dt'),dd=d.createElement('dd');dt.textContent=r[0];dd.textContent=r[1];w.appendChild(dt);w.appendChild(dd);dl.appendChild(w)});
      f.hidden=true;$('.tabs-wrap')&&($('.tabs-wrap').hidden=true);done.hidden=false;
      done.scrollIntoView({block:'start'});window.scrollBy(0,-(bar?bar.offsetHeight:52)-12);
      $('#done-ttl',done).focus({preventScroll:true});
    });
    var alt=$('#mail-alt');
    if(alt)alt.addEventListener('click',function(){
      var v=function(n){return (f.elements[n].value||'').trim()},s=season();
      var body=[['Season',titles[s]],['In Israel',v('dates')],['How many',v('party')],['Name',v('name')],['Phone',v('phone')]].filter(function(r){return r[1]}).map(function(r){return r[0]+': '+r[1]}).join('\n');
      alt.href='mailto:bookings@photographyxrikki.com?subject='+encodeURIComponent('Sitting request — '+titles[s])+'&body='+encodeURIComponent(body+'\n');
    });
  }
})();
