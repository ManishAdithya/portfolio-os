/* Profile content stays in content.js. Motion enhances ordinary document flow. */
(() => {
  'use strict';
  const data = window.PORTFOLIO;
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  function requestFrame() {
    dispatchEvent(new Event('portfolio-layout'));
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function externalLink(label, url, className = 'text-link') {
    const link = element('a', className, label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function tags(items) {
    const list = element('ul', 'tech-list');
    items.forEach(item => list.append(element('li', '', item)));
    return list;
  }
  $$('[data-name]').forEach(node => { node.textContent = data.name; });
  $('#hero-tagline').textContent = data.tagline;
  $('#location').textContent = data.location;
  (data.about || []).forEach(paragraph => $('#about-body').append(element('p', '', paragraph)));
  (data.facts || []).forEach(([label, value]) => {
    const fact = element('dl', 'fact');
    fact.append(element('dt', '', label), element('dd', '', value));
    $('#facts').append(fact);
  });
  if (data.education?.length) {
    $('#education').append(element('span', 'eyebrow', 'Education'));
    data.education.forEach(item => $('#education').append(element('p', '', [item.degree, item.school, item.period].filter(Boolean).join(' · '))));
  }
  if (data.experience?.length) {
    $('#experience').hidden = false;
    data.experience.forEach(item => {
      const entry = element('article', 'skill-group');
      entry.append(element('h3', '', `${item.role} · ${item.company}`), element('p', '', item.period));
      (item.points || []).forEach(point => entry.append(element('p', '', point)));
      $('#experience').append(entry);
    });
  }

  const projects = data.projects || [];
  const projectDialog = $('#project-dialog');
  const palettes = {
    'bvi-navigation': ['#102c2d', '#a7d6ca'],
    bhashify: ['#e8ede6', '#92502e'],
    preptrack: ['#b5cbbf', '#275e52'],
    'pyq-lens': ['#152023', '#f3b48b'],
    sentra: ['#0d1a17', '#2fd6a0'],
    quietweb: ['#0b0b0b', '#c6f24e']
  };
  const categories = { 'bvi-navigation': 'Assistive AI / Computer vision', bhashify: 'Language / Applied AI', preptrack: 'Community / Full stack', 'pyq-lens': 'Education / Machine learning', sentra: 'Security / Biometrics', quietweb: 'Privacy / Browser extension' };
  const knownPosters = new Set(['bvi-navigation', 'bhashify', 'preptrack', 'pyq-lens', 'sentra', 'quietweb']);
  function posterFor(project) {
    return project.image || (knownPosters.has(project.id) ? `assets/${project.id}-poster.jpg` : '');
  }
  function projectLinks(project, root) {
    if (project.links?.live) root.append(externalLink('Visit project', project.links.live, 'button primary'));
    if (project.links?.code) root.append(externalLink('Source on GitHub', project.links.code));
  }
  function openProject(project) {
    const detail = $('#project-detail');
    detail.replaceChildren();
    const title = element('h2', '', project.title);
    title.id = 'project-title';
    detail.append(title);
    const poster = posterFor(project);
    if (poster) {
      const image = element('img', 'project-detail-image');
      image.src = poster;
      image.alt = `${project.title} project preview`;
      detail.append(image);
    }
    detail.append(element('p', 'project-description', project.description));
    const highlights = element('ul', 'project-highlights');
    (project.highlights || []).forEach(text => highlights.append(element('li', '', text)));
    detail.append(highlights, tags(project.tech || []));
    const links = element('div', 'project-actions');
    projectLinks(project, links);
    detail.append(links);
    projectDialog.showModal();
  }
  projects.forEach((project, index) => {
    const scene = element('article', 'project-scene');
    scene.id = project.id;
    scene.dataset.projectIndex = index;
    scene.style.setProperty('--layer', String(index + 5));
    const jumpLink = element('a', '', project.title);
    jumpLink.href = `#${project.id}`;
    $('#project-index').append(jumpLink);
    const [background, accent] = palettes[project.id] || ['#102c2d', '#a7d6ca'];
    scene.style.setProperty('--project-bg', background);
    scene.style.setProperty('--project-accent', accent);
    const stage = element('div', 'project-stage');
    const info = element('div', 'project-info');
    const title = element('h3', '', project.title);
    title.id = `${project.id}-title`;
    scene.setAttribute('aria-labelledby', title.id);
    info.append(element('p', 'eyebrow', categories[project.id] || 'Software project'), title, element('p', 'project-tagline', project.tagline), tags((project.tech || []).slice(0, 5)));
    const actions = element('div', 'project-actions');
    const details = element('button', 'button primary', 'Explore project');
    details.type = 'button';
    details.setAttribute('aria-haspopup', 'dialog');
    details.addEventListener('click', () => openProject(project));
    actions.append(details);
    if (project.links?.code) actions.append(externalLink('GitHub', project.links.code));
    if (project.links?.live) actions.append(externalLink('Live site', project.links.live));
    info.append(actions);
    const media = element('div', 'project-media');
    const figure = element('figure');
    const imageWrap = element('div', 'project-image-wrap');
    const image = element('img');
    const poster = posterFor(project);
    if (poster) {
      image.src = poster;
      image.alt = `${project.title} project preview`;
      image.loading = 'lazy';
      image.decoding = 'async';
      imageWrap.append(image);
    }
    const caption = element('figcaption');
    caption.append(element('span', '', project.title));
    if (project.links?.demo) {
      const play = element('button', 'demo-button', 'Play demo');
      play.type = 'button';
      play.setAttribute('aria-pressed', 'false');
      // A video demo (mp4/webm) plays in a <video> over the poster; a GIF demo swaps the image.
      const isVideo = /\.(mp4|webm)$/i.test(project.links.demo);
      let video = null;
      const showVideo = playing => {
        if (playing) {
          video = element('video');
          // Demos play muted; one marked demoSound keeps its audio and shows controls for volume.
          const sound = !!project.demoSound;
          Object.assign(video, { src: project.links.demo, muted: !sound, controls: sound, loop: true, playsInline: true });
          video.setAttribute('aria-label', `${project.title} demonstration`);
          if (poster) video.poster = poster;
          imageWrap.append(video);
          video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
        } else {
          video?.remove();
          video = null;
        }
        image.hidden = playing;
      };
      const showGif = playing => {
        if (!image.parentElement) imageWrap.append(image);
        if (playing) {
          image.src = project.links.demo;
          image.alt = `${project.title} demonstration`;
        } else if (poster) {
          image.src = poster;
          image.alt = `${project.title} project preview`;
        } else {
          image.remove();
          image.removeAttribute('src');
        }
      };
      play.addEventListener('click', () => {
        const playing = play.getAttribute('aria-pressed') !== 'true';
        imageWrap.classList.toggle('is-playing', playing);
        (isVideo ? showVideo : showGif)(playing);
        play.setAttribute('aria-pressed', String(playing));
        play.textContent = playing ? 'Stop demo' : 'Play demo';
      });
      caption.append(play);
    }
    figure.append(imageWrap, caption);
    media.append(figure);
    if (project.highlights?.length) media.append(element('p', 'project-summary', project.highlights[0]));
    stage.append(info, media);
    scene.append(stage);
    $('#projects').append(scene);
  });
  if (!projects.length) $('#work').hidden = true;

  const skillGroups = new Map();
  (data.skills || []).forEach(skill => {
    const group = skill.group || 'Skills';
    if (!skillGroups.has(group)) skillGroups.set(group, []);
    skillGroups.get(group).push(skill.name);
  });
  skillGroups.forEach((skills, group) => {
    const section = element('div', 'skill-group reveal');
    const list = element('ul');
    skills.forEach(skill => list.append(element('li', '', skill)));
    section.append(element('h3', '', group), list);
    $('#skills').append(section);
  });
  if (!skillGroups.size) $('#toolkit').hidden = true;

  const posts = data.blog?.posts || [];
  function renderPosts(filter) {
    const shown = posts.filter(post => filter === 'All' || post.kind === filter);
    $('#posts').replaceChildren();
    shown.forEach(post => {
      const link = externalLink('', post.url, 'post');
      const meta = element('div', 'post-meta');
      const date = post.date ? new Date(`${post.date}T12:00:00`) : null;
      const formatted = date && !Number.isNaN(date.valueOf()) ? date.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '';
      meta.append(element('span', '', post.kind), element('span', '', formatted));
      const text = element('div');
      text.append(element('h3', '', post.title), element('p', '', post.summary));
      link.append(meta, text, element('span', 'post-read', post.minutes ? `${post.minutes} min read` : 'Read article'));
      $('#posts').append(link);
    });
    $$('#writing-filters button').forEach(button => button.setAttribute('aria-pressed', String(button.textContent === filter)));
    $('#post-status').textContent = `${shown.length} articles shown`;
    requestFrame();
  }
  ['All', ...new Set(posts.map(post => post.kind).filter(Boolean))].forEach(filter => {
    const button = element('button', '', filter);
    button.type = 'button';
    button.addEventListener('click', () => renderPosts(filter));
    $('#writing-filters').append(button);
  });
  if (data.blog?.url) $('#medium-link').href = data.blog.url;
  if (!posts.length) $('#writing').hidden = true;
  $('#availability').textContent = data.status || '';
  $('#availability').hidden = !data.status;
  if (data.email) {
    $('#email-link').href = `mailto:${data.email}`;
    $('#copy-email').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(data.email);
        $('#copy-status').textContent = 'Email copied to clipboard.';
      } catch {
        $('#copy-status').textContent = data.email;
      }
    });
  } else {
    $('#email-link').hidden = true;
    $('#copy-email').hidden = true;
  }
  (data.socials || []).forEach(social => $('#socials').append(externalLink(social.label, social.url, '')));

  const consoleDialog = $('#console');
  $('#menu-button').addEventListener('click', () => consoleDialog.showModal());
  $$('dialog').forEach(dialog => {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
    });
    dialog.addEventListener('close', requestFrame);
  });
  $$('.console-nav a').forEach(link => link.addEventListener('click', () => consoleDialog.close()));
  const destinations = { home:'arrival', intro:'arrival', about:'about', work:'work', projects:'work', skills:'toolkit', toolkit:'toolkit', writing:'writing', blog:'writing', contact:'contact', email:'contact' };
  $('#command-form').addEventListener('submit', event => {
    event.preventDefault();
    const query = $('#command').value.trim().toLowerCase();
    const project = projects.find(item => item.title.toLowerCase() === query || item.id === query);
    const destination = project?.id || destinations[query];
    if (destination && !document.getElementById(destination).hidden) {
      consoleDialog.close();
      location.hash = destination;
      document.getElementById(destination).scrollIntoView({ behavior:document.documentElement.classList.contains('motion-off') ? 'instant' : 'smooth' });
      $('#command').value = '';
      $('#command-status').textContent = '';
    } else {
      $('#command-status').textContent = 'Try about, work, toolkit, writing, contact, or a project name.';
    }
  });

  $$('.side-rail a,.header-nav a,.console-nav a').forEach(link => {
    const target = document.getElementById(link.hash.slice(1));
    if (target?.hidden) link.hidden = true;
  });
  renderPosts('All');
})();
