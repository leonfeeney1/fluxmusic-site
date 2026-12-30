// Reveal on scroll + liquid-glass phone tilt, respecting reduced motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = ''; }
  }), { threshold: .12 });
  document.querySelectorAll('.card,.panel').forEach(el => {
    el.style.opacity = 0; el.style.transform = 'translateY(18px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease, border-color .3s'; io.observe(el);
  });
  const phone = document.querySelector('.phone');
  if (phone && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * 8, y = (e.clientY / innerHeight - .5) * -8;
      phone.style.transform = `rotate(2deg) rotateY(${x}deg) rotateX(${y}deg)`;
    }, { passive: true });
  }
}
