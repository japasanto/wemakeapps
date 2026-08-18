(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const layer = document.querySelector('.code-tags');
  if (!layer) return;

  const snippets = [
    '<section>', '</main>', '<canvas />', 'const app = {}',
    'async function()', 'display: grid;', 'return true;',
    'SELECT * FROM', 'npm run build', 'git commit -m',
    'public function', '=> { }', 'await response',
    'interface App', 'route("/api")', 'margin: 0 auto;',
    'if (ready) {', 'console.log()', 'deploy();',
    '01001010', '#!/usr/bin/env', '<Component />'
  ];
  const maxTags = window.matchMedia('(max-width: 720px)').matches ? 3 : 6;

  const random = (min, max) => Math.random() * (max - min) + min;

  function createTag() {
    if (layer.childElementCount >= maxTags || document.hidden) return;

    const tag = document.createElement('span');
    const duration = random(1.8, 2.8);
    tag.className = 'code-tag';
    tag.textContent = snippets[Math.floor(Math.random() * snippets.length)];
    tag.style.setProperty('--x', `${random(4, 88).toFixed(1)}%`);
    tag.style.setProperty('--y', `${random(8, 90).toFixed(1)}%`);
    tag.style.setProperty('--size', `${random(11, 16).toFixed(1)}px`);
    tag.style.setProperty('--opacity', random(.48, .82).toFixed(2));
    tag.style.setProperty('--drift', `${random(-24, 24).toFixed(1)}px`);
    tag.style.setProperty('--duration', `${duration.toFixed(1)}s`);
    tag.addEventListener('animationend', () => tag.remove(), { once: true });
    layer.appendChild(tag);
  }

  for (let index = 0; index < Math.min(3, maxTags); index += 1) {
    window.setTimeout(createTag, index * 450);
  }
  window.setInterval(createTag, 900);
})();
