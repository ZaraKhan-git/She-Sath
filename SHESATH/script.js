/* SHE SATH — Interactions & Enhancements */

// Helper: select
const $ = (s, scope = document) => scope.querySelector(s);
const $$ = (s, scope = document) => Array.from(scope.querySelectorAll(s));

/* ========= 1) Loading Screen ========= */
window.addEventListener('load', () => {
  const loading = $('#loading-screen');
  setTimeout(() => loading && loading.classList.add('hidden'), 500);
});

/* ========= 2) Mobile menu toggle ========= */
(() => {
  const btn = $('#mobile-menu-btn');
  const menu = $('#mobile-menu');
  if (!btn || !menu) return;

  const toggle = () => {
    const open = menu.style.opacity === '1';
    if (open) {
      menu.style.transform = 'translateY(-100%)';
      menu.style.opacity = '0';
    } else {
      menu.style.transform = 'translateY(0)';
      menu.style.opacity = '1';
    }
  };
  btn.addEventListener('click', toggle);
  $$('.mobile-menu-link').forEach(a => a.addEventListener('click', toggle));
})();

/* ========= 3) Smooth scroll for nav + CTA ========= */
(() => {
  const anchors = [...$$('a[href^="#"]'), $('#explore-btn')].filter(Boolean);
  anchors.forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      const targetId = a.id === 'explore-btn' ? '#features' : href;
      if (!targetId || targetId === '#') return;
      const el = $(targetId);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

/* ========= 4) Typing animation (cycle words) ========= */
(() => {
  const el = $('#typed-text');
  if (!el) return;
  const words = ['Strength', 'Support', 'Solidarity', 'Safety'];
  let idx = 0, char = 0, deleting = false;

  const tick = () => {
    const word = words[idx];
    if (!deleting) {
      char++;
      if (char === word.length + 5) deleting = true; // small pause
    } else {
      char--;
      if (char === 0) {
        deleting = false;
        idx = (idx + 1) % words.length;
      }
    }
    el.textContent = word.substring(0, Math.max(0, Math.min(char, word.length)));
    setTimeout(tick, deleting ? 60 : 110);
  };
  tick();
})();

/* ========= 5) Stats counters on reveal ========= */
(() => {
  const counters = $$('.stat-counter');
  if (!('IntersectionObserver' in window) || counters.length === 0) return;

  const animate = el => {
    const target = parseInt(el.dataset.target || '0', 10);
    let curr = 0;
    const step = Math.ceil(target / 120); // ~2s
    const int = setInterval(() => {
      curr += step;
      if (curr >= target) { curr = target; clearInterval(int); }
      el.textContent = curr.toLocaleString();
    }, 16);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animate(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
})();

/* ========= 6) Feature cards interactions ========= */
(() => {
  // Emergency feature “ACTIVATED” badge on click
  const emergencyCard = $('#emergency');
  if (emergencyCard) {
    emergencyCard.addEventListener('click', () => {
      const badge = emergencyCard.querySelector('.feature-status');
      if (badge) badge.classList.toggle('hidden');
    });
  }

  // Buttons inside cards -> simple feedback
  $$('.interactive-card .report-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      toast('Anonymous report started. Opening form…');
    });
  });
  $$('.interactive-card .map-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      $('#safety-map')?.scrollIntoView({ behavior:'smooth' });
      toast('Loading safety layers…');
    });
  });
  $$('.interactive-card .community-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      $('#community')?.scrollIntoView({ behavior:'smooth' });
      toast('Joining Sister Circle…');
    });
  });
})();

/* ========= 7) Map zone modal ========= */
(() => {
  const modal = $('#zone-modal');
  const content = $('#zone-modal-content');
  const closeBtn = $('#close-zone-modal');
  if (!modal || !content || !closeBtn) return;

  const templates = {
    safe: {
      title: 'Safe Zone',
      body: 'Community-verified area with lighting, CCTV, and high footfall. Recommended for routes after dark.',
      color: 'bg-green-100 text-green-800'
    },
    warning: {
      title: 'Caution Area',
      body: 'Recent reports suggest caution. Consider alternative routes or travel with company.',
      color: 'bg-yellow-100 text-yellow-800'
    },
    service: {
      title: 'Emergency Service',
      body: 'Nearby police station / hospital / helpline desk. Tap “Find Safe Route” to include in your path.',
      color: 'bg-blue-100 text-blue-800'
    }
  };

  $$('.zone-marker').forEach(marker => {
    marker.addEventListener('click', () => {
      const type = marker.dataset.zone || 'safe';
      const t = templates[type];
      content.innerHTML = `
        <div class="text-center">
          <div class="text-5xl mb-3">🛡️</div>
          <h3 class="text-2xl font-bold mb-2">${t.title}</h3>
          <p class="text-gray-700">${t.body}</p>
          <div class="mt-4 rounded-xl ${t.color} px-4 py-2 inline-block font-semibold">Status: ${t.title}</div>
        </div>
      `;
      modal.classList.add('show');
    });
  });

  closeBtn.addEventListener('click', () => modal.classList.remove('show'));
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
})();

/* ========= 8) Emergency modal ========= */
(() => {
  const openBtn = $('#emergency-btn');
  const modal = $('#emergency-modal');
  const closeBtn = $('#close-emergency-modal');
  if (!openBtn || !modal || !closeBtn) return;

  openBtn.addEventListener('click', () => {
    modal.classList.add('show');
    // Simulate progressive confirmations
    const ticks = $$('#emergency-modal .space-y-3 > div');
    ticks.forEach((box, i) => {
      box.style.opacity = '0.4';
      setTimeout(()=>{ box.style.opacity = '1' }, 700 + i*600);
    });
  });
  closeBtn.addEventListener('click', () => modal.classList.remove('show'));
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
})();

/* ========= 9) Live updates feed ========= */
(() => {
  const feed = $('#live-updates');
  if (!feed) return;
  const samples = [
    { t:'Safe escort available near Central Park entrance', tag:'Community' },
    { t:'Police patrol increased in Market Street zone', tag:'Update' },
    { t:'Two new helpline desks added at Metro Gate 3', tag:'Service' },
    { t:'Street lights outage resolved on River Walk', tag:'Infra' }
  ];
  const add = (text, tag='Info') => {
    const item = document.createElement('div');
    item.className = 'flex items-start space-x-3';
    item.innerHTML = `
      <div class="w-2 h-2 mt-2 rounded-full bg-empowerment-pink"></div>
      <div class="flex-1">
        <div class="text-gray-800">${text}</div>
        <div class="text-xs text-gray-500 mt-1">#${tag} • just now</div>
      </div>`;
    feed.prepend(item);
  };
  // seed and interval
  samples.slice(0,3).forEach(s=>add(s.t,s.tag));
  setInterval(()=> {
    const s = samples[Math.floor(Math.random()*samples.length)];
    add(s.t, s.tag);
  }, 7000);
})();

/* ========= 10) Route planner (demo) ========= */
(() => {
  const form = $('#route-form');
  const from = $('#from-input');
  const to = $('#to-input');
  if (!form || !from || !to) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const a = (from.value || 'Current location').trim();
    const b = (to.value || 'Destination').trim();
    toast(`Finding safest route from “${a}” to “${b}”…`);
    // Push an entry to live feed
    const info = $('#live-updates');
    if (info) {
      const div = document.createElement('div');
      div.className = 'text-sm';
      div.innerHTML = `<span class="font-semibold text-empowerment-pink">Route</span> suggested with well-lit streets and service points.`;
      info.prepend(div);
    }
  });
})();

/* ========= 11) Community chat (local demo only) ========= */
(() => {
  const form = $('#chat-form');
  const input = $('#chat-input');
  const box = $('#chat-messages');
  const container = $('#chat-container');
  if (!form || !input || !box || !container) return;

  const template = (text, me=true) => `
    <div class="flex ${me ? 'justify-end' : 'justify-start'} mb-3 animate-[slideUp_.4s_ease]">
      <div class="max-w-[80%] px-4 py-3 rounded-2xl ${me ? 'bg-empowerment-pink text-white' : 'bg-white border border-gray-200 text-gray-800'} shadow-sm">
        ${text}
      </div>
    </div>`;

  const seed = [
    {t:'Welcome to Sister Circle 💞', me:false},
    {t:'Share tips, ask for help, and lift each other up.', me:false}
  ];
  seed.forEach(m => box.insertAdjacentHTML('beforeend', template(m.t, m.me)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    box.insertAdjacentHTML('beforeend', template(val, true));
    container.scrollTop = container.scrollHeight;
    input.value = '';
    // simple auto-reply
    setTimeout(()=>{
      box.insertAdjacentHTML('beforeend', template('Thanks for sharing. You are not alone. 💪', false));
      container.scrollTop = container.scrollHeight;
    }, 700);
  });
})();

/* ========= 12) Tiny toast helper ========= */
function toast(msg){
  let t = document.createElement('div');
  t.className = 'fixed left-1/2 -translate-x-1/2 bottom-6 z-[9999] px-4 py-3 rounded-xl text-sm text-white shadow-lg';
  t.style.background = 'linear-gradient(90deg, var(--pink), var(--purple))';
  t.style.animation = 'scaleIn .25s ease';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translate(-50%, 8px)'; }, 2200);
  setTimeout(()=> t.remove(), 2600);
}
