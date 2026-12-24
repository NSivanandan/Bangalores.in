(() => {
  const routes = {
    blr: {
      road: 'NH948 via Kanakapura–Kollegal',
      time: '4 – 4.5 hrs (Road / KSRTC)',
      startNote: 'Depart Bengaluru at 5:30 AM via Kanakapura Rd; stop at Kollegal for breakfast.'
    },
    mys: {
      road: 'T. Narsipur–Kollegal–Hanur',
      time: '3 – 3.5 hrs (Road / KSRTC)',
      startNote: 'Depart Mysuru at 6:30 AM via T. Narsipur and Kollegal; climb the Koudalli ghat.'
    },
    slm: {
      road: 'Mettur–Kolathur–Palakkad Ghat',
      time: '2.5 – 3 hrs (Road / TNSTC)',
      startNote: 'Depart Salem at 7:00 AM via Mettur Dam and Palar bridge into Karnataka.'
    }
  };

  const styles = {
    darshan: {
      permit: 'None (Daylight Ghat Entry)',
      steps: [
        ['10:30 AM', 'Arrive at MM Hills Temple; complete morning darshan, collect FSSAI laddu prasadam, and visit Antharagange spring.'],
        ['01:00 PM', 'Partake in the free temple Annadasoha lunch, then visit the 108-ft Madappa statue & Bale Maramma shrine.'],
        ['03:30 PM', 'Descend the ghat road before dusk to avoid night wildlife crossings.']
      ]
    },
    trek: {
      permit: 'Aranya Vihaara + Mandatory Guide',
      steps: [
        ['Day 1 · PM', 'Check into Authority cottage (mmhillsreservation.com), attend evening aarti (6:45 PM), and rest early.'],
        ['Day 2 · 6:30', 'Meet your certified forest guide at Haleyuru base for the 14-km round-trip Nagamale trek (3,270 ft summit).'],
        ['Day 2 · 2:00', 'Return for temple Annadasoha lunch and depart hills by 3:30 PM.']
      ]
    },
    safari: {
      permit: 'KFD Safari Counter / JLR Booking',
      steps: [
        ['Day 1 · PM', 'Complete temple darshan & 108-ft statue visit, then drive to Gopinatham or TG Palya base for overnight stay.'],
        ['Day 2 · 6:30', 'Take the 18-km TG Palya closed-bus wildlife safari (elephants, gaur, birds) through the sanctuary.'],
        ['Day 2 · 11:00', 'Cross to Hogenakkal Falls (~45 km) for Kaveri gorge views before returning home.']
      ]
    }
  };

  let curOrigin = 'blr';
  let curStyle = 'darshan';

  const routeEl = document.getElementById('bv-p-route');
  const timeEl = document.getElementById('bv-p-time');
  const permitEl = document.getElementById('bv-p-permit');
  const stepsEl = document.getElementById('bv-p-steps');

  function updatePlan() {
    const r = routes[curOrigin];
    const s = styles[curStyle];
    if (!r || !s) return;
    routeEl.textContent = r.road;
    timeEl.textContent = r.time;
    permitEl.textContent = s.permit;
    const allSteps = [['Start', r.startNote], ...s.steps];
    stepsEl.innerHTML = allSteps.map(([t, txt]) =>
      `<li><span class="bv-step-time">${t}</span><span>${txt}</span></li>`
    ).join('');
  }

  document.querySelectorAll('[data-origin]').forEach(btn => {
    btn.addEventListener('click', () => {
      curOrigin = btn.dataset.origin;
      document.querySelectorAll('[data-origin]').forEach(b => b.classList.toggle('is-active', b === btn));
      updatePlan();
    });
  });

  document.querySelectorAll('[data-style]').forEach(btn => {
    btn.addEventListener('click', () => {
      curStyle = btn.dataset.style;
      document.querySelectorAll('[data-style]').forEach(b => b.classList.toggle('is-active', b === btn));
      updatePlan();
    });
  });

  // Copy Link Button
  const copyBtn = document.getElementById('bv-copy-link');
  const copyLabel = document.getElementById('bv-copy-label');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        const ok = await bvCopyText(window.location.href); if (!ok) return;
        copyLabel.textContent = 'Copied!';
        setTimeout(() => { copyLabel.textContent = 'Copy link'; }, 1800);
      } catch (_) {}
    });
  }
})();
