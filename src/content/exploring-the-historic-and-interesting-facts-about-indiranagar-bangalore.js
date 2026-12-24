(() => {
  // 1. Vibe & Itinerary Builder
  const vibePlans = {
    'coffee-morning': {
      metro: 'Indiranagar (CMH Rd Exit)', streets: '12th Main & 1st Stage', walk: '~1.4 km (Easy Loop)',
      steps: ['Start with a shaded morning walk around 12th Main Park under mature rain trees.', 'Grab a pour-over and croissant at a vintage bungalow café along 12th Main (Araku, Third Wave, or Blue Tokai).', 'Browse indie Indian paperbacks and regional literature at Atta Galatta in 1st Stage.']
    },
    'coffee-afternoon': {
      metro: 'Indiranagar (CMH Rd Exit)', streets: '12th Main & HAL 2nd Stage', walk: '~1.6 km (Shaded)',
      steps: ['Enjoy a quiet specialty lunch or sourdough toast at a 12th Main garden café.', 'Explore homeware, handloom, and independent design boutiques tucked inside converted bungalows.', 'Catch an afternoon reading or art pop-up at Atta Galatta or Lahe Lahe.']
    },
    'coffee-evening': {
      metro: 'SV Road or Indiranagar', streets: '12th Main & 80 Feet Rd', walk: '~1.2 km (Relaxed)',
      steps: ['Drop by Atta Galatta for an evening book launch, poetry slam, or acoustic set.', 'Walk down 12th Main for artisanal gelato or late-evening specialty coffee.', 'Wind down at a quiet dessert bar off 80 Feet Road before catching the Purple Line.']
    },
    'nightlife-morning': {
      metro: 'Indiranagar (CMH Rd Exit)', streets: 'CMH Rd & 100 Feet Rd', walk: '~1.1 km',
      steps: ['Fuel up with classic South Indian filter coffee and masala dosa near CMH Road BDA Complex.', 'Stroll down 100 Feet Road before weekend traffic peaks.', 'Pick up fresh pastries at a heritage Indiranagar bakery.']
    },
    'nightlife-afternoon': {
      metro: 'Indiranagar (CMH Rd Exit)', streets: '100 Feet Rd & 12th Main', walk: '~1.5 km',
      steps: ['Book a long lunch at a flagship 100 Feet Road restaurant or Asian kitchen.', 'Browse vinyl, sneaker, and fashion boutiques along 100 Feet Road.', 'Grab a cold brew on 12th Main to recharge before evening.']
    },
    'nightlife-evening': {
      metro: 'Indiranagar (Last Train ~11 PM)', streets: '100 Feet Road Spine', walk: '~1.3 km',
      steps: ['Kick off golden hour with house-brewed craft beer at Toit Brewpub on 100 Feet Road.', 'Hop to Bob’s Bar or a rooftop lounge for Mangalorean & Bengaluru bar plates.', 'Walk back to Indiranagar Metro on CMH Road to skip surge cab fares.']
    },
    'heritage-morning': {
      metro: 'SV Road Metro', streets: 'Defence Colony & HAL 2nd', walk: '~2.0 km (Green Loop)',
      steps: ['Walk the quiet, rain-tree-lined avenues of Defence Colony and HAL 2nd Stage.', 'Visit Indiranagar’s 12th Main Park for morning exercise and birdwatching.', 'Stop by BDA Complex for traditional breakfast and fresh flowers.']
    },
    'heritage-afternoon': {
      metro: 'Indiranagar Metro', streets: 'HAL 2nd Stage & 1st Stage', walk: '~1.5 km',
      steps: ['Admire surviving 1980s sloping-roof BDA bungalows on inner cross-streets.', 'Join a weekend pottery or improv workshop at Lahe Lahe in HAL 2nd Stage.', 'Explore local markets around Tippasandra for traditional snacks.']
    },
    'heritage-evening': {
      metro: 'Indiranagar Metro', streets: '8th Main & HAL 2nd Stage', walk: '~1.0 km',
      steps: ['Attend a Carnatic vocal or Bharatanatyam recital at Indiranagar Sangeetha Sabha.', 'Stroll through quiet residential lanes lit by warm streetlamps.', 'End with classic South Indian tiffin near CMH Road.']
    }
  };

  let curMood = 'coffee';
  let curTime = 'morning';

  function updateVibe() {
    const p = vibePlans[`${curMood}-${curTime}`];
    if (!p) return;
    document.getElementById('bv-vibe-metro').textContent = p.metro;
    document.getElementById('bv-vibe-streets').textContent = p.streets;
    document.getElementById('bv-vibe-walk').textContent = p.walk;
    document.getElementById('bv-vibe-steps').innerHTML = p.steps.map((txt, i) =>
      `<li><span class="bv-step-tag">Stop 0${i + 1}</span><span>${txt}</span></li>`
    ).join('');
  }

  document.querySelectorAll('[data-mood]').forEach(btn => {
    btn.addEventListener('click', () => {
      curMood = btn.dataset.mood;
      document.querySelectorAll('[data-mood]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateVibe();
    });
  });
  document.querySelectorAll('[data-time]').forEach(btn => {
    btn.addEventListener('click', () => {
      curTime = btn.dataset.time;
      document.querySelectorAll('[data-time]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateVibe();
    });
  });

  // 2. Historical Timeline
  const eraData = {
    '1970': {
      title: 'Historic Villages: Binnamangala, Doopanahalli & Kodihalli',
      desc: 'Before urban planning reached East Bengaluru, this pocket consisted of agricultural fields, coconut groves, and village settlements—whose names still survive in Indiranagar’s modern ward boundaries and cross-street markers.'
    },
    '1980': {
      title: '1978–1980s: Named for Indira Gandhi & Planned by the BDA',
      desc: 'Named after former Prime Minister Indira Gandhi in the late 1970s, the BDA carved out wide grid roads, corner parks, and independent bungalow plots across 1st Stage, 2nd Stage, HAL 2nd/3rd Stages, and Defence Colony.'
    },
    '2011': {
      title: 'October 2011: Namma Metro Purple Line Transforms Access',
      desc: 'When Reach-1 of Namma Metro’s Purple Line opened between MG Road and Baiyappanahalli with stations at Indiranagar and SV Road, it triggered a wave of boutiques, cafés, and startups.'
    },
    '2027': {
      title: '2027: East Bengaluru’s Walkable Lifestyle Capital',
      desc: 'Now linked seamlessly from Whitefield to Challaghatta via the Purple Line, Indiranagar balances vintage bungalow charm in HAL 2nd Stage with Bengaluru’s densest concentration of craft coffee, dining, and indie culture.'
    }
  };

  const eraBtns = document.querySelectorAll('.bv-era-btn');
  eraBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const d = eraData[btn.dataset.era];
      if (!d) return;
      eraBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('bv-era-title').textContent = d.title;
      document.getElementById('bv-era-desc').textContent = d.desc;
    });
  });

  // 3. Rent & Micro-Pocket Estimator
  const rentMatrix = {
    '1-prime': { rent: '₹26,000 – ₹36,000 / mo', dep: '₹1.6L – ₹2.8L', vibe: 'Max Walk · Busy Evenings' },
    '1-leafy': { rent: '₹23,000 – ₹31,000 / mo', dep: '₹1.4L – ₹2.4L', vibe: 'Calm Streets · High Walk' },
    '1-value': { rent: '₹18,000 – ₹25,000 / mo', dep: '₹1.1L – ₹1.8L', vibe: 'Budget · Local Markets' },
    '2-prime': { rent: '₹45,000 – ₹62,000 / mo', dep: '₹2.7L – ₹4.8L', vibe: 'Max Walk · Busy Evenings' },
    '2-leafy': { rent: '₹38,000 – ₹54,000 / mo', dep: '₹2.3L – ₹4.0L', vibe: 'Quiet · Family-Friendly' },
    '2-value': { rent: '₹30,000 – ₹42,000 / mo', dep: '₹1.8L – ₹3.0L', vibe: 'Value · Near SV Rd Metro' },
    '3-prime': { rent: '₹72,000 – ₹1.15L / mo', dep: '₹4.5L – ₹8.5L', vibe: 'Luxury · Prime Frontage' },
    '3-leafy': { rent: '₹60,000 – ₹95,000 / mo', dep: '₹3.6L – ₹7.0L', vibe: 'Spacious · Leafy Grid' },
    '3-value': { rent: '₹48,000 – ₹68,000 / mo', dep: '₹2.8L – ₹5.0L', vibe: 'Good Value · Older Flats' }
  };

  let curBhk = '2';
  let curZone = 'prime';

  function updateRent() {
    const m = rentMatrix[`${curBhk}-${curZone}`];
    if (!m) return;
    document.getElementById('bv-est-rent').textContent = m.rent;
    document.getElementById('bv-est-dep').textContent = m.dep;
    document.getElementById('bv-est-vibe').textContent = m.vibe;
  }

  document.querySelectorAll('[data-bhk]').forEach(btn => {
    btn.addEventListener('click', () => {
      curBhk = btn.dataset.bhk;
      document.querySelectorAll('[data-bhk]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateRent();
    });
  });
  document.querySelectorAll('[data-zone]').forEach(btn => {
    btn.addEventListener('click', () => {
      curZone = btn.dataset.zone;
      document.querySelectorAll('[data-zone]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateRent();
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
