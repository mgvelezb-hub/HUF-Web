// ===== HUF · interacciones de la página =====

// 1) Nav con fondo al hacer scroll
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);
});

// 2) Menú móvil
const toggle = document.getElementById('navToggle');
const links = document.querySelector('.nav__links');
if (toggle) {
  toggle.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('open'))
  );
}

// 3) Animación de aparición al hacer scroll (reveal)
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 4) Formulario de contacto
// NOTA: por ahora solo muestra un mensaje de confirmación.
// Para recibir los envíos de verdad, hay que conectar un servicio
// (por ejemplo Formspree, Getform o el correo de HUF). Ver README.
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');
if (form) {
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!form.checkValidity()) {
      note.hidden = false;
      note.style.color = '#FF6B6B';
      note.textContent = 'Por favor completa nombre y correo.';
      return;
    }
    note.hidden = false;
    note.style.color = '#39F3C8';
    note.textContent = '¡Gracias! Hemos recibido tu mensaje. Te contactaremos pronto.';
    form.reset();
  });
}

// 5) VentureMe: movimiento horizontal ligado al scroll
// Entra desde la derecha hacia el centro y, al seguir bajando, sale de vuelta a la derecha.
const venture = document.getElementById('ventureBox');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (venture && !reduceMotion) {
  const maxShift = () => Math.min(window.innerWidth * 0.14, 130);
  const cRest = 0.72;                               // punto donde queda asentado (parte baja, bajo el pilar 3)
  let ticking = false;
  const update = () => {
    const rect = venture.getBoundingClientRect();
    const vh = window.innerHeight;
    let c = (rect.top + rect.height / 2) / vh;      // 1 = abajo · 0 = arriba
    c = Math.max(0, Math.min(1, c));
    // t = 0 en el punto de reposo; crece hacia los extremos (entrando desde abajo o saliendo por arriba)
    let t = c >= cRest ? (c - cRest) / (1 - cRest) : (cRest - c) / cRest;
    t = Math.max(0, Math.min(1, t));
    venture.style.transform = `translateX(${(t * maxShift()).toFixed(1)}px)`;
    venture.style.opacity = (1 - t * 0.55).toFixed(2);
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

// 6) Tabs interactivos: cambian al pasar el cursor o con clic, y se auto-rotan cuando no hay hover
document.querySelectorAll('.tabs').forEach((tabs) => {
  const tabBtns = Array.from(tabs.querySelectorAll('.tabs__tab'));
  const panels  = Array.from(tabs.querySelectorAll('.tabs__panel'));
  const delay   = parseInt(tabs.dataset.autoplay, 10) || 0;
  let i = 0, timer = null, hovering = false;

  const resetBars = () => tabBtns.forEach((b) => {
    const bar = b.querySelector('.tabs__bar');
    if (bar) { bar.style.transition = 'none'; bar.style.width = '0%'; }
  });
  const fillBar = () => {
    resetBars();
    if (!delay || hovering) return;
    const bar = tabBtns[i].querySelector('.tabs__bar');
    if (bar) requestAnimationFrame(() => {
      bar.style.transition = `width ${delay}ms linear`;
      bar.style.width = '100%';
    });
  };
  const render = () => {
    tabBtns.forEach((b, k) => b.classList.toggle('is-active', k === i));
    panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
  };
  const go = (n) => { i = (n + panels.length) % panels.length; render(); fillBar(); };
  const start = () => { if (delay) { clearInterval(timer); timer = setInterval(() => go(i + 1), delay); fillBar(); } };
  const stop  = () => { clearInterval(timer); resetBars(); };

  tabBtns.forEach((b, k) => {
    b.addEventListener('mouseenter', () => { i = k; render(); });
    b.addEventListener('click',      () => { i = k; render(); });
  });
  tabs.addEventListener('mouseenter', () => { hovering = true; stop(); });
  tabs.addEventListener('mouseleave', () => { hovering = false; start(); });

  render();
  start();
});
