(() => {
  const $ = s => document.querySelector(s);
  /* Set your YouTube channel ID (starts with UC) to show your latest uploads automatically. */
  const YT_CHANNEL_ID = '';
  const YT_FALLBACK_VIDEO = 'FQYOjyafOcY';
  const TWITCH = 'minewdjhu';

  const nav = $('.site-nav'), btn = $('.nav-toggle');
  if (btn) {
    const close = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));
    document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // Next scheduled stream: Mon, Thu, Fri, Sat, 8pm-11pm UK time
  const lf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });
  const part = (t, k) => +lf.formatToParts(t).find(p => p.type === k).value;
  const londonAt = (y, m, d, h) => {
    const g = Date.UTC(y, m - 1, d, h), diff = part(g, 'hour') - h;
    return g - (((diff + 12) % 24 + 24) % 24 - 12) * 36e5;
  };
  const nextStream = () => {
    const now = Date.now();
    for (let i = 0; i < 9; i++) {
      const t = now + i * 864e5, y = part(t, 'year'), m = part(t, 'month'), d = part(t, 'day');
      const start = londonAt(y, m, d, 20), end = start + 3 * 36e5;
      if ([1, 4, 5, 6].includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay()) && end > now) return { start, end, now };
    }
  };
  const nextEl = $('#next-stream');
  if (nextEl) {
    const n = nextStream();
    if (n) {
      const when = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(n.start);
      nextEl.textContent = n.now >= n.start ? 'Scheduled to be live right now (8pm to 11pm UK).' : `Next scheduled stream: ${when} your time (8pm UK).`;
    }
  }

  // Live status (free third-party Twitch uptime check; falls back quietly)
  const pill = $('#live-pill');
  if (pill) {
    const set = (cls, txt) => { pill.className = 'status-pill ' + cls; pill.querySelector('span:last-child').textContent = txt; };
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    fetch(`https://decapi.me/twitch/uptime/${TWITCH}`, { signal: ctl.signal }).then(r => r.text()).then(t => {
      if (/offline/i.test(t)) set('off', 'Offline right now');
      else if (!t.trim() || /error|not found|exist|unable/i.test(t)) set('unk', 'On Twitch');
      else set('on', 'Live now');
    }).catch(() => set('unk', 'On Twitch'));
  }

  // Click-to-load Twitch player (no third-party load until requested)
  const tb = $('#twitch-load');
  if (tb) tb.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://player.twitch.tv/?channel=${TWITCH}&parent=${location.hostname}&muted=true`;
    f.allowFullscreen = true; f.title = 'Minewdjhu on Twitch';
    tb.replaceWith(f);
  });

  // YouTube embed: latest uploads if a channel ID is set, otherwise a featured video
  const yt = $('#yt-embed');
  if (yt) {
    const src = YT_CHANNEL_ID ? `videoseries?list=UU${YT_CHANNEL_ID.slice(2)}` : YT_FALLBACK_VIDEO;
    yt.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${src}" title="Minewdjhu on YouTube" loading="lazy" allowfullscreen></iframe>`;
    const lab = $('#yt-label'); if (lab) lab.textContent = YT_CHANNEL_ID ? 'Latest uploads' : 'Featured video';
  }
})();
