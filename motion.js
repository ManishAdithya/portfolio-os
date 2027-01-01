/* Every scene is derived from native scroll position, so reversing, jumping,
 * resizing, and restoring a deep link produce the same composition. */
(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const heroStage = document.querySelector('.hero-stage');
  const heroWord = document.querySelector('.hero-word');
  const passage = document.querySelector('.passage');
  const passageStage = document.querySelector('.passage-stage');
  const passageLines = [...document.querySelectorAll('.passage-title > span')];
  const projects = [...document.querySelectorAll('.project-scene')];
  const contact = document.querySelector('#contact');
  const motionButton = document.querySelector('#motion-button');
  const sectionLabel = document.querySelector('#current-section');
  const railLinks = [...document.querySelectorAll('.side-rail a')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const largeScreen = matchMedia('(min-width: 901px) and (min-height: 560px)');   // normal laptop windows included
  const sectionNames = { arrival:'Introduction', about:'About me', work:'Selected work', bi0s:'Team bi0s', porunga:'Porunga', toolkit:'Toolkit', writing:'Writing', contact:'Contact' };
  const sections = Object.keys(sectionNames).map(id => document.getElementById(id)).filter(section => !section.hidden);
  const clamp = value => Math.max(0, Math.min(1, value));
  const range = (value, start, end) => clamp((value - start) / (end - start));
  const ease = value => value * value * (3 - 2 * value);
  let preference = null;
  try { preference = localStorage.getItem('portfolio-motion'); } catch { /* Optional persistence. */ }
  let motion = !reducedMotion.matches && preference !== 'off';
  let cinematic = false;
  let pendingFrame = false;
  let lastSection = '';
  const initialHash = location.hash;
  let initialNavigationInterrupted = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => {
    addEventListener(type, () => { initialNavigationInterrupted = true; }, {once:true,passive:true});
  });

  const word = heroWord.textContent;
  heroWord.setAttribute('aria-label', word);
  heroWord.replaceChildren(...[...word].map(character => {
    const span = document.createElement('span');
    span.textContent = character;
    span.setAttribute('aria-hidden', 'true');
    return span;
  }));
  const letters = [...heroWord.children];

  function scheduleDraw() {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(draw);
  }

  function applyMode() {
    cinematic = motion && largeScreen.matches;
    root.classList.toggle('motion-enabled', motion);
    root.classList.toggle('motion-off', !motion);
    root.classList.toggle('cinematic', cinematic);
    motionButton.textContent = motion ? 'Motion on' : 'Motion off';
    motionButton.setAttribute('aria-pressed', String(motion));
    if (!cinematic) {
      heroStage.removeAttribute('style');
      passageStage.removeAttribute('style');
      contact.removeAttribute('style');
      [...letters, ...passageLines].forEach(node => node.removeAttribute('style'));
      projects.forEach(project => {
        project.classList.remove('is-onstage', 'is-active');
        project.firstElementChild.inert = false;
      });
    }
    scheduleDraw();
  }

  function drawHero(top, height, viewport) {
    const progress = clamp(-top / Math.max(1, height - viewport));
    const departure = ease(range(progress, .02, .37));
    const frame = ease(range(progress, .36, .78));
    const story = ease(range(progress, .61, .86));
    heroStage.style.setProperty('--intro-opacity', String(1 - range(progress, .02, .2)));
    heroStage.style.setProperty('--camera-scale', String(1.05 + departure * .58 - frame * .63));
    heroStage.style.setProperty('--shade-opacity', String(1 - frame * .7));
    const left = frame * 59;
    const right = 100 - frame * 6;
    const topEdge = frame * 18;
    const bottom = 100 - frame * 12;
    const notch = frame * 2.4;
    heroStage.style.setProperty('--hero-clip', `polygon(${left}% ${topEdge}%, ${right-notch}% ${topEdge}%, ${right}% ${topEdge+notch}%, ${right}% ${bottom}%, ${left+notch}% ${bottom}%, ${left}% ${bottom-notch}%)`);
    heroStage.style.setProperty('--story-opacity', String(story));
    heroStage.style.setProperty('--story-y', `${(1-story)*65}px`);
    letters.forEach((letter, index) => {
      const direction = index < letters.length / 2 ? -1 : 1;
      const distance = (1 + Math.abs(index - 3) * .2) * departure;
      letter.style.transform = `translate(${direction*distance*250}px, ${-distance*85}px) rotate(${direction*departure*(index+1)*2}deg)`;
      letter.style.opacity = String(1 - range(progress, .15, .38));
    });
  }

  function drawPassage(top, height, viewport) {
    const progress = clamp(-top / Math.max(1, height - viewport));
    const entering = ease(clamp((viewport - top) / viewport));
    const inset = (1-entering)*12;
    passageStage.style.setProperty('--passage-scale', String(1.27 - progress*.22));
    passageStage.style.setProperty('--passage-clip', `inset(${inset}% ${inset}% round 2px)`);
    passageLines[0].style.transform = `translateX(${-progress*18}vw)`;
    passageLines[1].style.transform = `translateX(${(1-progress)*16}vw)`;
    passageLines[0].style.opacity = String(1-range(progress,.65,1));
  }

  function drawProjects(boxes, viewport) {
    let activeIndex = -1;
    boxes.forEach((box, index) => {
      if (box.top < viewport*.48 && box.bottom > 0) activeIndex = index;
    });
    projects.forEach((project, index) => {
      const box = boxes[index];
      const visible = box.top < viewport && box.bottom > 0;
      project.classList.toggle('is-onstage', visible);
      project.classList.toggle('is-active', index === activeIndex);
      project.firstElementChild.inert = index !== activeIndex;
      if (!visible) return;
      const entry = ease(clamp(1 - box.top / (viewport*.9)));
      const exit = ease(clamp(1 - box.bottom / viewport));
      const edge = (1-entry)*112;
      const diagonal = Math.min(100,edge+12*(1-entry));
      const clip = index % 2 === 0
        ? `polygon(0 ${edge}%,100% ${diagonal}%,100% 100%,0 100%)`
        : `polygon(${edge}% 0,100% 0,100% 100%,${diagonal}% 100%)`;
      project.style.setProperty('--panel-clip', clip);
      project.style.setProperty('--panel-scale', String(1-exit*.065));
      project.style.setProperty('--panel-y', `${-exit*viewport*.06}px`);
      project.style.setProperty('--copy-y', `${(1-entry)*100-exit*25}px`);
      project.style.setProperty('--copy-opacity', String(range(entry,.15,.85)));
      const direction = index % 2 === 0 ? 1 : -1;
      project.style.setProperty('--media-x', `${direction*(1-entry)*180}px`);
      project.style.setProperty('--media-rotate', `${direction*(1-entry)*24}deg`);
      project.style.setProperty('--media-scale', String(.78+entry*.22));
    });
  }

  function draw() {
    pendingFrame = false;
    const viewport = innerHeight;
    // Batch geometry reads before updating the composited layers.
    const heroBox = hero.getBoundingClientRect();
    const passageBox = passage.getBoundingClientRect();
    const projectBoxes = projects.map(project => project.getBoundingClientRect());
    const sectionBoxes = sections.map(section => section.getBoundingClientRect());
    const contactBox = contact.getBoundingClientRect();
    const scrollRange = document.documentElement.scrollHeight-viewport;
    root.style.setProperty('--page-progress', String(clamp(scrollY/Math.max(1,scrollRange))));
    if (cinematic) {
      drawHero(heroBox.top, heroBox.height, viewport);
      drawPassage(passageBox.top, passageBox.height, viewport);
      drawProjects(projectBoxes, viewport);
      const contactEntry = ease(clamp((viewport-contactBox.top)/viewport));
      contact.style.setProperty('--contact-scale', String(1.18-contactEntry*.18));
      contact.style.setProperty('--contact-x', `${(1-contactEntry)*-100}px`);
    }
    let activeSection = 'arrival';
    sectionBoxes.forEach((box, index) => {
      if (box.top < viewport*.45) activeSection = sections[index].id;
    });
    if (activeSection !== lastSection) {
      lastSection = activeSection;
      sectionLabel.textContent = sectionNames[activeSection];
      railLinks.forEach(link => {
        const active = link.hash === `#${activeSection}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }

  motionButton.addEventListener('click', () => {
    const candidates = [...sections, ...projects]
      .map(section => ({section, top:section.getBoundingClientRect().top}))
      .filter(({top}) => top <= 130)
      .sort((a,b) => b.top-a.top);
    const anchor = candidates[0]?.section || hero;
    motion = !motion;
    preference = motion ? 'on' : 'off';
    try { localStorage.setItem('portfolio-motion', preference); } catch { /* Optional persistence. */ }
    root.classList.remove('intro-play');
    applyMode();
    anchor.scrollIntoView({behavior:'instant',block:'start'});
  });
  reducedMotion.addEventListener('change', () => {
    motion = !reducedMotion.matches && preference !== 'off';
    root.classList.remove('intro-play');
    applyMode();
  });
  largeScreen.addEventListener('change', applyMode);
  addEventListener('scroll', scheduleDraw, {passive:true});
  addEventListener('resize', scheduleDraw, {passive:true});
  addEventListener('portfolio-layout', scheduleDraw);
  addEventListener('pageshow', scheduleDraw);
  addEventListener('load', async () => {
    await document.fonts.ready;
    // The browser can restore an anchor before the cinematic scene heights exist.
    // Resolve it once after fonts and layout settle, unless browsing has begun.
    if (initialHash && location.hash === initialHash && !initialNavigationInterrupted) {
      document.getElementById(decodeURIComponent(initialHash.slice(1)))?.scrollIntoView({behavior:'instant',block:'start'});
    }
    scheduleDraw();
  }, {once:true});
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      reveals.unobserve(entry.target);
    });
  }, {threshold:.1});
  document.querySelectorAll('.reveal').forEach(node => reveals.observe(node));
  applyMode();
  if (motion && !location.hash && scrollY < 20) root.classList.add('intro-play');   // the curtain plays on phones too
})();
