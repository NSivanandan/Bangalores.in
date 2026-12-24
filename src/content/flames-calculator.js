(() => {
  const activateFonts = () => {
    const link = document.getElementById('fl-fonts');
    if (link && link.rel === 'preload') link.rel = 'stylesheet';
  };
  activateFonts();

  const init = () => {
    const root = document.getElementById('flames-tool');
    if (!root || root.dataset.flInit === '1') return;
    root.dataset.flInit = '1';

    const $ = id => document.getElementById(id);
    const svg = $('fl-svg');
    if (!svg) return;

    const canonical = document.querySelector('link[rel="canonical"]');
    const URL_ = (canonical && canonical.href)
      ? canonical.href
      : (window.location.protocol.startsWith('http')
        ? window.location.origin + window.location.pathname
        : 'https://bangalores.in/flames-calculator/');

    const INFO = {
      F: ['Friends', 'An easy, honest bond. You two are likely to enjoy each other’s company with no romantic script needed.'],
      L: ['Love', 'Romance is in the air, says the game. Cue the butterflies, and remember that real love takes effort from both sides.'],
      A: ['Affection', 'A warm, caring connection: more than casual, not necessarily romantic. You look out for each other.'],
      M: ['Marriage', 'The long-haul result: steady, committed partnership energy. No need to book a hall just yet.'],
      E: ['Enemies', 'Don’t panic. It only hints at some playful friction. Different views can still make a great pair.'],
      S: ['Siblings', 'A teasing, protective, family-style bond where you can be completely yourselves.']
    };

    const still = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };

    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      parent.appendChild(n);
      return n;
    };

    svg.replaceChildren();
    const cubes = {};
    [...'FLAMES'].forEach((ch, i) => {
      const outer = el('g', { transform: `translate(${70 + i * 92} 58)` }, svg);
      const g = el('g', { class: 'cube', tabindex: 0, role: 'button', 'aria-label': `${ch}: ${INFO[ch][0]}` }, outer);
      const inner = el('g', { class: 'cube-in' }, g);
      el('polygon', { class: 't', points: '0,-20 40,0 0,20 -40,0' }, inner);
      el('polygon', { class: 'l', points: '-40,0 0,20 0,72 -40,52' }, inner);
      el('polygon', { class: 'r', points: '0,20 40,0 40,52 0,72' }, inner);
      el('text', { transform: 'translate(-20 36) skewY(26.5)' }, inner).textContent = ch;
      const show = () => { $('fl-inspect').textContent = `${ch} — ${INFO[ch][0]}: ${INFO[ch][1]}`; };
      g.addEventListener('click', show);
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
      });
      cubes[ch] = g;
    });

    // Split into letters (works for Kannada, Devanagari, Tamil etc. too)
    const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter() : null;
    const letters = s => {
      const t = s.normalize('NFC').toLocaleLowerCase('en-IN');
      const parts = seg ? Array.from(seg.segment(t), x => x.segment) : Array.from(t);
      return parts.filter(c => /^\p{L}/u.test(c));
    };

    function solve(a, b) {
      const x = letters(a), y = letters(b);
      const cutX = x.map(() => false), cutY = y.map(() => false);
      x.forEach((c, i) => {
        const j = y.findIndex((d, k) => d === c && !cutY[k]);
        if (j > -1) { cutX[i] = cutY[j] = true; }
      });
      const cut = cutX.filter(Boolean).length + cutY.filter(Boolean).length;
      const count = x.length + y.length - cut;
      let left = 'FLAMES', pos = 0;
      const rounds = [];
      while (count && left.length > 1) {
        pos = (pos + count - 1) % left.length;
        rounds.push({ before: left, out: pos });
        left = left.slice(0, pos) + left.slice(pos + 1);
      }
      return { x, y, cutX, cutY, cut, count, rounds, result: count ? left : 'S' };
    }

    let timers = [], shareText = '';
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const resetCubes = () => Object.values(cubes).forEach(c => c.classList.remove('out', 'win'));

    function clearResult() {
      stop();
      resetCubes();
      shareText = '';
      $('fl-detail').hidden = $('fl-names').hidden = $('fl-mob').hidden = true;
      $('fl-verdict').textContent = 'Waiting…';
      $('fl-pair').textContent = 'Enter two names to reveal it.';
      $('fl-announce').textContent = $('fl-status').textContent = '';
      $('fl-inspect').textContent = 'Each block is one possible result. Enter two names and watch five of them drop out.';
    }

    function tiles(name, list, cut) {
      const box = document.createElement('div');
      const p = document.createElement('p');
      p.textContent = name;
      box.appendChild(p);
      const row = document.createElement('div');
      row.className = 'tiles';
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', `${name}: remaining letters ${list.filter((_, i) => !cut[i]).join(', ') || 'none'}`);
      list.forEach((c, i) => {
        const s = document.createElement('span');
        s.className = 'tile' + (cut[i] ? ' x' : '');
        s.textContent = c;
        row.appendChild(s);
      });
      box.appendChild(row);
      return box;
    }

    function finish(a, b, r) {
      const [word] = INFO[r.result];
      cubes[r.result].classList.add('win');
      $('fl-verdict').textContent = word;
      $('fl-announce').textContent = `Result for ${a} and ${b}: ${word}`;
      $('fl-inspect').textContent = `${r.result} is the last block standing: ${word}.`;
      $('fl-mob-text').textContent = `Result: ${word}`;
      $('fl-mob').hidden = $('fl-detail').hidden = false;
      shareText = `FLAMES says ${a} + ${b} = ${word}! Try yours:`;
      const wa = $('fl-wa');
      if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${shareText} ${URL_}`);
    }

    function run() {
      const inputs = [$('fl-n1'), $('fl-n2')];
      let bad = null;
      inputs.forEach((input, i) => {
        const ok = letters(input.value).length > 0;
        input.setAttribute('aria-invalid', String(!ok));
        $('fl-e' + (i + 1)).textContent = ok ? '' : 'Please enter a name with at least one letter.';
        if (!ok && !bad) bad = input;
      });
      if (bad) { clearResult(); bad.focus(); return; }
      clearResult();
      const [a, b] = inputs.map(i => i.value.trim());
      const r = solve(a, b);
      $('fl-names').replaceChildren(tiles(a, r.x, r.cutX), tiles(b, r.y, r.cutY));
      $('fl-names').hidden = false;
      $('fl-pair').textContent = `${a} + ${b}`;
      $('fl-verdict').textContent = 'Counting…';
      $('fl-meaning').textContent = INFO[r.result][1];
      $('fl-cut').textContent = r.cut;
      $('fl-count').textContent = r.count;
      $('fl-rounds').replaceChildren(...(r.rounds.length ? r.rounds.map((round, i) => {
        const li = document.createElement('li');
        const label = document.createElement('span');
        const seq = document.createElement('span');
        label.textContent = `Round ${i + 1}: drop ${round.before[round.out]}`;
        [...round.before].forEach((c, j) => {
          const n = document.createElement(j === round.out ? 's' : 'span');
          n.textContent = c;
          seq.appendChild(n);
        });
        li.append(label, seq);
        return li;
      }) : [Object.assign(document.createElement('li'), { textContent: 'Every letter cancelled. By convention, that is Siblings.' })]));
      const out = r.count ? r.rounds.map(x => x.before[x.out]) : [...'FLAME'];
      const step = still.matches ? 0 : 280;
      out.forEach((ch, i) => timers.push(setTimeout(() => cubes[ch].classList.add('out'), step * i)));
      timers.push(setTimeout(() => finish(a, b, r), step * out.length));
    }

    $('fl-form').addEventListener('submit', e => { e.preventDefault(); run(); });
    [$('fl-n1'), $('fl-n2')].forEach((input, i) => input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      $('fl-e' + (i + 1)).textContent = '';
      if (!$('fl-names').hidden) clearResult();
    }));
    $('fl-swap').addEventListener('click', () => {
      const a = $('fl-n1'), b = $('fl-n2');
      [a.value, b.value] = [b.value, a.value];
      if (!$('fl-names').hidden) run();
    });
    $('fl-sample').addEventListener('click', () => { $('fl-n1').value = 'Priya'; $('fl-n2').value = 'Rahul'; run(); });
    $('fl-reset').addEventListener('click', () => { $('fl-form').reset(); clearResult(); $('fl-n1').focus(); });

    const legacyCopy = text => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    };

    const copy = async () => {
      const full = `${shareText} ${URL_}`;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(full);
          $('fl-status').textContent = 'Copied to clipboard.';
          return;
        }
        $('fl-status').textContent = legacyCopy(full) ? 'Copied to clipboard.' : 'Copying is blocked in this browser.';
      } catch {
        $('fl-status').textContent = legacyCopy(full) ? 'Copied to clipboard.' : 'Copying is blocked in this browser.';
      }
    };

    $('fl-copy').addEventListener('click', copy);
    $('fl-share').addEventListener('click', async () => {
      if (!navigator.share) return copy();
      try { await navigator.share({ title: 'FLAMES Calculator', text: shareText, url: URL_ }); }
      catch (e) { if (e.name !== 'AbortError') copy(); }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
