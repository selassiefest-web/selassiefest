(function(){
  var s=document.currentScript,src=s&&s.getAttribute('data-audio');if(!src)return;
  var css=document.createElement('style');
  css.textContent='.nb{position:fixed;top:10px;left:10px;right:10px;z-index:9999;display:flex;justify-content:space-between;pointer-events:none;font:700 13px/1 system-ui,sans-serif}.nb a,.nb button{pointer-events:auto;cursor:pointer;background:#111;color:#fff;border:2px solid #fff;border-radius:999px;padding:10px 16px;text-decoration:none;box-shadow:0 2px 10px rgba(0,0,0,.35);font:inherit}.nb a:hover,.nb button:hover{background:#D2292D}.nb a:focus-visible,.nb button:focus-visible{outline:3px solid #EDBB2E;outline-offset:2px}';
  document.head.appendChild(css);
  var bar=document.createElement('div');bar.className='nb';
  bar.innerHTML='<a href="/media/blitz/02-chicago-papers/">← Back</a><button type="button" aria-pressed="false">⏸ Pause audio</button>';
  document.body.insertBefore(bar,document.body.firstChild);
  var btn=bar.querySelector('button'),a=new Audio(src);a.preload='auto';
  function ui(){var p=!a.paused;btn.textContent=p?'⏸ Pause audio':'▶ Play audio';btn.setAttribute('aria-pressed',String(!p));}
  a.addEventListener('play',ui);a.addEventListener('pause',ui);a.addEventListener('ended',ui);
  btn.addEventListener('click',function(e){e.stopPropagation();a.paused?a.play():a.pause();});
  function kick(){a.play().catch(function(){});}
  a.play().then(ui).catch(function(){ui();
    ['pointerdown','keydown','touchend'].forEach(function(ev){
      document.addEventListener(ev,function h(e){if(btn.contains(e.target))return;document.removeEventListener(ev,h,true);if(a.paused&&!a.ended&&!a.dataset.manual)kick();},true);});
  });
  btn.addEventListener('click',function(){a.dataset.manual='1';});
})();
