const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const intro = document.querySelector('.intro-overlay');

if (intro) {
  const finishIntro = () => {
    if (intro.classList.contains('is-leaving')) return;
    intro.classList.add('is-leaving');
    window.setTimeout(() => intro.remove(), 600);
  };
  intro.querySelector('.intro-skip').addEventListener('click', finishIntro);
  window.setTimeout(finishIntro, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 2100);
}

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
document.getElementById('year').textContent = new Date().getFullYear();

const tour = document.querySelector('.scene-tour');
if (tour) {
  const frameElement = tour.querySelector('.cinematic-frame');
  const sticky = tour.querySelector('.cinematic-sticky');
  const steps = [...tour.querySelectorAll('.scene-step')];
  const panels = [...tour.querySelectorAll('[data-panel]')];
  const progress = [...tour.querySelectorAll('.scene-progress i')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let currentPanel = -1;
  let frame = 0;

  const clamp = value => Math.max(0, Math.min(1, value));
  const smoothstep = (start, end, value) => {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  };

  function updateTour() {
    frame = 0;
    const rect = tour.getBoundingClientRect();
    const distance = Math.max(1, rect.height - window.innerHeight);
    const position = clamp(-rect.top / distance);
    const open = reducedMotion.matches ? 1 : smoothstep(.02, .27, position);
    const zoom = reducedMotion.matches ? 0 : smoothstep(.24, .52, position);
    const screenOpacity = reducedMotion.matches ? 1 : smoothstep(.19, .34, position);
    const exit = reducedMotion.matches ? 0 : smoothstep(.94, 1, position);

    frameElement.style.setProperty('--scene-open', open.toFixed(3));
    frameElement.style.setProperty('--screen-opacity', screenOpacity.toFixed(3));
    const targetScale = Math.min(2.15, window.innerWidth * .95 / (frameElement.offsetWidth * .54));
    frameElement.style.setProperty('--scene-scale', (1 + zoom * (targetScale - 1)).toFixed(3));
    frameElement.style.setProperty('--scene-exit', exit.toFixed(3));
    frameElement.style.setProperty('--mist-x', `${Math.round(-45 + position * 110)}px`);
    frameElement.style.setProperty('--mist-y', `${Math.round(20 - position * 80)}px`);
    sticky.style.setProperty('--heading-hide', (reducedMotion.matches ? 0 : smoothstep(.11, .26, position)).toFixed(3));
    tour.style.setProperty('--copy-hide', (reducedMotion.matches ? 0 : smoothstep(.16, .29, position)).toFixed(3));

    const panelIndex = position < .57 ? 0 : position < .77 ? 1 : 2;
    if (panelIndex !== currentPanel) {
      currentPanel = panelIndex;
      panels.forEach((panel, index) => {
        panel.classList.toggle('is-active', index === panelIndex);
        panel.setAttribute('aria-hidden', String(index !== panelIndex));
      });
    }

    const targetY = window.innerHeight * 0.58;
    let next = 0;
    let closest = Infinity;
    steps.forEach((step, index) => {
      const rect = step.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - targetY);
      if (distance < closest) { closest = distance; next = index; }
    });
    if (next === current) return;
    current = next;
    steps.forEach((step, index) => step.classList.toggle('is-active', index === next));
    progress.forEach((mark, index) => mark.classList.toggle('active', index === next));
  }

  function scheduleTourUpdate() {
    if (!frame) frame = requestAnimationFrame(updateTour);
  }

  document.documentElement.classList.add('scene-ready');
  updateTour();
  window.addEventListener('scroll', scheduleTourUpdate, { passive: true });
  window.addEventListener('resize', scheduleTourUpdate);
  reducedMotion.addEventListener('change', scheduleTourUpdate);
}
