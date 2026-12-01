/* Adaptly shared page animations: scroll reveals + homepage hero terminal demo.
   Respects prefers-reduced-motion by rendering final states statically. */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveals ----------
     Elements can opt in with class="reveal"; common card/heading elements
     across the site are tagged automatically so every page feels alive
     without hand-editing markup. */
  var AUTO_REVEAL_SELECTORS = [
    '.section-header',
    '.section-head',
    '.feature-card',
    '.blog-card',
    '.problem-card',
    '.solution-card',
    '.step-card',
    '.cta-choice',
    '.founder-content',
    '.stage-content',
    '.benefit-item',
    '.persona-card',
    '.agenda-card',
    '.constraint-card',
    '.timeline-item',
    '.change-item',
    '.small-reason-item'
  ];

  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.querySelectorAll(AUTO_REVEAL_SELECTORS.join(',')).forEach(function (el) {
      el.classList.add('reveal');
    });

    /* Stagger siblings that reveal together so grids cascade in */
    var seenParents = [];
    document.querySelectorAll('.reveal').forEach(function (el) {
      var parent = el.parentElement;
      if (parent && seenParents.indexOf(parent) === -1) seenParents.push(parent);
    });
    seenParents.forEach(function (parent) {
      var children = parent.querySelectorAll(':scope > .reveal');
      children.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Hero terminal demo ---------- */
  var term = document.getElementById('heroTerminal');
  var stuckFlag = document.getElementById('stuckFlag');
  var hintCard = document.getElementById('hintCard');
  var instructorChip = document.getElementById('instructorChip');
  if (!term || !stuckFlag || !hintCard || !instructorChip) return;

  var PROMPT = 'student@lab-07:~$ ';
  var SCRIPT = [
    { type: 'cmd', text: 'nmap -sV 10.129.4.21' },
    { type: 'out', text: 'PORT     STATE   SERVICE' },
    { type: 'out', text: '22/tcp   closed  ssh' },
    { type: 'ok',  text: '8080/tcp open    http-proxy' },
    { type: 'cmd', text: 'ssh admin@10.129.4.21' },
    { type: 'err', text: 'ssh: connect to host 10.129.4.21 port 22: Connection refused' },
    { type: 'cmd', text: 'ssh admin@10.129.4.21' },
    { type: 'err', text: 'ssh: connect to host 10.129.4.21 port 22: Connection refused' },
    { type: 'idle', text: 'no keystrokes for 4m 12s' }
  ];

  function makeLine(item) {
    var line = document.createElement('span');
    line.className = 't-line t-' + item.type;
    if (item.type === 'cmd') {
      var prompt = document.createElement('span');
      prompt.className = 't-prompt';
      prompt.textContent = PROMPT;
      line.appendChild(prompt);
      var body = document.createElement('span');
      body.className = 't-typed';
      line.appendChild(body);
    } else {
      line.textContent = (item.type === 'idle' ? '⏱ ' : '') + item.text;
    }
    return line;
  }

  function renderStatic() {
    SCRIPT.forEach(function (item) {
      var line = makeLine(item);
      if (item.type === 'cmd') line.querySelector('.t-typed').textContent = item.text;
      term.appendChild(line);
    });
    stuckFlag.classList.add('show');
    hintCard.classList.add('show');
    instructorChip.classList.add('show');
  }

  if (reducedMotion) {
    renderStatic();
    return;
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function typeInto(el, text) {
    return new Promise(function (resolve) {
      var i = 0;
      (function tick() {
        if (i < text.length) {
          el.textContent += text.charAt(i++);
          setTimeout(tick, 26 + Math.random() * 34);
        } else {
          resolve();
        }
      })();
    });
  }

  var caret = document.createElement('span');
  caret.className = 't-caret';

  async function playOnce() {
    term.textContent = '';
    stuckFlag.classList.remove('show');
    hintCard.classList.remove('show');
    instructorChip.classList.remove('show');
    await sleep(600);

    for (var i = 0; i < SCRIPT.length; i++) {
      var item = SCRIPT[i];
      var line = makeLine(item);
      term.appendChild(line);
      if (item.type === 'cmd') {
        var body = line.querySelector('.t-typed');
        line.appendChild(caret);
        await sleep(350);
        await typeInto(body, item.text);
        await sleep(280);
        caret.remove();
      } else {
        await sleep(item.type === 'idle' ? 900 : 160);
      }
    }

    await sleep(500);
    stuckFlag.classList.add('show');
    await sleep(1100);
    hintCard.classList.add('show');
    await sleep(900);
    instructorChip.classList.add('show');
    await sleep(6500);
  }

  (async function loop() {
    while (true) {
      await playOnce();
    }
  })();
})();

/* ---------- Click-to-load YouTube demo video ----------
   The iframe (youtube-nocookie) is only created on click, so no third-party
   request is made before the visitor chooses to play. */
(function () {
  'use strict';
  document.querySelectorAll('.video-frame[data-video-id]').forEach(function (frame) {
    var btn = frame.querySelector('.video-facade');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(frame.getAttribute('data-video-id')) + '?autoplay=1&rel=0';
      iframe.title = 'Adaptly product walkthrough (2 minutes)';
      iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      frame.replaceChildren(iframe);
      iframe.focus();
    });
  });
})();
