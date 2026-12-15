/* Mama's Table — Site Scripts */

document.addEventListener('DOMContentLoaded',()=>{
  // Sticky CTA – show after scrolling 200px
  const cta=document.querySelector('.sticky-cta');
  if(cta){
    const showOffset=200;
    const toggle=()=>{ cta.style.opacity = (window.scrollY>showOffset)?'1':'0'; };
    window.addEventListener('scroll', toggle);
    toggle();
  }


  // --- Nav scroll ---
  const nav=document.getElementById('nav');
  if(nav){
    window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>20),{passive:true});
  }

  // --- Mobile nav toggle ---
  var burger=document.querySelector('.nav-burger'),links=document.querySelector('.nav-links');
  if(burger&&links){
    burger.addEventListener('click',function(){
      var isOpen=links.classList.toggle('is-open');
      burger.classList.toggle('is-open',isOpen);
      burger.setAttribute('aria-expanded',isOpen?'true':'false');
      burger.setAttribute('aria-label',isOpen?'Close menu':'Open menu');
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        links.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded','false');
      });
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&links.classList.contains('is-open')){
        links.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded','false');
      }
    });
  }

  // --- Scroll reveal ---
  if(window.matchMedia('(prefers-reduced-motion:no-preference)').matches){
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){e.target.classList.add('vis');obs.unobserve(e.target)}
      });
    },{threshold:.1});
    document.querySelectorAll('.rv').forEach(el=>obs.observe(el));
  }else{
    document.querySelectorAll('.rv').forEach(el=>el.classList.add('vis'));
  }

  // --- Animated stat counters ---
  (function(){
    const nums=document.querySelectorAll('.hero-stat .num');
    if(!nums.length||!window.IntersectionObserver)return;
    const animated=new Set();
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(!e.isIntersecting||animated.has(e.target))return;
        animated.add(e.target);obs.unobserve(e.target);
        const el=e.target;
        const target=parseInt(el.textContent.trim(),10);
        if(isNaN(target))return;
        const start=performance.now();
        const dur=1200;
        el.textContent='0';
        function tick(now){
          const t=Math.min((now-start)/dur,1);
          const v=t===1?1:1-Math.pow(2,-10*t);
          el.textContent=Math.round(v*target);
          if(t<1)requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },{threshold:.4});
    nums.forEach(n=>obs.observe(n));
  })();

  // --- Contact form validation ---
  const form=document.getElementById('order-form');
  if(form){
    const fields={
      name:{label:'Full name'},
      date:{label:'Date'},
      message:{label:'Order details'}
    };
    Object.keys(fields).forEach(id=>{
      const input=form.querySelector(`#${id}`);
      const err=document.createElement('span');
      err.className='form-error';
      err.id=`${id}-error`;
      input?.parentNode?.insertBefore(err,input.nextSibling);
    });
    form.addEventListener('submit',e=>{
      let valid=true;
      Object.keys(fields).forEach(id=>{
        const input=form.querySelector(`#${id}`);
        const err=document.getElementById(`${id}-error`);
        if(!input||!err)return;
        const val=input.value.trim();
        if(!val){
          err.textContent=`Please enter your ${fields[id].label.toLowerCase()}`;
          input.style.borderColor='#c00';
          valid=false;
        }else if(id==='email'&&!/^\S+@\S+\.\S+$/.test(val)){
          err.textContent='Please enter a valid email address';
          input.style.borderColor='#c00';
          valid=false;
        }else{
          err.textContent='';
          input.style.borderColor='';
        }
      });
      if(!valid)e.preventDefault();
    });
    form.querySelectorAll('input,textarea,select').forEach(el=>{
      el.addEventListener('input',()=>{
        el.style.borderColor='';
        const err=document.getElementById(`${el.id}-error`);
        if(err)err.textContent='';
      });
    });
  }

  // --- Hero video autoplay ---
  (function(){
    const video=document.getElementById('hero-video');
    if(!video || video.tagName!=='VIDEO')return;
    function tryPlay(){
      video.load(); // force preload
      const p=video.play();
      if(p) p.catch(function(){
        // Autoplay blocked — retry on user interaction
        function retry(){video.play().catch(function(){});}
        document.addEventListener('click',retry,{once:true});
        document.addEventListener('touchstart',retry,{once:true});
      });
    }
    tryPlay();
    // Also retry when page becomes visible (tab switch, mobile tab restore)
    document.addEventListener('visibilitychange',function(){
      if(!document.hidden) video.play().catch(function(){});
    });
  })();

  // --- Hero frame animation ---
  (function(){
    const el=document.getElementById('hero-video');
    if(!el || el.tagName==='VIDEO')return;
    const total=176,fps=30,step=1000/fps;
    const frames=[];
    for(let i=1;i<=total;i++){
      const f=new Image();
      f.decoding='async';
      f.src='hero-frames/ezgif-frame-'+String(i).padStart(3,'0')+'.jpg';
      frames[i]=f;
    }
    let idx=1,last=0;
    function loop(now){
      if(now-last>=step){
        last=now;
        const f=frames[idx];
        if(f.complete&&f.naturalWidth>0)el.src=f.src;
        idx=idx+1>total?1:idx+1;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();
  // --- WhatsApp links pre-filled with the chosen item ---
  document.querySelectorAll('a[data-item]').forEach(a=>{
    const item=a.getAttribute('data-item');
    const msg=item==='Christmas pre-order'
      ? "Hi Mama's Table! I'd like to place a Christmas pre-order 🎄"
      : "Hi Mama's Table! I'd like to pre-order from the Christmas menu: "+item;
    a.href='https://api.whatsapp.com/send?phone=447934597451&text='+encodeURIComponent(msg);
  });


  // --- Gentle snowfall on [data-snow] sections (Christmas season only) ---
  (function(){
    const now=new Date();
    const inSeason=(now.getMonth()===11 && now.getDate()<=31) || (now.getMonth()===10 && now.getDate()>=20);
    if(!inSeason || !window.matchMedia('(prefers-reduced-motion:no-preference)').matches) return;
    document.querySelectorAll('[data-snow]').forEach(host=>{
      const c=document.createElement('canvas');
      c.className='snow-canvas';c.setAttribute('aria-hidden','true');
      host.insertBefore(c,host.firstChild.nextSibling);
      const ctx=c.getContext('2d');
      let w,h,flakes=[],running=true,visible=true;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      function size(){
        w=host.clientWidth;
        h=host.id==='christmas'?(host.querySelector('.xmas-head')?.offsetHeight||480):host.clientHeight;
        if(host.id==='christmas') host.style.setProperty('--snow-h',h+'px');
        c.width=w*dpr;c.height=h*dpr;c.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
        const n=Math.round(Math.min(90,w/14));
        flakes=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.2+.6,s:Math.random()*.5+.25,d:Math.random()*Math.PI*2}));
      }
      function tick(){
        if(!running||!visible){requestAnimationFrame(tick);return;}
        ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(255,255,255,.75)';
        for(const f of flakes){
          f.y+=f.s;f.d+=.01;f.x+=Math.sin(f.d)*.3;
          if(f.y>h+4){f.y=-4;f.x=Math.random()*w;}
          ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
        }
        requestAnimationFrame(tick);
      }
      size();window.addEventListener('resize',size);
      new IntersectionObserver(e=>{visible=e[0].isIntersecting;}).observe(host);
      document.addEventListener('visibilitychange',()=>{running=!document.hidden;});
      requestAnimationFrame(tick);
    });
  })();

  // --- Date-based section visibility ---
  (function(){
    const now = new Date();
    
    // Christmas menu: promote until end of Boxing Day 2026
    const xmasEnd = new Date(2026, 11, 26, 23, 59, 59);
    if (now > xmasEnd) {
      document.querySelectorAll('#christmas, .xmas-bar, .hero-xmas-pill, .nav-xmas, .btn-xmas, .xmas-banner-wrap')
        .forEach(el => { el.style.display = 'none'; });
    }
  })();
});
