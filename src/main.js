import './style.css';
import { projects, experiences, contributions, skills } from './content.js';

// Content is maintained in content.js and bundled with the site.
const renderMetrics = (metrics) => metrics.map(([value, label]) =>
  `<div><strong>${value}</strong><span>${label}</span></div>`
).join('');

document.querySelector('#project-list').innerHTML = projects.map((project, index) => `
  <article class="project project-${project.theme}">
    <button class="project-open" type="button" data-project="${index}" aria-haspopup="dialog" aria-label="Explore ${project.name}">
      <div class="project-art" aria-hidden="true">
        <div class="art-signal"></div>
        <div class="art-ui">
          <div class="art-top"><span>${project.name}</span><i></i><i></i><i></i></div>
          <div class="art-content">
            <strong>${project.metrics[0][0]}</strong><span>${project.metrics[0][1]}</span>
            <div class="art-flow">${project.diagram.map((step) => `<span>${step}</span>`).join('')}</div>
          </div>
        </div>
      </div>
      <div class="project-caption"><div><p class="micro">${project.category}</p><h3>${project.name}</h3></div><span class="project-icon" aria-hidden="true">+</span></div>
      <p class="project-summary">${project.summary}</p>
    </button>
  </article>
`).join('');

document.querySelector('#experience-list').innerHTML = experiences.map((experience) => `
  <article><p class="micro">${experience.date} · ${experience.place}</p><h3>${experience.organization}</h3>
  <p class="role">${experience.role}</p><p>${experience.text}</p></article>
`).join('');

const renderContributions = (entries) => entries.map(([organization, count, text]) => `
  <article><div><h3>${organization}</h3><span class="micro">${count}</span></div><p>${text}</p></article>
`).join('');

document.querySelector('#contribution-list').innerHTML = `
  ${renderContributions(contributions.slice(0, 6))}
  <details class="more-contributions"><summary>See all 15 organizations</summary><div class="contributions">
    ${renderContributions(contributions.slice(6))}
  </div></details>
`;
document.querySelector('#skill-list').innerHTML = skills.map((skill) => `<span>${skill}</span>`).join('');

const dialog = document.querySelector('.case-dialog');
const closeButton = dialog.querySelector('.dialog-close');
let projectTrigger;

document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = projects[Number(button.dataset.project)];
    dialog.querySelector('#case-category').textContent = project.category;
    dialog.querySelector('#case-title').textContent = project.name;
    dialog.querySelector('#case-summary').textContent = project.summary;
    dialog.querySelector('#case-metrics').innerHTML = renderMetrics(project.metrics);
    dialog.querySelector('#case-details').innerHTML = project.details.map((detail) => `<li>${detail}</li>`).join('');
    dialog.querySelector('#case-link').href = project.url;
    projectTrigger = button;
    dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus();
  });
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => projectTrigger?.focus({ preventScroll: true }));

const navigation = [...document.querySelectorAll('.header nav a')];
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const link = navigation.find((item) => item.hash === '#' + entry.target.id);
    if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-16% 0px -64% 0px' });
navigation.forEach((link) => observer.observe(document.querySelector(link.hash)));

import('./atlas.js').then(({ createAtlas }) => createAtlas(document.querySelector('.atlas-stage')))
  .catch(() => {}); // Section links remain available if the 3D module cannot load.
