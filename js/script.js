const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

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
  const stage = tour.querySelector('.scene-stage');
  const steps = [...tour.querySelectorAll('.scene-step')];
  const panels = [...tour.querySelectorAll('[data-panel]')];
  const progress = [...tour.querySelectorAll('.scene-progress i')];
  let current = -1;
  let frame = 0;

  function updateTour() {
    frame = 0;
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
    stage.dataset.active = String(next);
    steps.forEach((step, index) => step.classList.toggle('is-active', index === next));
    panels.forEach((panel, index) => panel.setAttribute('aria-hidden', String(index !== next)));
    progress.forEach((mark, index) => mark.classList.toggle('active', index === next));
  }

  function scheduleTourUpdate() {
    if (!frame) frame = requestAnimationFrame(updateTour);
  }

  document.documentElement.classList.add('scene-ready');
  updateTour();
  window.addEventListener('scroll', scheduleTourUpdate, { passive: true });
  window.addEventListener('resize', scheduleTourUpdate);
}
