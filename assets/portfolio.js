const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const desktop = window.matchMedia('(min-width: 1024px)');
const contacts = document.getElementById('contact-channels');

function placeContacts() {
  const slot = document.getElementById(desktop.matches ? 'desktop-contact' : 'mobile-contact');
  slot.append(contacts);
}

placeContacts();
desktop.addEventListener('change', placeContacts);

function activateTab(activeTab) {
  for (const tab of tabs) {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).classList.toggle('hidden', !selected);
  }
}

function syncTabWithLocation() {
  const currentTab = tabs.find(tab => '#' + tab.dataset.tab === window.location.hash);
  activateTab(currentTab ?? tabs[0]);
}

function selectTab(tab) {
  const fragment = '#' + tab.dataset.tab;
  if (window.location.hash !== fragment) {
    history.pushState(null, '', fragment);
  }
  activateTab(tab);
  window.scrollTo(0, 0);
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const last = tabs.length - 1;
    const targetByKey = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last
    };
    if (!Object.hasOwn(targetByKey, event.key)) return;
    event.preventDefault();
    const target = tabs[targetByKey[event.key]];
    selectTab(target);
    target.focus({ preventScroll: true });
  });
}

syncTabWithLocation();
window.addEventListener('hashchange', syncTabWithLocation);

const filters = document.querySelectorAll('[data-filter]');
const groups = document.querySelectorAll('.project-group');
const projectCount = document.getElementById('project-count-label');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    const category = filter.dataset.filter;
    for (const group of groups) {
      group.classList.toggle('hidden', category !== 'todos' && group.id !== 'projects-' + category);
    }
    const visibleProjects = document.querySelectorAll('.project-group:not(.hidden) [data-project]').length;
    projectCount.textContent = visibleProjects + (visibleProjects === 1 ? ' PROYECTO' : ' PROYECTOS');
  });
}

const copyFeedback = document.getElementById('copy-feedback');
const copyIcon = document.getElementById('copy-link-icon');
let copyFeedbackTimer;

document.getElementById('copy-link-btn').addEventListener('click', async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  clearTimeout(copyFeedbackTimer);
  try {
    await navigator.clipboard.writeText(url);
    copyIcon.textContent = 'check';
    copyFeedback.textContent = 'Enlace copiado al portapapeles.';
    copyFeedbackTimer = setTimeout(() => {
      copyIcon.textContent = 'content_copy';
      copyFeedback.textContent = '';
    }, 2200);
  } catch {
    copyIcon.textContent = 'content_copy';
    copyFeedback.textContent = 'Enlace del portafolio: ' + url;
  }
});

const logoCarousel = document.querySelector('.logo-carousel');
const logoTrack = logoCarousel.querySelector('.logo-carousel-track');
const logos = logoTrack.firstElementChild;
const logoCopy = logos.cloneNode(true);
logoCopy.setAttribute('aria-hidden', 'true');
logoTrack.append(logoCopy);

const logoViewport = logoCarousel.querySelector('.logo-carousel-viewport');
const logoToggle = logoCarousel.querySelector('.logo-carousel-toggle');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncLogoMotion() {
  logoCarousel.classList.toggle('is-playing', !reduceMotion.matches);
  logoToggle.hidden = reduceMotion.matches;
  logoToggle.textContent = 'Pausar';
  logoViewport.scrollLeft = 0;
}

syncLogoMotion();
reduceMotion.addEventListener('change', syncLogoMotion);
logoToggle.addEventListener('click', () => {
  const playing = logoCarousel.classList.toggle('is-playing');
  logoToggle.textContent = playing ? 'Pausar' : 'Reproducir';
  if (playing) logoViewport.scrollLeft = 0;
});
