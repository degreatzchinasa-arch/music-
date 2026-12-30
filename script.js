/* =========================================================
   COZY MD VINYL — Vanilla JS + GSAP v3 + YouTube IFrame API
   ========================================================= */

(() => {
  'use strict';

  // ---------------- CONSTANTS & STORAGE KEYS ----------------
  const STORE_KEY_TRACKS   = 'cozyVinyl_tracks_v1';
  const STORE_KEY_THEME    = 'cozyVinyl_theme_v1';
  const STORE_KEY_POLAROID = 'cozyVinyl_polaroids_v1';
  const STORE_KEY_STICKERS = 'cozyVinyl_stickers_v1';
  const STORE_KEY_VIBE     = 'cozyVinyl_vibe_v1';

  const ARM_REST_DEG = -16;
  const ARM_PLAY_DEG = 14;

  // Custom vinyl discs in repository root (optional ones hide gracefully if missing)
  const VINYL_CATALOG = [
    { id: 'pink',   name: 'Pink Swirl',  src: './vinyl-pink.png',   themeColor: '#f9b8d7', sleeveBg: '#ffe2f0' },
    { id: 'mint',   name: 'Mint Breeze', src: './vinyl-mint.png',   themeColor: '#a6ece0', sleeveBg: '#dcfaf4' },
    { id: 'sunset', name: 'Sunset Glow', src: './vinyl-sunset.png', themeColor: '#ffc9a6', sleeveBg: '#ffecd9' },
    { id: 'berry',  name: 'Berry Pop',   src: './vinyl-berry.png',  themeColor: '#d9b3ff', sleeveBg: '#f1e1ff' }
  ];

  // Cute pastel SVG data URLs so starter album art & Polaroids look lovely offline
  function svgToDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const DEFAULT_ART = {
    strawberry: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffd6e8"/><stop offset="100%" stop-color="#ffefd6"/></linearGradient></defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="62" cy="58" r="24" fill="#fff" opacity="0.55"/>
      <circle cx="240" cy="235" r="36" fill="#fff" opacity="0.45"/>
      <path d="M150 232c-46-24-72-64-66-102 4-25 26-40 50-35 8 2 13 6 16 10 3-4 8-8 16-10 24-5 46 10 50 35 6 38-20 78-66 102z" fill="#ff6b9d"/>
      <path d="M122 92c10-18 22-22 28-6 6-16 18-12 28 6-10 10-20 12-28 6-8 6-18 4-28-6z" fill="#77d6a3"/>
      <circle cx="128" cy="142" r="4" fill="#ffe9ef"/><circle cx="170" cy="146" r="4" fill="#ffe9ef"/>
      <circle cx="148" cy="176" r="4" fill="#ffe9ef"/><circle cx="118" cy="172" r="3.5" fill="#ffe9ef"/>
      <circle cx="176" cy="182" r="3.5" fill="#ffe9ef"/>
      <circle cx="72" cy="212" r="6" fill="#ff9cc2"/><circle cx="228" cy="82" r="7" fill="#ffd26a"/>
    </svg>`),
    cloud: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9fe8ff"/><stop offset="100%" stop-color="#e8d8ff"/></linearGradient></defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="224" cy="74" r="28" fill="#fff2a8"/>
      <path d="M74 188h152a34 34 0 0 0 6-67 48 48 0 0 0-92-12 32 32 0 0 0-48 26 30 30 0 0 0-18 53z" fill="#fff"/>
      <circle cx="132" cy="154" r="4" fill="#5e4a7a"/><circle cx="168" cy="154" r="4" fill="#5e4a7a"/>
      <path d="M144 164c4 5 8 5 12 0" stroke="#ff86b6" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="82" cy="222" r="6" fill="#fff" opacity="0.8"/><circle cx="212" cy="230" r="8" fill="#fff" opacity="0.7"/>
    </svg>`),
    peach: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe1bd"/><stop offset="100%" stop-color="#ffc3d8"/></linearGradient></defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="150" cy="160" r="72" fill="#ffad84"/>
      <path d="M150 96c22-22 46-12 52 14-18 14-36 12-52-14z" fill="#82d9b2"/>
      <circle cx="128" cy="158" r="4.5" fill="#5a3428"/><circle cx="172" cy="158" r="4.5" fill="#5a3428"/>
      <circle cx="116" cy="172" r="7" fill="#ff8496" opacity="0.6"/><circle cx="184" cy="172" r="7" fill="#ff8496" opacity="0.6"/>
      <path d="M143 172c5 5 9 5 14 0" stroke="#5a3428" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`)
  };

  // Built-in kawaii SVG stickers
  const KAWAII_STICKERS = [
    {
      id: 'sparkles',
      label: 'Sparkles',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 6l4.8 17.2L54 28l-17.2 4.8L32 50l-4.8-17.2L10 28l17.2-4.8z" fill="#ffd95a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="14" r="5" fill="#ff9fd0"/><circle cx="14" cy="48" r="4" fill="#9ee7ff"/></svg>`
    },
    {
      id: 'strawberry',
      label: 'Strawberry',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 56C18 48 11 35 13 24c2-8 10-12 19-9 9-3 17 1 19 9 2 11-5 24-19 32z" fill="#ff5e92" stroke="#fff" stroke-width="3"/><path d="M21 17c4-7 9-8 11-2 2-6 7-5 11 2-5 4-8 4-11 2-3 2-6 2-11-2z" fill="#6cd69a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="30" r="2.2" fill="#fff"/><circle cx="38" cy="31" r="2.2" fill="#fff"/><circle cx="32" cy="41" r="2.2" fill="#fff"/></svg>`
    },
    {
      id: 'cat',
      label: 'Cute Cat',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M14 26L18 10l12 10h4l12-10 4 16c4 14-4 28-18 28S10 40 14 26z" fill="#fff7fb" stroke="#f7a8ce" stroke-width="3" stroke-linejoin="round"/><path d="M19 22l2-7 6 5zM45 22l-2-7-6 5z" fill="#ffb8d9"/><circle cx="25" cy="34" r="3" fill="#4f3344"/><circle cx="39" cy="34" r="3" fill="#4f3344"/><path d="M29 40c2 2 4 2 6 0" stroke="#4f3344" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="39" r="3.5" fill="#ff9cc2" opacity="0.7"/><circle cx="44" cy="39" r="3.5" fill="#ff9cc2" opacity="0.7"/></svg>`
    },
    {
      id: 'cloud',
      label: 'Fluffy Cloud',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M16 46h32a11 11 0 0 0 2-21.8A15 15 0 0 0 21 20a10 10 0 0 0-5 26z" fill="#fff" stroke="#a6dfff" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="35" r="2.2" fill="#4d5c78"/><circle cx="38" cy="35" r="2.2" fill="#4d5c78"/><path d="M29 39c2 2 4 2 6 0" stroke="#ff8cb8" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`
    },
    {
      id: 'star',
      label: 'Shooting Star',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 7l7.3 15 16.5 2.4-12 11.7 2.8 16.4L32 44.7l-14.6 7.8 2.8-16.4-12-11.7L24.7 22z" fill="#ffe066" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="32" r="2.2" fill="#6b4a1e"/><circle cx="38" cy="32" r="2.2" fill="#6b4a1e"/></svg>`
    },
    {
      id: 'heart',
      label: 'Pastel Heart',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 54C16 42 8 32 8 22c0-8 6-14 14-14 5 0 8 3 10 6 2-3 5-6 10-6 8 0 14 6 14 14 0 10-8 20-24 32z" fill="#ff7ab8" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M18 19c1-3 3-5 6-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/></svg>`
    },
    {
      id: 'bow',
      label: 'Ribbon Bow',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 32C22 18 8 18 10 30c2 10 14 10 22 2zM32 32c10-14 24-14 22-2-2 10-14 10-22 2z" fill="#ffa1d0" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M28 34l-8 18 8-4 4-14zM36 34l8 18-8-4-4-14z" fill="#ff7ab8" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="31" r="6" fill="#ff66a8" stroke="#fff" stroke-width="2.5"/></svg>`
    },
    {
      id: 'music',
      label: 'Music Notes',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M24 44V16l26-6v28" fill="none" stroke="#b672ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="46" r="8" fill="#ff89c2" stroke="#fff" stroke-width="3"/><circle cx="45" cy="40" r="8" fill="#7ddcff" stroke="#fff" stroke-width="3"/></svg>`
    },
    {
      id: 'butterfly',
      label: 'Butterfly',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><ellipse cx="20" cy="24" rx="12" ry="11" fill="#c79dff" stroke="#fff" stroke-width="2.5"/><ellipse cx="44" cy="24" rx="12" ry="11" fill="#c79dff" stroke="#fff" stroke-width="2.5"/><ellipse cx="22" cy="41" rx="9" ry="8" fill="#ff9ed0" stroke="#fff" stroke-width="2.5"/><ellipse cx="42" cy="41" rx="9" ry="8" fill="#ff9ed0" stroke="#fff" stroke-width="2.5"/><rect x="29" y="18" width="6" height="28" rx="3" fill="#63406e"/></svg>`
    },
    {
      id: 'blossom',
      label: 'Cherry Blossom',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g fill="#ffc2de" stroke="#fff" stroke-width="2.5"><circle cx="32" cy="18" r="10"/><circle cx="46" cy="28" r="10"/><circle cx="41" cy="44" r="10"/><circle cx="23" cy="44" r="10"/><circle cx="18" cy="28" r="10"/></g><circle cx="32" cy="32" r="8" fill="#ffe169"/></svg>`
    },
    {
      id: 'moon',
      label: 'Tiny Moon',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M40 12a22 22 0 1 0 12 36A18 18 0 0 1 40 12z" fill="#ffe588" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="16" r="4" fill="#a8e8ff"/></svg>`
    },
    {
      id: 'latte',
      label: 'Iced Latte',
      svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M36 6l6 18" stroke="#ff82b8" stroke-width="4" stroke-linecap="round"/><path d="M18 22h28l-4 32H22z" fill="#e5b899" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="15" y="18" width="34" height="7" rx="3.5" fill="#fff"/><path d="M21 38h22l-2 14H23z" fill="#fff1e5" opacity="0.65"/></svg>`
    }
  ];

  // Starter cozy playlist (user can drop any YouTube / YT Music link or upload audio)
  const DEFAULT_TRACKS = [
    {
      id: 'starter-1',
      title: 'peaceful piano & rain',
      artist: 'Cozy Starter Mix',
      type: 'youtube',
      videoId: 'lTRiuFIWV54',
      cover: 'https://i.ytimg.com/vi/lTRiuFIWV54/hqdefault.jpg',
      color: '#daf8f2'
    },
    {
      id: 'starter-2',
      title: 'synthwave radio',
      artist: 'Lofi Girl · YouTube',
      type: 'youtube',
      videoId: '4xDzrJKXOOY',
      cover: 'https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg',
      color: '#e5dcff'
    },
    {
      id: 'starter-3',
      title: 'sunday strawberry tea',
      artist: 'Cozy Local Loop',
      type: 'demo',
      cover: DEFAULT_ART.strawberry,
      color: '#ffe0ef'
    }
  ];

  // ---------------- STATE ----------------
  let tracks = loadJson(STORE_KEY_TRACKS, DEFAULT_TRACKS);
  if (!Array.isArray(tracks) || tracks.length === 0) tracks = [...DEFAULT_TRACKS];
  let currentIndex = 0;
  let activeTheme = localStorage.getItem(STORE_KEY_THEME) || 'pink';
  let polaroids = loadJson(STORE_KEY_POLAROID, [null, null, null]);
  let stickers = loadJson(STORE_KEY_STICKERS, []);
  let currentVibe = localStorage.getItem(STORE_KEY_VIBE) || 'daydream';

  let isPlaying = false;
  let spinTween = null;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlayAfterReady = false;
  let wakeLock = null;
  let activePolaroidSlot = null;
  let selectedStickerId = null;

  // ---------------- DOM REFERENCES ----------------
  const body = document.body;
  const themeColorMeta = document.getElementById('themeColorMeta');
  const statusTime = document.getElementById('statusTime');
  const statusBattery = document.getElementById('statusBattery');

  const sleeveArt = document.getElementById('sleeveArt');
  const albumSleeve = document.getElementById('albumSleeve');
  const trackTitle = document.getElementById('trackTitle');
  const trackSub = document.getElementById('trackSub');
  const btnPrev = document.getElementById('btnPrev');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const btnNext = document.getElementById('btnNext');

  const vinylPlatter = document.getElementById('vinylPlatter');
  const vinylSpinner = document.getElementById('vinylSpinner');
  const vinylDiscImg = document.getElementById('vinylDiscImg');
  const vinylLabelArt = document.getElementById('vinylLabelArt');
  const tonearmWrap = document.getElementById('tonearmWrap');
  const swatchStrip = document.getElementById('swatchStrip');
  const playStateChip = document.getElementById('playStateChip');
  const noteTip = document.getElementById('noteTip');

  const localAudio = document.getElementById('localAudio');
  const polaroidFileInput = document.getElementById('polaroidFileInput');
  const stickerFileInput = document.getElementById('stickerFileInput');
  const audioFileInput = document.getElementById('audioFileInput');

  const handheldWidget = document.getElementById('handheldWidget');
  const vibeLabel = document.getElementById('vibeLabel');
  const vibeLayer = document.getElementById('vibeLayer');

  const viewPlayer = document.getElementById('viewPlayer');
  const viewShelf = document.getElementById('viewShelf');
  const dockPlayer = document.getElementById('dockPlayer');
  const dockShelf = document.getElementById('dockShelf');
  const dockAdd = document.getElementById('dockAdd');
  const dockShower = document.getElementById('dockShower');

  const sleeveStack = document.getElementById('sleeveStack');
  const shelfCount = document.getElementById('shelfCount');
  const btnShelfAdd = document.getElementById('btnShelfAdd');
  const btnQuickAdd = document.getElementById('btnQuickAdd');
  const btnQuickUpload = document.getElementById('btnQuickUpload');

  const btnOpenStickers = document.getElementById('btnOpenStickers');
  const btnCloseStickers = document.getElementById('btnCloseStickers');
  const stickerBackdrop = document.getElementById('stickerBackdrop');
  const stickerDrawer = document.getElementById('stickerDrawer');
  const stickerGrid = document.getElementById('stickerGrid');
  const stickerLayer = document.getElementById('stickerLayer');
  const btnUploadSticker = document.getElementById('btnUploadSticker');
  const btnClearStickers = document.getElementById('btnClearStickers');

  const addBackdrop = document.getElementById('addBackdrop');
  const addModal = document.getElementById('addModal');
  const btnCloseAdd = document.getElementById('btnCloseAdd');
  const addSongForm = document.getElementById('addSongForm');
  const ytUrlInput = document.getElementById('ytUrlInput');
  const btnModalUploadAudio = document.getElementById('btnModalUploadAudio');

  const toastWrap = document.getElementById('toastWrap');

  // ---------------- HELPERS ----------------
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      showToast('Storage is full — try removing a photo or sticker.');
    }
  }

  function showToast(message, actionLabel, onAction) {
    const el = document.createElement('div');
    el.className = 'toast';
    const text = document.createElement('div');
    text.textContent = message;
    el.appendChild(text);

    if (actionLabel && typeof onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        el.remove();
      });
      el.appendChild(btn);
    }

    toastWrap.appendChild(el);
    gsap.fromTo(el, { y: -16, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.7)' });

    const ttl = actionLabel ? 5500 : 3200;
    setTimeout(() => {
      if (!el.isConnected) return;
      gsap.to(el, { y: -10, opacity: 0, duration: 0.25, onComplete: () => el.remove() });
    }, ttl);
  }

  function extractYouTubeId(url) {
    if (!url) return null;
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const patterns = [
      /(?:youtube\.com\/watch\?.*v=|music\.youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
      /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
    ];
    for (const re of patterns) {
      const m = trimmed.match(re);
      if (m) return m[1];
    }
    return null;
  }

  function getCurrentTrack() {
    return tracks[currentIndex] || tracks[0];
  }

  // ---------------- 1. VINYL SWATCHES & THEME SYNC ----------------
  function initSwatches() {
    swatchStrip.innerHTML = '';
    VINYL_CATALOG.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vinyl-swatch' + (v.id === activeTheme ? ' active' : '');
      btn.dataset.themeId = v.id;
      btn.title = v.name;
      btn.setAttribute('aria-label', v.name);

      const img = document.createElement('img');
      img.src = v.src;
      img.alt = v.name;
      // Gracefully hide any optional swatch whose image isn't found
      img.onerror = () => {
        btn.style.display = 'none';
      };

      btn.appendChild(img);
      btn.addEventListener('click', () => applyVinylTheme(v.id, true));
      swatchStrip.appendChild(btn);
    });
    applyVinylTheme(activeTheme, false);
  }

  function applyVinylTheme(themeId, animate) {
    const found = VINYL_CATALOG.find((v) => v.id === themeId) || VINYL_CATALOG[0];
    activeTheme = found.id;
    body.dataset.theme = activeTheme;
    vinylDiscImg.src = found.src;
    if (themeColorMeta) themeColorMeta.content = found.themeColor;
    localStorage.setItem(STORE_KEY_THEME, activeTheme);

    document.querySelectorAll('.vinyl-swatch').forEach((el) => {
      el.classList.toggle('active', el.dataset.themeId === activeTheme);
    });

    if (animate && window.gsap) {
      gsap.fromTo(vinylPlatter, { scale: 0.92 }, { scale: 1, duration: 0.45, ease: 'back.out(2.1)' });
    }
  }

  // ---------------- 2. GSAP TURNTABLE & TONEARM PHYSICS ----------------
  function initSpinTween() {
    spinTween = gsap.to(vinylSpinner, {
      rotation: '+=360',
      duration: 6.5,
      repeat: -1,
      ease: 'none',
      paused: true
    });
    gsap.set(tonearmWrap, { rotation: ARM_REST_DEG });
  }

  function moveTonearmTo(deg, duration = 0.55) {
    gsap.to(tonearmWrap, {
      rotation: deg,
      duration,
      ease: 'power2.inOut'
    });
    tonearmWrap.setAttribute('aria-valuenow', deg > 0 ? '1' : '0');
  }

  function startPlayback() {
    const track = getCurrentTrack();
    if (!track) return;

    isPlaying = true;
    body.classList.add('is-playing');
    playStateChip.textContent = 'playing';
    noteTip.textContent = `Spinning "${track.title}" — tap needle or record to pause.`;
    moveTonearmTo(ARM_PLAY_DEG, 0.55);
    if (spinTween) spinTween.play();

    if (track.type === 'local' && track.audioUrl) {
      stopYouTubeAudio();
      if (localAudio.src !== track.audioUrl) localAudio.src = track.audioUrl;
      localAudio.play().catch(() => {});
    } else if (track.type === 'youtube' && track.videoId) {
      localAudio.pause();
      if (ytReady && ytPlayer && typeof ytPlayer.loadVideoById === 'function') {
        const curId = ytPlayer.getVideoData ? ytPlayer.getVideoData().video_id : null;
        if (curId !== track.videoId) {
          ytPlayer.loadVideoById(track.videoId);
        } else {
          ytPlayer.playVideo();
        }
      } else {
        pendingPlayAfterReady = true;
      }
    }
    renderShelf();
  }

  function pausePlayback() {
    isPlaying = false;
    body.classList.remove('is-playing');
    playStateChip.textContent = 'paused';
    noteTip.textContent = 'Tap the vinyl or drag the needle onto the record to start playing ♪';
    moveTonearmTo(ARM_REST_DEG, 0.5);
    if (spinTween) spinTween.pause();
    localAudio.pause();
    stopYouTubeAudio();
    renderShelf();
  }

  function stopYouTubeAudio() {
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try { ytPlayer.pauseVideo(); } catch {}
    }
  }

  function togglePlayback() {
    if (isPlaying) pausePlayback();
    else startPlayback();
  }

  // Interactive drag on sleek-tonearm.png
  let armDragging = false;
  let armDragStartX = 0;
  let armDragStartAngle = ARM_REST_DEG;
  let armMoved = false;

  tonearmWrap.addEventListener('pointerdown', (e) => {
    armDragging = true;
    armMoved = false;
    armDragStartX = e.clientX;
    armDragStartAngle = Number(gsap.getProperty(tonearmWrap, 'rotation')) || ARM_REST_DEG;
    tonearmWrap.setPointerCapture(e.pointerId);
  });

  tonearmWrap.addEventListener('pointermove', (e) => {
    if (!armDragging) return;
    const dx = e.clientX - armDragStartX;
    if (Math.abs(dx) > 5) armMoved = true;
    // Dragging left (negative dx) swings the needle onto the spinning record
    const nextAngle = Math.max(ARM_REST_DEG - 4, Math.min(ARM_PLAY_DEG + 4, armDragStartAngle - dx * 0.42));
    gsap.set(tonearmWrap, { rotation: nextAngle });
  });

  function finishArmDrag() {
    if (!armDragging) return;
    armDragging = false;
    if (!armMoved) {
      togglePlayback();
      return;
    }
    const angle = Number(gsap.getProperty(tonearmWrap, 'rotation')) || ARM_REST_DEG;
    if (angle >= -1) startPlayback();
    else pausePlayback();
  }

  tonearmWrap.addEventListener('pointerup', finishArmDrag);
  tonearmWrap.addEventListener('pointercancel', finishArmDrag);

  vinylPlatter.addEventListener('click', togglePlayback);
  btnPlayPause.addEventListener('click', togglePlayback);

  btnPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentIndex, isPlaying);
  });

  btnNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % tracks.length;
    loadTrack(currentIndex, isPlaying);
  });

  albumSleeve.addEventListener('click', () => switchView('shelf'));

  // ---------------- 3. LOAD TRACK & RENDER SHELF ----------------
  function loadTrack(idx, autoPlay = false) {
    currentIndex = Math.max(0, Math.min(idx, tracks.length - 1));
    const track = getCurrentTrack();
    if (!track) return;

    trackTitle.textContent = track.title;
    trackSub.textContent = track.artist || (track.type === 'local' ? 'Local Audio' : 'YouTube Music');
    const coverSrc = track.cover || DEFAULT_ART.strawberry;
    sleeveArt.src = coverSrc;
    vinylLabelArt.src = coverSrc;
    sleeveArt.onerror = () => { sleeveArt.src = DEFAULT_ART.strawberry; };
    vinylLabelArt.onerror = () => { vinylLabelArt.src = DEFAULT_ART.strawberry; };

    gsap.fromTo(albumSleeve, { scale: 0.94, opacity: 0.85 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.7)' });

    if (autoPlay) {
      startPlayback();
    } else if (!isPlaying) {
      playStateChip.textContent = 'ready';
    }
    renderShelf();
  }

  function renderShelf() {
    shelfCount.textContent = `${tracks.length} record${tracks.length === 1 ? '' : 's'} in your stack`;
    const activeVinyl = VINYL_CATALOG.find((v) => v.id === activeTheme) || VINYL_CATALOG[0];
    const pastelColors = ['#ffe2f0', '#dcfaf4', '#ffecd9', '#f1e1ff', '#fff4cc', '#e0f0ff'];

    sleeveStack.innerHTML = '';
    tracks.forEach((t, idx) => {
      const card = document.createElement('div');
      card.className = 'stack-item' + (idx === currentIndex ? ' active-track' : '');
      card.style.background = t.color || pastelColors[idx % pastelColors.length];
      card.setAttribute('role', 'listitem');

      const cover = document.createElement('img');
      cover.className = 'stack-cover';
      cover.src = t.cover || DEFAULT_ART.strawberry;
      cover.alt = t.title;
      cover.onerror = () => { cover.src = DEFAULT_ART.strawberry; };

      const info = document.createElement('div');
      info.className = 'stack-info';
      const title = document.createElement('p');
      title.className = 'stack-song';
      title.textContent = t.title;
      const src = document.createElement('p');
      src.className = 'stack-source';
      src.textContent = (idx === currentIndex && isPlaying ? '♪ Now spinning · ' : '') + (t.artist || 'Saved Track');
      info.append(title, src);

      const peek = document.createElement('img');
      peek.className = 'stack-peek-vinyl';
      peek.src = activeVinyl.src;
      peek.alt = '';

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'stack-delete';
      del.textContent = '×';
      del.title = 'Remove track';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        if (tracks.length <= 1) {
          showToast('Keep at least one record on your shelf ♡');
          return;
        }
        tracks.splice(idx, 1);
        persistTracks();
        if (currentIndex >= tracks.length) currentIndex = tracks.length - 1;
        loadTrack(currentIndex, false);
        showToast('Removed from shelf');
      });

      card.append(cover, info, peek, del);
      card.addEventListener('click', () => {
        loadTrack(idx, true);
        switchView('player');
      });
      sleeveStack.appendChild(card);
    });
  }

  function persistTracks() {
    // Only persist non-blob URLs (local object URLs cannot survive refresh)
    const savable = tracks.filter((t) => t.type !== 'local');
    saveJson(STORE_KEY_TRACKS, savable.length ? savable : DEFAULT_TRACKS);
  }

  // ---------------- 4. YOUTUBE IFRAME PLAYER API ----------------
  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('ytPlayer', {
      height: '200',
      width: '200',
      videoId: (getCurrentTrack() && getCurrentTrack().videoId) || DEFAULT_TRACKS[0].videoId,
      playerVars: {
        playsinline: 1,
        controls: 0,
        disablekb: 1,
        rel: 0,
        origin: window.location.origin
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlayAfterReady) {
            pendingPlayAfterReady = false;
            startPlayback();
          }
        },
        onStateChange: (ev) => {
          if (ev.data === YT.PlayerState.ENDED) {
            currentIndex = (currentIndex + 1) % tracks.length;
            loadTrack(currentIndex, true);
          }
        },
        onError: (ev) => {
          if (!isPlaying) return;
          if (ev.data === 101 || ev.data === 150) {
            pausePlayback();
            showToast(
              'This label disabled embedding. Try pasting its lyric video or music video link — or upload an MP3!',
              'Upload MP3',
              () => audioFileInput.click()
            );
          } else {
            showToast('Couldn’t stream that link — try another YouTube video or local audio.');
            pausePlayback();
          }
        }
      }
    });
  };

  // ---------------- 5. ADD YOUTUBE LINK / LOCAL AUDIO ----------------
  async function handleAddYouTubeUrl(rawUrl) {
    const id = extractYouTubeId(rawUrl);
    if (!id) {
      showToast('Please paste a valid YouTube or YouTube Music link ♡');
      return;
    }

    const pastelColors = ['#ffe2f0', '#dcfaf4', '#ffecd9', '#f1e1ff', '#fff4cc', '#e0f0ff'];
    const newTrack = {
      id: 'yt-' + id + '-' + Date.now(),
      title: 'Loading track...',
      artist: 'YouTube Music',
      type: 'youtube',
      videoId: id,
      cover: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      color: pastelColors[tracks.length % pastelColors.length]
    };

    tracks.unshift(newTrack);
    currentIndex = 0;
    closeSheets();
    loadTrack(0, false);
    showToast('Added! Fetching song title…');

    try {
      const resp = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
      if (resp.ok) {
        const data = await resp.json();
        newTrack.title = data.title || `Track ${id}`;
        newTrack.artist = data.author_name ? `${data.author_name} · YouTube` : 'YouTube';
      } else {
        newTrack.title = `YouTube Track (${id})`;
      }
    } catch {
      newTrack.title = `YouTube Track (${id})`;
    }

    persistTracks();
    loadTrack(0, true);
    showToast(`Now spinning: ${newTrack.title}`);
  }

  addSongForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleAddYouTubeUrl(ytUrlInput.value);
    ytUrlInput.value = '';
  });

  audioFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    const newTrack = {
      id: 'local-' + Date.now(),
      title: cleanName,
      artist: 'Local Audio',
      type: 'local',
      audioUrl: url,
      cover: DEFAULT_ART.peach,
      color: '#ffecd9'
    };
    tracks.unshift(newTrack);
    currentIndex = 0;
    closeSheets();
    switchView('player');
    loadTrack(0, true);
    showToast(`Loaded local file: ${cleanName}`);
    audioFileInput.value = '';
  });

  localAudio.addEventListener('ended', () => {
    currentIndex = (currentIndex + 1) % tracks.length;
    loadTrack(currentIndex, true);
  });

  // ---------------- 6. POLAROID PHOTO FRAMES ----------------
  const defaultPolaroidArt = [DEFAULT_ART.strawberry, DEFAULT_ART.cloud, DEFAULT_ART.peach];

  function renderPolaroids() {
    document.querySelectorAll('.polaroid-card').forEach((card) => {
      const slot = Number(card.dataset.slot);
      const img = document.getElementById('polaroidImg' + slot);
      const saved = polaroids[slot];
      if (saved) {
        img.src = saved;
        card.classList.add('has-photo');
      } else {
        img.src = defaultPolaroidArt[slot];
        card.classList.remove('has-photo');
      }
    });
  }

  document.querySelectorAll('.polaroid-card').forEach((card) => {
    card.addEventListener('click', () => {
      activePolaroidSlot = Number(card.dataset.slot);
      polaroidFileInput.click();
    });
  });

  function compressImageToDataUrl(file, maxDim, mimeType, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height / width) * maxDim);
              width = maxDim;
            } else {
              width = Math.round((width / height) * maxDim);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL(mimeType, quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  polaroidFileInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || activePolaroidSlot === null) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 480, 'image/jpeg', 0.82);
      polaroids[activePolaroidSlot] = dataUrl;
      saveJson(STORE_KEY_POLAROID, polaroids);
      renderPolaroids();
      showToast('Polaroid photo saved ♡');
    } catch {
      showToast('Could not read that photo.');
    }
    polaroidFileInput.value = '';
  });

  // ---------------- 7. RETRO HANDHELD VIBE WIDGET ----------------
  const VIBES = ['daydream', 'cloudy', 'twilight'];
  const VIBE_SYMBOLS = {
    daydream: ['✦', '♡', '♪'],
    cloudy:   ['☁', '·', '˚'],
    twilight: ['☾', '✧', '♪']
  };

  function applyVibe(vibe, notify) {
    currentVibe = VIBES.includes(vibe) ? vibe : 'daydream';
    body.dataset.vibe = currentVibe;
    vibeLabel.textContent = currentVibe;
    localStorage.setItem(STORE_KEY_VIBE, currentVibe);

    vibeLayer.innerHTML = '';
    const symbols = VIBE_SYMBOLS[currentVibe];
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement('span');
      sp.className = 'vibe-float';
      sp.textContent = symbols[i % symbols.length];
      sp.style.left = `${10 + i * 16}%`;
      sp.style.animationDuration = `${8 + (i % 3) * 3}s`;
      sp.style.animationDelay = `${-i * 1.9}s`;
      sp.style.color = currentVibe === 'twilight' ? '#f6d8ff' : '#ffffff';
      vibeLayer.appendChild(sp);
    }

    if (notify) {
      gsap.fromTo(handheldWidget, { scale: 0.92, rotation: -3 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.2)' });
      showToast(`Vibe switched to ${currentVibe} ✨`);
    }
  }

  handheldWidget.addEventListener('click', () => {
    const next = VIBES[(VIBES.indexOf(currentVibe) + 1) % VIBES.length];
    applyVibe(next, true);
  });

  // ---------------- 8. LIVE CLOCK & BATTERY STATUS PILL ----------------
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    statusTime.textContent = `${hh}:${mm}`;
  }

  function initBattery() {
    if ('getBattery' in navigator) {
      navigator.getBattery().then((battery) => {
        const update = () => {
          const pct = Math.round(battery.level * 100);
          statusBattery.textContent = `${pct}%${battery.charging ? '⚡' : ''}`;
        };
        update();
        battery.addEventListener('levelchange', update);
        battery.addEventListener('chargingchange', update);
      }).catch(() => {
        statusBattery.textContent = '100%';
      });
    } else {
      statusBattery.textContent = '100%';
    }
  }

  // ---------------- 9. DRAGGABLE KAWAII STICKERS ----------------
  function buildStickerDrawer() {
    stickerGrid.innerHTML = '';
    KAWAII_STICKERS.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-choice';
      btn.title = st.label;
      btn.setAttribute('aria-label', `Add ${st.label} sticker`);
      btn.innerHTML = st.svg;
      btn.addEventListener('click', () => {
        addSticker({ kind: 'builtin', stickerId: st.id });
        closeSheets();
      });
      stickerGrid.appendChild(btn);
    });
  }

  function addSticker(payload) {
    const shell = document.getElementById('appShell');
    const rect = shell.getBoundingClientRect();
    const obj = {
      id: 'st-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      kind: payload.kind,
      stickerId: payload.stickerId || null,
      dataUrl: payload.dataUrl || null,
      x: Math.round(rect.width * 0.5 - 32 + (Math.random() - 0.5) * 80),
      y: Math.round(rect.height * 0.45 - 32 + (Math.random() - 0.5) * 80),
      scale: 1,
      rot: Math.round((Math.random() - 0.5) * 24)
    };
    stickers.push(obj);
    saveJson(STORE_KEY_STICKERS, stickers);
    const el = renderOneSticker(obj);
    gsap.fromTo(el, { scale: 0, rotation: obj.rot - 25 }, { scale: obj.scale, rotation: obj.rot, duration: 0.5, ease: 'back.out(2.2)' });
    selectSticker(obj.id);
  }

  function renderStickers() {
    stickerLayer.innerHTML = '';
    stickers.forEach((st) => renderOneSticker(st));
  }

  function renderOneSticker(obj) {
    const el = document.createElement('div');
    el.className = 'placed-sticker' + (selectedStickerId === obj.id ? ' selected' : '');
    el.dataset.id = obj.id;
    gsap.set(el, { x: obj.x, y: obj.y, scale: obj.scale, rotation: obj.rot });

    if (obj.kind === 'custom' && obj.dataUrl) {
      const img = document.createElement('img');
      img.src = obj.dataUrl;
      img.alt = 'Custom sticker';
      img.draggable = false;
      el.appendChild(img);
    } else {
      const def = KAWAII_STICKERS.find((s) => s.id === obj.stickerId) || KAWAII_STICKERS[0];
      el.insertAdjacentHTML('beforeend', def.svg);
    }

    // Mini floating tools when selected (resize, rotate, delete)
    const tools = document.createElement('div');
    tools.className = 'sticker-tools';

    const btnSmaller = document.createElement('button');
    btnSmaller.type = 'button'; btnSmaller.className = 'sticker-tool-btn'; btnSmaller.textContent = '−';
    btnSmaller.addEventListener('pointerdown', (e) => e.stopPropagation());
    btnSmaller.addEventListener('click', (e) => {
      e.stopPropagation();
      obj.scale = Math.max(0.5, Number((obj.scale - 0.16).toFixed(2)));
      gsap.to(el, { scale: obj.scale, duration: 0.18 });
      saveJson(STORE_KEY_STICKERS, stickers);
    });

    const btnLarger = document.createElement('button');
    btnLarger.type = 'button'; btnLarger.className = 'sticker-tool-btn'; btnLarger.textContent = '+';
    btnLarger.addEventListener('pointerdown', (e) => e.stopPropagation());
    btnLarger.addEventListener('click', (e) => {
      e.stopPropagation();
      obj.scale = Math.min(2.2, Number((obj.scale + 0.16).toFixed(2)));
      gsap.to(el, { scale: obj.scale, duration: 0.18 });
      saveJson(STORE_KEY_STICKERS, stickers);
    });

    const btnRot = document.createElement('button');
    btnRot.type = 'button'; btnRot.className = 'sticker-tool-btn'; btnRot.textContent = '↻';
    btnRot.addEventListener('pointerdown', (e) => e.stopPropagation());
    btnRot.addEventListener('click', (e) => {
      e.stopPropagation();
      obj.rot = (obj.rot + 20) % 360;
      gsap.to(el, { rotation: obj.rot, duration: 0.2 });
      saveJson(STORE_KEY_STICKERS, stickers);
    });

    const btnDel = document.createElement('button');
    btnDel.type = 'button'; btnDel.className = 'sticker-tool-btn danger'; btnDel.textContent = '×';
    btnDel.addEventListener('pointerdown', (e) => e.stopPropagation());
    btnDel.addEventListener('click', (e) => {
      e.stopPropagation();
      removeSticker(obj.id, el);
    });

    tools.append(btnSmaller, btnLarger, btnRot, btnDel);
    el.appendChild(tools);

    // Dragging with touch-action: none (never scrolls page) + double-tap delete
    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;
    let lastTap = 0;

    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sticker-tool-btn')) return;
      e.stopPropagation();
      const now = Date.now();
      if (now - lastTap < 280) {
        removeSticker(obj.id, el);
        return;
      }
      lastTap = now;
      selectSticker(obj.id);
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = obj.x;
      origY = obj.y;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      obj.x = Math.round(origX + (e.clientX - startX));
      obj.y = Math.round(origY + (e.clientY - startY));
      gsap.set(el, { x: obj.x, y: obj.y });
    });

    function stopDrag() {
      if (!dragging) return;
      dragging = false;
      saveJson(STORE_KEY_STICKERS, stickers);
    }

    el.addEventListener('pointerup', stopDrag);
    el.addEventListener('pointercancel', stopDrag);

    stickerLayer.appendChild(el);
    return el;
  }

  function selectSticker(id) {
    selectedStickerId = id;
    document.querySelectorAll('.placed-sticker').forEach((n) => {
      n.classList.toggle('selected', n.dataset.id === id);
    });
  }

  function removeSticker(id, el) {
    stickers = stickers.filter((s) => s.id !== id);
    saveJson(STORE_KEY_STICKERS, stickers);
    gsap.to(el, { scale: 0, opacity: 0, duration: 0.22, onComplete: () => el.remove() });
    selectedStickerId = null;
  }

  // Deselect sticker when tapping empty background
  document.getElementById('mainViewport').addEventListener('pointerdown', () => {
    if (selectedStickerId) selectSticker(null);
  });

  btnUploadSticker.addEventListener('click', () => stickerFileInput.click());
  stickerFileInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 240, 'image/png', 0.9);
      addSticker({ kind: 'custom', dataUrl });
      closeSheets();
      showToast('Custom sticker added ✨');
    } catch {
      showToast('Could not load sticker image.');
    }
    stickerFileInput.value = '';
  });

  btnClearStickers.addEventListener('click', () => {
    stickers = [];
    saveJson(STORE_KEY_STICKERS, stickers);
    renderStickers();
    closeSheets();
    showToast('Cleared all stickers');
  });

  // ---------------- 10. NAVIGATION, SHEETS & SHOWER WAKE-LOCK ----------------
  function switchView(view) {
    const isShelf = view === 'shelf';
    body.classList.toggle('on-shelf', isShelf);
    viewPlayer.classList.toggle('active', !isShelf);
    viewShelf.classList.toggle('active', isShelf);
    dockPlayer.classList.toggle('active', !isShelf);
    dockShelf.classList.toggle('active', isShelf);
    if (isShelf) renderShelf();
  }

  dockPlayer.addEventListener('click', () => switchView('player'));
  dockShelf.addEventListener('click', () => switchView('shelf'));

  function openSheet(backdrop, sheet) {
    closeSheets();
    backdrop.hidden = false;
    sheet.hidden = false;
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    gsap.fromTo(sheet, { y: '100%' }, { y: '0%', duration: 0.34, ease: 'power3.out' });
  }

  function closeSheets() {
    [stickerBackdrop, addBackdrop].forEach((b) => { b.hidden = true; });
    [stickerDrawer, addModal].forEach((s) => { s.hidden = true; });
  }

  btnOpenStickers.addEventListener('click', () => openSheet(stickerBackdrop, stickerDrawer));
  btnCloseStickers.addEventListener('click', closeSheets);
  stickerBackdrop.addEventListener('click', closeSheets);

  function openAddModal() {
    openSheet(addBackdrop, addModal);
    setTimeout(() => ytUrlInput.focus(), 180);
  }

  dockAdd.addEventListener('click', openAddModal);
  btnShelfAdd.addEventListener('click', openAddModal);
  btnQuickAdd.addEventListener('click', openAddModal);
  btnCloseAdd.addEventListener('click', closeSheets);
  addBackdrop.addEventListener('click', closeSheets);

  btnQuickUpload.addEventListener('click', () => audioFileInput.click());
  btnModalUploadAudio.addEventListener('click', () => audioFileInput.click());

  // Shower Wake-Lock Toggle
  async function toggleWakeLock() {
    if (!('wakeLock' in navigator)) {
      showToast('Wake-Lock isn’t supported in this browser, sorry ♡');
      return;
    }
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
        dockShower.classList.remove('wakelock-on');
        dockShower.setAttribute('aria-pressed', 'false');
        showToast('Shower Mode off — screen can sleep now.');
      } else {
        wakeLock = await navigator.wakeLock.request('screen');
        dockShower.classList.add('wakelock-on');
        dockShower.setAttribute('aria-pressed', 'true');
        showToast('Shower Mode ON 💧 Screen stays awake!');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
          dockShower.classList.remove('wakelock-on');
          dockShower.setAttribute('aria-pressed', 'false');
        });
      }
    } catch {
      showToast('Couldn’t turn on Shower Mode right now.');
    }
  }

  dockShower.addEventListener('click', toggleWakeLock);

  // ---------------- BOOT ----------------
  initSwatches();
  initSpinTween();
  loadTrack(0, false);
  renderPolaroids();
  buildStickerDrawer();
  renderStickers();
  applyVibe(currentVibe, false);
  updateClock();
  setInterval(updateClock, 15000);
  initBattery();
})();
