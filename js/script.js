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
  const screen = tour.querySelector('.cinematic-screen');
  const siteFrame = tour.querySelector('.screen-site');
  const steps = [...tour.querySelectorAll('.scene-step')];
  const panels = [...tour.querySelectorAll('[data-panel]')];
  const progress = [...tour.querySelectorAll('.scene-progress i')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileScene = window.matchMedia('(max-width: 620px)');
  let current = -1;
  let currentPanel = -1;
  let frame = 0;
  let siteReady = false;
  let siteStart = window.innerHeight * (mobileScene.matches ? 3.4 : 2.9);
  let siteMax = 0;
  let lastSiteMode = false;

  const clamp = value => Math.max(0, Math.min(1, value));
  const smoothstep = (start, end, value) => {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  };

  function updateLayout() {
    if (!siteReady) return;
    const inner = siteFrame.contentDocument;
    if (!inner) return;
    siteStart = window.innerHeight * (mobileScene.matches ? 3.4 : 2.9);
    siteMax = Math.max(0, Math.max(inner.documentElement.scrollHeight, inner.body.scrollHeight) - siteFrame.clientHeight);
    tour.style.height = `${Math.ceil(siteStart + siteMax + window.innerHeight)}px`;
    scheduleTourUpdate();
  }

  function scrollToEmbedded(hash) {
    if (hash === '#inicio') {
      window.scrollTo({ top: tour.offsetTop, behavior: 'smooth' });
      return true;
    }
    if (!siteReady) return false;
    const inner = siteFrame.contentDocument;
    const target = inner?.getElementById(hash.slice(1));
    if (!target) return false;
    const targetY = target.getBoundingClientRect().top + siteFrame.contentWindow.scrollY;
    window.scrollTo({ top: tour.offsetTop + siteStart + targetY, behavior: 'smooth' });
    return true;
  }

  function setupEmbeddedSite() {
    if (siteReady || reducedMotion.matches) return;
    const inner = siteFrame.contentDocument;
    const innerWindow = siteFrame.contentWindow;
    if (!inner?.body || !innerWindow) return;
    siteReady = true;
    document.documentElement.classList.add('immersive-ready');

    innerWindow.addEventListener('wheel', event => {
      event.preventDefault();
      window.scrollBy(0, event.deltaY);
    }, { passive: false });
    let touchY = 0;
    innerWindow.addEventListener('touchstart', event => { touchY = event.touches[0]?.clientY ?? 0; }, { passive: true });
    innerWindow.addEventListener('touchmove', event => {
      const nextY = event.touches[0]?.clientY ?? touchY;
      event.preventDefault();
      window.scrollBy(0, touchY - nextY);
      touchY = nextY;
    }, { passive: false });
    inner.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
      if (scrollToEmbedded(link.getAttribute('href'))) event.preventDefault();
    }));
    const layoutObserver = new ResizeObserver(updateLayout);
    layoutObserver.observe(inner.body);
    layoutObserver.observe(siteFrame);
    updateLayout();
  }

  siteFrame.addEventListener('load', setupEmbeddedSite);
  if (siteFrame.contentDocument?.URL && new URL(siteFrame.contentDocument.URL).pathname.endsWith('/site-content.html') && siteFrame.contentDocument.readyState === 'complete') setupEmbeddedSite();
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if (scrollToEmbedded(link.getAttribute('href'))) event.preventDefault();
  }));

  function updateTour() {
    frame = 0;
    const rect = tour.getBoundingClientRect();
    const stage = Math.max(0, -rect.top);
    const position = clamp(stage / siteStart);
    const open = reducedMotion.matches ? 1 : smoothstep(.03, mobileScene.matches ? .55 : .32, position);
    const zoom = reducedMotion.matches ? 0 : smoothstep(mobileScene.matches ? .25 : .30, mobileScene.matches ? .77 : .70, position);
    const screenOpacity = reducedMotion.matches ? 1 : smoothstep(.25, .48, position);
    const siteMode = siteReady && stage >= siteStart - 70;

    frameElement.style.setProperty('--scene-open', open.toFixed(3));
    frameElement.style.setProperty('--screen-opacity', screenOpacity.toFixed(3));
    frameElement.style.setProperty('--lid-angle', `${Math.round(-72 * (1 - open))}deg`);
    const targetScale = Math.min(2.15, window.innerWidth * .94 / (frameElement.offsetWidth * .54), window.innerHeight * .88 / (frameElement.offsetHeight * .538));
    frameElement.style.setProperty('--scene-scale', (1 + zoom * (targetScale - 1)).toFixed(3));
    frameElement.style.setProperty('--scene-exit', '0');
    const cloudProgress = siteReady ? clamp(stage / (siteStart + siteMax)) : position;
    frameElement.style.setProperty('--mist-x', `${Math.round(-45 + cloudProgress * 220)}px`);
    frameElement.style.setProperty('--mist-y', `${Math.round(20 - cloudProgress * 160)}px`);
    sticky.style.setProperty('--heading-hide', (reducedMotion.matches ? 0 : smoothstep(.11, .26, position)).toFixed(3));
    tour.style.setProperty('--copy-hide', (reducedMotion.matches ? 0 : smoothstep(.16, .29, position)).toFixed(3));

    const panelIndex = position < .60 ? 0 : position < .80 ? 1 : 2;
    if (panelIndex !== currentPanel) {
      currentPanel = panelIndex;
      panels.forEach((panel, index) => {
        panel.classList.toggle('is-active', index === panelIndex);
        panel.setAttribute('aria-hidden', String(index !== panelIndex));
      });
    }

    screen.classList.toggle('site-mode', siteMode);
    tour.classList.toggle('site-scroll-active', siteMode);
    if (siteMode !== lastSiteMode) {
      lastSiteMode = siteMode;
      requestAnimationFrame(updateLayout);
    }
    screen.querySelector('.product-shell').setAttribute('aria-hidden', String(siteMode));
    siteFrame.setAttribute('aria-hidden', String(!siteMode));
    siteFrame.tabIndex = siteMode ? 0 : -1;
    if (siteMode) {
      const siteScroll = Math.min(siteMax, Math.max(0, stage - siteStart));
      if (Math.abs(siteFrame.contentWindow.scrollY - siteScroll) > 1) siteFrame.contentWindow.scrollTo(0, siteScroll);
    } else if (siteReady && siteFrame.contentWindow.scrollY !== 0) {
      siteFrame.contentWindow.scrollTo(0, 0);
    }

    const next = siteMode ? 4 : position < .30 ? 0 : position < .60 ? 1 : position < .80 ? 2 : 3;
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
  window.addEventListener('resize', () => { updateLayout(); scheduleTourUpdate(); });
  reducedMotion.addEventListener('change', scheduleTourUpdate);
}
