/* =========================================
   FLAMES Predictor — High-level animations
   script.js — Part 1/4
   ========================================= */

/* ---------- Data ---------- */
const LIFE_LINES = {
  F: [
    "A bond that never breaks.",
    "Friends are the family we choose.",
    "Laughter shared is friendship doubled.",
    "True friends are rare treasures.",
    "A friend listens without judgment.",
    "Shoulders to lean on, always."
  ],
  L: [
    "Hearts beat in sync.",
    "Love makes the world brighter.",
    "Every glance tells a story.",
    "Flying hearts, endless passion.",
    "Love grows with small acts.",
    "Two souls, one rhythm."
  ],
  A: [
    "Gentle care, warm embrace.",
    "Affection is love’s softer side.",
    "Kindness speaks louder than words.",
    "Affection builds trust.",
    "Small gestures mean a lot.",
    "Warmth felt without words."
  ],
  M: [
    "Two souls, one journey.",
    "Marriage is love’s promise.",
    "Together forever, hand in hand.",
    "A bond sealed with vows.",
    "Partnership through thick and thin.",
    "Home in each other."
  ],
  E: [
    "Opposition sharpens strength.",
    "Enemies teach resilience.",
    "Conflict sparks growth.",
    "Every enemy is a hidden lesson.",
    "Tension can become understanding.",
    "Steel is forged in fire."
  ],
  S: [
    "Siblings are lifelong companions.",
    "Shared childhood, endless memories.",
    "Fights fade, love remains.",
    "Siblings are built-in best friends.",
    "A bond that time cannot break.",
    "Same roots, different branches."
  ]
};
const LETTER_TITLE = { F: "Friendship", L: "Love", A: "Affection", M: "Marriage", E: "Enemy", S: "Sibling" };

/* ---------- FLAMES algorithm ---------- */
function sanitize(name){ return name.replace(/\s+/g,'').toLowerCase(); }
function computeFlames(n1, n2){
  let a = n1.split(''); let b = n2.split('');
  for(let i = a.length - 1; i >= 0; i--){
    const idx = b.indexOf(a[i]);
    if(idx !== -1){ a.splice(i,1); b.splice(idx,1); }
  }
  const count = a.length + b.length;
  if(count === 0) return 'S';
  let flames = ['F','L','A','M','E','S']; let idx = 0;
  while(flames.length > 1){
    idx = (idx + count - 1) % flames.length;
    flames.splice(idx,1);
  }
  return flames[0];
}

/* ---------- Canvas particle system ---------- */
class Particle {
  constructor(x,y,vx,vy,size,life,color,shape='circle',rotation=0,spin=0){
    this.x=x; this.y=y; this.vx=vx; this.vy=vy; this.size=size; this.life=life; this.maxLife=life;
    this.color=color; this.shape=shape; this.rotation=rotation; this.spin=spin;
  }
  update(dt){
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 30 * dt; // gravity
    this.rotation += this.spin * dt;
    this.life -= dt;
  }
  draw(ctx){
    const t = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillStyle = this.color;
    if(this.shape === 'heart'){
      const s = this.size;
      ctx.beginPath();
      ctx.moveTo(0, -s*0.2);
      ctx.bezierCurveTo(s*0.5, -s*0.9, s*1.2, -s*0.1, 0, s*0.9);
      ctx.bezierCurveTo(-s*1.2, -s*0.1, -s*0.5, -s*0.9, 0, -s*0.2);
      ctx.closePath();
      ctx.fill();
    } else if(this.shape === 'circle'){
      ctx.beginPath();
      ctx.arc(0, 0, this.size, 0, Math.PI*2);
      ctx.fill();
    } else if(this.shape === 'shard'){
      ctx.beginPath();
      ctx.moveTo(-this.size, -this.size*0.2);
      ctx.lineTo(this.size, 0);
      ctx.lineTo(-this.size, this.size*0.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
class Emitter {
  constructor(container){
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'anim-canvas';
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.running = false;
    this.resize();
    container.appendChild(this.canvas);
    this._resizeHandler = () => this.resize();
    window.addEventListener('resize', this._resizeHandler);
    this.last = performance.now();
    this._tick = this._tick.bind(this);
  }
  resize(){
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(this.container.clientWidth * dpr);
    this.canvas.height = Math.floor(this.container.clientHeight * dpr);
    this.canvas.style.width = this.container.clientWidth + 'px';
    this.canvas.style.height = this.container.clientHeight + 'px';
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  emitHeartBurst(count=12){
    const w = this.canvas.width / (window.devicePixelRatio||1);
    const h = this.canvas.height / (window.devicePixelRatio||1);
    for(let i=0;i<count;i++){
      const x = w * (0.2 + Math.random()*0.6);
      const y = h * (0.7 + Math.random()*0.2);
      const angle = -Math.PI/2 + (Math.random()-0.5) * 0.9;
      const speed = 80 + Math.random()*160;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = 8 + Math.random()*10;
      const life = 1.6 + Math.random()*1.2;
      const color = `hsl(${340 + Math.random()*20},85%,65%)`;
      const rot = (Math.random()-0.5)*1.2;
      const spin = (Math.random()-0.5)*4;
      this.particles.push(new Particle(x,y,vx,vy,size,life,color,'heart',rot,spin));
    }
  }
  emitShardBurst(count=18){
    const w = this.canvas.width / (window.devicePixelRatio||1);
    const h = this.canvas.height / (window.devicePixelRatio||1);
    for(let i=0;i<count;i++){
      const x = w * 0.5;
      const y = h * 0.35;
      const angle = (Math.random()*Math.PI*2);
      const speed = 120 + Math.random()*260;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = 4 + Math.random()*6;
      const life = 0.6 + Math.random()*0.8;
      const hue = 40 + Math.random()*40;
      const color = `hsl(${hue},90%,60%)`;
      const rot = Math.random()*2;
      const spin = (Math.random()-0.5)*8;
      this.particles.push(new Particle(x,y,vx,vy,size,life,color,'shard',rot,spin));
    }
  }
  emitGlow(xPct=50,yPct=50){
    const w = this.canvas.width / (window.devicePixelRatio||1);
    const h = this.canvas.height / (window.devicePixelRatio||1);
    for(let i=0;i<30;i++){
      const x = w * (xPct/100 + (Math.random()-0.5)*0.06);
      const y = h * (yPct/100 + (Math.random()-0.5)*0.06);
      const vx = (Math.random()-0.5)*20;
      const vy = (Math.random()-0.5)*20;
      const size = 6 + Math.random()*18;
      const life = 1.2 + Math.random()*1.6;
      const color = `rgba(123,228,255,${0.08 + Math.random()*0.12})`;
      this.particles.push(new Particle(x,y,vx,vy,size,life,color,'circle',0,0));
    }
  }
  start(){
    if(!this.running){ this.running = true; this.last = performance.now(); requestAnimationFrame(this._tick); }
  }
  stop(){ this.running = false; }
  _tick(now){
    if(!this.running) return;
    const dt = Math.min(0.04, (now - this.last)/1000);
    this.last = now;
    for(let i=this.particles.length-1;i>=0;i--){
      const p = this.particles[i];
      p.update(dt);
      if(p.life <= 0) this.particles.splice(i,1);
    }
    this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
    for(const p of this.particles) p.draw(this.ctx);
    requestAnimationFrame(this._tick);
  }
  destroy(){
    this.stop();
    window.removeEventListener('resize', this._resizeHandler);
    if(this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}
let emitterInstance = null;
function ensureEmitter(){
  const layer = document.getElementById('animLayer');
  if(!layer) return null;
  if(!emitterInstance) emitterInstance = new Emitter(layer);
  return emitterInstance;
}

/* =========================================
   script.js — Part 2/4
   Result animations + life lines reveal
   ========================================= */

/* ---------- Result animations ---------- */
function triggerAnimation(letter){
  const em = ensureEmitter(); if(em) em.start();

  // Global burst based on letter
  switch(letter){
    case 'L': // Love
      em.emitHeartBurst(24);
      setTimeout(()=>em.emitGlow(50,60), 120);
      fullPageStorm('hearts');
      break;
    case 'F': // Friendship
      em.emitGlow(50,45);
      subtleRipple();
      fullPageStorm('hearts-soft');
      break;
    case 'A': // Affection
      em.emitGlow(50,50);
      floatingAura();
      break;
    case 'M': // Marriage
      em.emitGlow(50,50);
      ringRipple();
      break;
    case 'E': // Enemy
      em.emitShardBurst(28);
      boltFlash();
      break;
    case 'S': // Sibling
      em.emitGlow(50,50);
      siblingPop();
      break;
  }

  // Animate life lines every time
  animateLifeLines(letter);

  // Cleanup emitter after a while
  setTimeout(()=>{ if(emitterInstance){ emitterInstance.stop(); emitterInstance.particles = []; } }, 5000);
}

/* Micro SVG/DOM helpers */
function subtleRipple(){
  const layer = document.getElementById('animLayer'); if(!layer) return;
  const ring = document.createElement('div');
  ring.style.position = 'absolute';
  ring.style.left = '50%'; ring.style.top = '50%';
  ring.style.transform = 'translate(-50%,-50%)';
  ring.style.width = '260px'; ring.style.height = '260px';
  ring.style.borderRadius = '50%';
  ring.style.border = '4px solid rgba(255,255,255,0.06)';
  ring.style.pointerEvents = 'none';
  layer.appendChild(ring);
  ring.animate([{transform:'translate(-50%,-50%) scale(0.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(-50%,-50%) scale(1.15)',opacity:0}],{duration:1400,iterations:1,easing:'cubic-bezier(.2,.9,.3,1)'});
  setTimeout(()=>ring.remove(), 1500);
}
function floatingAura(){
  const layer = document.getElementById('animLayer'); if(!layer) return;
  const aura = document.createElement('div');
  aura.style.position = 'absolute';
  aura.style.left = '50%'; aura.style.top = '50%';
  aura.style.transform = 'translate(-50%,-50%)';
  aura.style.width = '420px'; aura.style.height = '420px';
  aura.style.borderRadius = '50%';
  aura.style.background = 'radial-gradient(circle, rgba(123,228,255,0.08), transparent 40%)';
  aura.style.pointerEvents = 'none';
  layer.appendChild(aura);
  aura.animate([{opacity:0,transform:'translate(-50%,-50%) scale(0.7)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:900,iterations:1});
  setTimeout(()=>aura.remove(), 2000);
}
function ringRipple(){
  const layer = document.getElementById('animLayer'); if(!layer) return;
  const wrap = document.createElement('div');
  wrap.style.position = 'absolute';
  wrap.style.left = '50%'; wrap.style.top = '50%';
  wrap.style.transform = 'translate(-50%,-50%)';
  wrap.style.pointerEvents = 'none';
  wrap.innerHTML = `
    <svg class="ring-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="40" cy="60" r="18" stroke="rgba(255,255,255,0.10)" stroke-width="4" fill="none" />
      <circle cx="80" cy="60" r="18" stroke="rgba(255,255,255,0.10)" stroke-width="4" fill="none" />
    </svg>`;
  layer.appendChild(wrap);
  wrap.animate([{opacity:0,transform:'translate(-50%,-50%) scale(0.7)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1)'});
  setTimeout(()=>wrap.remove(), 1800);
}
function boltFlash(){
  const layer = document.getElementById('animLayer'); if(!layer) return;
  const bolt = document.createElement('div');
  bolt.style.position = 'absolute';
  bolt.style.left = '50%'; bolt.style.top = '35%';
  bolt.style.transform = 'translate(-50%,-50%)';
  bolt.style.pointerEvents = 'none';
  bolt.innerHTML = `
    <svg class="bolt-svg" viewBox="0 0 40 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff200"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient></defs>
      <path d="M20 0 L30 30 L18 30 L28 80 L10 40 L22 40 Z" fill="url(#g)"/>
    </svg>`;
  layer.appendChild(bolt);
  bolt.animate([{opacity:0,transform:'translate(-50%,-50%) scale(0.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:240});
  setTimeout(()=>bolt.remove(), 1200);
  const res = document.querySelector('.result-letter');
  if(res){ res.animate([{transform:'translateY(0)'},{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:600}); }
}
function siblingPop(){
  const layer = document.getElementById('animLayer'); if(!layer) return;
  const wrap = document.createElement('div');
  wrap.style.position = 'absolute';
  wrap.style.left = '50%'; wrap.style.top = '50%';
  wrap.style.transform = 'translate(-50%,-50%)';
  wrap.style.pointerEvents = 'none';
  wrap.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><div class="sib-dot">K</div><div class="sib-dot">U</div></div>`;
  layer.appendChild(wrap);
  wrap.animate([{transform:'translate(-50%,-50%) scale(0.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1)'});
  setTimeout(()=>wrap.remove(), 1800);
}

/* ---------- Life lines animation ---------- */
function animateLifeLines(letter){
  const lifeLinesEl = document.getElementById('lifeLines');
  if(!lifeLinesEl) return;
  const lines = Array.from(lifeLinesEl.querySelectorAll('.line'));
  lines.forEach((ln, i) => {
    setTimeout(()=>{
      ln.classList.add('show');
      ln.animate(
        [
          {transform:'translateY(12px) scale(0.95)', opacity:0},
          {transform:'translateY(0) scale(1.05)', opacity:1},
          {transform:'translateY(0) scale(1)', opacity:1}
        ],
        {duration:600, easing:'cubic-bezier(.2,.9,.3,1)'}
      );
      setTimeout(()=> ln.classList.add('pulse'), 800 + (i*100));
      const em = ensureEmitter();
      if(em){
        em.emitHeartBurst(6);
        em.emitGlow(50, 50);
        em.start();
      }
    }, i * 180);
  });

  if(letter === 'L' || letter === 'F'){
    const em = ensureEmitter();
    if(em){
      for(let t=0;t<7;t++){
        setTimeout(()=> em.emitHeartBurst(20 + Math.floor(Math.random()*8)), t*220);
      }
      em.start();
      setTimeout(()=>{ em.stop(); em.particles = []; }, 4800);
    }
    fullPageStorm('hearts');
  }
}

/* =========================================
   script.js — Part 3/4
   Overlay + redirect + page handlers
   ========================================= */

/* ---------- Full page heart storm overlay ---------- */
function fullPageStorm(type='hearts'){
  if(document.querySelector('.heart-storm')) return;
  const overlay = document.createElement('div');
  overlay.className = 'heart-storm';
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '45';
  overlay.style.overflow = 'hidden';
  document.body.appendChild(overlay);

  const spawn = (count=30, variant='hearts') => {
    for(let i=0;i<count;i++){
      const h = document.createElement('div');
      h.style.position = 'absolute';
      h.style.left = (Math.random()*100) + '%';
      h.style.top = (60 + Math.random()*30) + '%';
      const size = 10 + Math.random()*28;
      h.style.width = size + 'px';
      h.style.height = size + 'px';
      h.style.opacity = 0;
      h.style.borderRadius = '6px';
      h.style.pointerEvents = 'none';

      if(variant.includes('hearts')){
        h.style.background = 'radial-gradient(circle at 30% 30%, #ff9aa2, #ff6b81)';
        h.style.clipPath = 'path("M10 30 C 10 20 0 12 6 6 C 12 0 20 6 20 6 C 26 12 16 20 16 30 Z")';
      } else {
        h.style.background = 'linear-gradient(90deg,#ff9aa2,#7be4ff)';
      }

      overlay.appendChild(h);
      const dx = (Math.random()*120) - 60;
      const dy = - (120 + Math.random()*260);
      const dur = 2200 + Math.random()*1400;
      h.animate(
        [
          {opacity:0, transform:`translateY(0) scale(${0.8 + Math.random()*0.2}) rotate(${(Math.random()*40)-20}deg)`},
          {opacity:0.95, transform:`translate(${dx}px, ${dy*0.5}px) scale(1) rotate(${(Math.random()*40)-20}deg)`},
          {opacity:0, transform:`translate(${dx*1.2}px, ${dy}px) scale(1.1) rotate(${(Math.random()*40)-20}deg)`}
        ],
        {duration: dur, easing:'cubic-bezier(.2,.9,.3,1)', iterations:1}
      );
      setTimeout(()=>{ if(h && h.parentNode) h.parentNode.removeChild(h); }, dur + 80);
    }
  };

  spawn(40, type);
  setTimeout(()=> spawn(28, type), 260);
  setTimeout(()=> spawn(22, type), 520);
  setTimeout(()=>{ if(overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 5200);
}

/* ---------- Redirect helper (index -> result) ---------- */
function redirectToResult(letter){
  window.location.href = `result.html?res=${encodeURIComponent(letter)}`;
}

/* ---------- Index page handlers (guarded) ---------- */
const calcBtn = document.getElementById('calcBtn');
const clearBtn = document.getElementById('clearBtn');
const name1Input = document.getElementById('name1');
const name2Input = document.getElementById('name2');
const playNow = document.getElementById('playNow');
const themeToggle = document.getElementById('themeToggle');

if(calcBtn && name1Input && name2Input){
  calcBtn.addEventListener('click', ()=>{
    const n1 = sanitize(name1Input.value || '');
    const n2 = sanitize(name2Input.value || '');
    if(!n1 || !n2){ alert('Please enter both names'); return; }
    const letter = computeFlames(n1,n2);
    redirectToResult(letter);
  });
  if(clearBtn){
    clearBtn.addEventListener('click', ()=>{
      name1Input.value = '';
      name2Input.value = '';
    });
  }
  [name1Input, name2Input].forEach(inp=>{
    inp.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') calcBtn.click(); });
  });
  document.addEventListener('DOMContentLoaded', ()=>{
    name1Input.value = 'Romeo';
    name2Input.value = 'Juliet';
  });
}

if(playNow){
  playNow.addEventListener('click', ()=>{
    const el = document.getElementById('play'); if(el) el.scrollIntoView({behavior:'smooth'});
  });
}

/* ---------- Contact page handlers (guarded) ---------- */
const contactForm = document.getElementById('contactForm');
const contactClear = document.getElementById('contactClear');
if(contactForm){
  contactForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const cname = document.getElementById('cname').value.trim();
    const cemail = document.getElementById('cemail').value.trim();
    const cmsg = document.getElementById('cmsg').value.trim();
    if(!cname || !cemail || !cmsg){ alert('Please fill all fields'); return; }
    alert('Thanks, ' + cname + '! This is a demo contact form.');
    contactForm.reset();
  });
  if(contactClear) contactClear.addEventListener('click', ()=>contactForm.reset());
}

/* =========================================
   script.js — Part 4/4
   Theme toggle + result bootstrap
   ========================================= */

/* ---------- Theme toggle (shared) ---------- */
function applyLightTheme(){
  document.documentElement.style.setProperty('--bg','#f6f8fb');
  document.documentElement.style.setProperty('--card','#ffffff');
  document.documentElement.style.setProperty('--muted','#475569');
  document.documentElement.style.setProperty('--accent','#ff6b81');
  document.body.style.background = 'linear-gradient(180deg,#f6f8fb,#e9eef6)';
  document.body.style.color = '#071021';
}
function applyDarkTheme(){
  document.documentElement.style.setProperty('--bg','#0f1115');
  document.documentElement.style.setProperty('--card','#0f1720');
  document.documentElement.style.setProperty('--muted','#9aa4b2');
  document.body.style.background = 'linear-gradient(180deg,#071021,#0f1720)';
  document.body.style.color = '#e6eef6';
}
function toggleTheme(){
  const current = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if(current === '#0f1115') applyLightTheme(); else applyDarkTheme();
}
window.toggleTheme = toggleTheme;
if(themeToggle) themeToggle.addEventListener('click', toggleTheme);

/* ---------- Result page bootstrap ---------- */
function initResultPage(){
  const params = new URLSearchParams(window.location.search);
  const letter = (params.get('res') || '').toUpperCase();
  if(!letter || !['F','L','A','M','E','S'].includes(letter)){
    window.location.href = 'index.html';
    return;
  }
  const resultLetterEl = document.getElementById('resultLetter');
  const resultTitleEl = document.getElementById('resultTitle');
  const lifeLinesEl = document.getElementById('lifeLines');
  if(resultLetterEl) resultLetterEl.textContent = letter;
  if(resultTitleEl) resultTitleEl.textContent = LETTER_TITLE[letter] || '';

  const pool = LIFE_LINES[letter] || [];
  const chosen = [];
  const copy = pool.slice();
  while(chosen.length < Math.min(6, copy.length)){
    const r = Math.floor(Math.random() * copy.length);
    chosen.push(copy.splice(r,1)[0]);
  }
  if(lifeLinesEl){
    lifeLinesEl.innerHTML = '';
    chosen.forEach(text => {
      const div = document.createElement('div');
      div.className = 'line';
      div.textContent = text;
      lifeLinesEl.appendChild(div);
    });
  }
  triggerAnimation(letter);
}

/* Uncomment this for auto-init on result.html:
   document.addEventListener('DOMContentLoaded', initResultPage);
*/