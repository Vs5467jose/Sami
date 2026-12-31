/**
 * ==========================================================================
 * CONTROLADOR PRINCIPAL — REGALO DE FIN DE AÑO PARA SAMIRA (2026 → 2027)
 * ==========================================================================
 */

(function () {
  'use strict';

  const DATA = window.SAMI_GIFT_DATA;
  if (!DATA) return;

  // Claves de persistencia en localStorage
  const STORAGE_KEYS = {
    unlocked: 'sami_nye2027_unlocked_v1',
    capsules: 'sami_nye2027_capsules_v1',
    vouchers: 'sami_nye2027_vouchers_v1',
    cheats: 'sami_nye2027_cheats_v1',
    hugSent: 'sami_nye2027_hug_v1',
    febEnvelope: 'sami_nye2027_feb_envelope_v1',
    wishText: 'sami_nye2027_wish_text_v1',
    wishSent: 'sami_nye2027_wish_sent_v1'
  };

  // Referencias del DOM
  const els = {
    heartbeatOverlay: document.getElementById('heartbeatOverlay'),
    creatorBar: document.getElementById('creatorPreviewBar'),
    closeCreatorBarBtn: document.getElementById('closeCreatorBarBtn'),
    simulateMidnightBtn: document.getElementById('simulateMidnightBtn'),
    unlockCapsulesPreviewBtn: document.getElementById('unlockCapsulesPreviewBtn'),
    resetLockBtn: document.getElementById('resetLockBtn'),
    secretPreviewTrigger: document.getElementById('secretPreviewTrigger'),
    audioToggleBtn: document.getElementById('audioToggleBtn'),
    audioLabelText: document.getElementById('audioLabelText'),

    constellationCard: document.getElementById('constellationCard'),
    distanceReadout: document.getElementById('distanceReadout'),

    phaseLocked: document.getElementById('phaseLocked'),
    crystalVault: document.getElementById('crystalVault'),
    padlockBtn: document.getElementById('padlockBtn'),
    vaultStatusLabel: document.getElementById('vaultStatusLabel'),
    cdDays: document.getElementById('cdDays'),
    cdHours: document.getElementById('cdHours'),
    cdMinutes: document.getElementById('cdMinutes'),
    cdSeconds: document.getElementById('cdSeconds'),
    cheatCounter: document.getElementById('cheatCounter'),
    capsulesList: document.getElementById('capsulesList'),

    phaseUnlocked: document.getElementById('phaseUnlocked'),
    replayFireworksBtn: document.getElementById('replayFireworksBtn'),
    letterParagraphs: document.getElementById('letterParagraphs'),
    letterSignoff: document.getElementById('letterSignoff'),
    envelopeStage: document.getElementById('envelopeStage'),
    envelopePromptDesc: document.getElementById('envelopePromptDesc'),
    openFebEnvelopeBtn: document.getElementById('openFebEnvelopeBtn'),
    febBigDate: document.getElementById('febBigDate'),
    febHeadline: document.getElementById('febHeadline'),
    febBody: document.getElementById('febBody'),
    febCountdownLabel: document.getElementById('febCountdownLabel'),
    febDays: document.getElementById('febDays'),
    febHours: document.getElementById('febHours'),
    febMins: document.getElementById('febMins'),
    febSecs: document.getElementById('febSecs'),
    febConfirmWaBtn: document.getElementById('febConfirmWaBtn'),
    febRefoldBtn: document.getElementById('febRefoldBtn'),
    storyTimeline: document.getElementById('storyTimeline'),
    callsShowcase: document.getElementById('callsShowcase'),
    photoGalleryGrid: document.getElementById('photoGalleryGrid'),
    spotifyCardsList: document.getElementById('spotifyCardsList'),
    memoriesGrid: document.getElementById('memoriesGrid'),
    vouchersStack: document.getElementById('vouchersStack'),

    wishMailboxSection: document.getElementById('wishMailboxSection'),
    wishChips: document.getElementById('wishChips'),
    wishTextarea: document.getElementById('wishTextarea'),
    wishSavedBadge: document.getElementById('wishSavedBadge'),
    wishCharCount: document.getElementById('wishCharCount'),
    sendWishWaBtn: document.getElementById('sendWishWaBtn'),
    wishSentStatus: document.getElementById('wishSentStatus'),

    hugHoldBtn: document.getElementById('hugHoldBtn'),
    hugRingProgress: document.getElementById('hugRingProgress'),
    hugIcon: document.getElementById('hugIcon'),
    hugBtnCaption: document.getElementById('hugBtnCaption'),
    hugInstruction: document.getElementById('hugInstruction'),
    hugResultMsg: document.getElementById('hugResultMsg'),

    archiveCapsulesBody: document.getElementById('archiveCapsulesBody'),
    photoLightbox: document.getElementById('photoLightbox'),
    lightboxBackdrop: document.getElementById('lightboxBackdrop'),
    lightboxCloseBtn: document.getElementById('lightboxCloseBtn'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxDate: document.getElementById('lightboxDate'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxText: document.getElementById('lightboxText'),
    toastRegion: document.getElementById('toastRegion')
  };

  // Estado de la aplicación
  const midnightTimestamp = new Date(DATA.midnightTargetISO).getTime();
  let isUnlocked = false;
  let isSimulatingCountdown = false;
  let simulatedTargetTime = null;
  let previewForceCapsules = false;
  let countdownInterval = null;
  let lastTickSecond = -1;

  let cheatCount = Number(localStorage.getItem(STORAGE_KEYS.cheats) || 0);
  let toastIndex = 0;

  let openedCapsules = loadJSON(STORAGE_KEYS.capsules, []);
  let claimedVouchers = loadJSON(STORAGE_KEYS.vouchers, []);
  let hugAlreadySent = localStorage.getItem(STORAGE_KEYS.hugSent) === 'true';

  let secretTapCount = 0;
  let secretTapTimer = null;

  /* ========================================================================
     UTILIDADES DE ALMACENAMIENTO, HÁPTICA Y TOASTS
     ======================================================================== */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function vibrate(pattern) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  function showToast(message, duration = 3600) {
    if (!els.toastRegion) return;
    while (els.toastRegion.children.length >= 2) {
      els.toastRegion.removeChild(els.toastRegion.firstElementChild);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-pill';
    toast.textContent = message;
    els.toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 290);
    }, duration);
  }

  function pad2(num) {
    return String(Math.max(0, Math.floor(num))).padStart(2, '0');
  }

  /* ========================================================================
     RENDERIZADO DE CONTENIDOS DINÁMICOS
     ======================================================================== */
  function renderCapsules() {
    if (!els.capsulesList) return;
    const now = Date.now();
    els.capsulesList.innerHTML = '';

    DATA.preMidnightCapsules.forEach((cap) => {
      const unlockAt = new Date(cap.unlockISO).getTime();
      const isTimeReached = previewForceCapsules || now >= unlockAt;
      const isOpened = openedCapsules.includes(cap.id);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `capsule-${cap.id}`;
      btn.className = 'capsule-card';
      if (isOpened) btn.classList.add('is-opened');
      else if (isTimeReached) btn.classList.add('is-available');

      let stateText = `🔒 ${cap.hourLabel}`;
      if (isOpened) stateText = 'Leída 🤍';
      else if (isTimeReached) stateText = 'Abrir ✨';

      let starSymbol = '🔒';
      if (isOpened) starSymbol = '✦';
      else if (isTimeReached) starSymbol = '✨';

      btn.innerHTML = `
        <div class="capsule-top">
          <div class="capsule-hour-wrap">
            <span class="capsule-star-icon" aria-hidden="true">${starSymbol}</span>
            <div>
              <span class="capsule-hour">${cap.hourLabel}</span>
              <span class="capsule-title">${cap.subtitle}</span>
            </div>
          </div>
          <span class="capsule-state-tag">${stateText}</span>
        </div>
        <div class="capsule-message">${cap.message}</div>
      `;

      btn.addEventListener('click', () => handleCapsuleTap(cap, btn));
      els.capsulesList.appendChild(btn);
    });
  }

  function handleCapsuleTap(cap, cardEl) {
    const unlockAt = new Date(cap.unlockISO).getTime();
    const isTimeReached = previewForceCapsules || Date.now() >= unlockAt;

    if (!isTimeReached) {
      vibrate([25, 40, 30]);
      if (window.samiAudio) window.samiAudio.playDenyLock();
      cardEl.classList.remove('is-shaking');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-shaking');
      showToast(cap.lockedHint);
      return;
    }

    if (!openedCapsules.includes(cap.id)) {
      openedCapsules.push(cap.id);
      saveJSON(STORAGE_KEYS.capsules, openedCapsules);
      vibrate([30, 50]);
      if (window.samiAudio) window.samiAudio.playSparkleChime();

      const rect = cardEl.getBoundingClientRect();
      if (window.samiSky) {
        window.samiSky.burstConfettiAt(rect.left + rect.width / 2, rect.top + 24, 26);
      }
      renderCapsules();
    } else if (window.samiAudio) {
      window.samiAudio.playCardFlip();
    }
  }

  function renderArchiveCapsules() {
    if (!els.archiveCapsulesBody) return;
    els.archiveCapsulesBody.innerHTML = DATA.preMidnightCapsules
      .map(
        (cap) => `
        <div class="archive-item">
          <strong>✦ ${cap.hourLabel} — ${cap.subtitle}</strong>
          <p>${cap.message}</p>
        </div>
      `
      )
      .join('');
  }

  function renderLetter() {
    if (!els.letterParagraphs) return;
    els.letterParagraphs.innerHTML = DATA.letterParagraphs
      .map((html, idx) => `<p class="letter-p" data-p-idx="${idx}">${html}</p>`)
      .join('');
  }

  function revealLetterStaggered() {
    const paragraphs = document.querySelectorAll('.letter-p');
    paragraphs.forEach((p, idx) => {
      window.setTimeout(() => p.classList.add('is-revealed'), 280 + idx * 520);
    });
    if (els.letterSignoff) {
      window.setTimeout(() => els.letterSignoff.classList.add('is-revealed'), 350 + paragraphs.length * 520);
    }
  }

  /* ========================================================================
     LÍNEA DE TIEMPO: CÓMO EMPEZAMOS Y LO QUE VIENE
     ======================================================================== */
  function renderTimeline() {
    if (!els.storyTimeline || !DATA.storyTimeline) return;
    els.storyTimeline.innerHTML = DATA.storyTimeline
      .map(
        (step) => `
        <li class="timeline-item${step.highlight ? ' timeline-item--promise' : ''}">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-card">
            <div class="timeline-head">
              <span class="timeline-date">${step.date}</span>
              <span class="timeline-badge">${step.badge}</span>
            </div>
            <h4 class="timeline-title">${step.title}</h4>
            <p class="timeline-text">${step.text}</p>
          </div>
        </li>
      `
      )
      .join('');
  }

  /* ========================================================================
     TIEMPO EN LLAMADAS, VIDEOLLAMADAS Y ESTADÍSTICAS REALES
     ======================================================================== */
  function renderCallsShowcase() {
    if (!els.callsShowcase || !DATA.connectionStats) return;
    const stats = DATA.connectionStats;

    const metricsHtml = stats.metrics
      .map(
        (m) => `
        <div class="stat-tile">
          <span class="stat-value">${m.value}</span>
          <span class="stat-label">${m.label}</span>
          <span class="stat-sub">${m.sub}</span>
        </div>
      `
      )
      .join('');

    els.callsShowcase.innerHTML = `
      <div class="videocall-hero-card" id="videocallHeroTrigger" role="button" tabindex="0" aria-label="Ver foto de nuestra videollamada en grande">
        <div class="videocall-thumb-wrap">
          <img src="${stats.featuredPhoto}" alt="Captura de nuestra videollamada nocturna" loading="lazy">
          <span class="videocall-live-pill">📹 ${stats.featuredTimeLabel}</span>
        </div>
        <div class="videocall-copy">
          <h4>Nuestras noches en llamada &amp; videollamada</h4>
          <p>${stats.featuredCaption}</p>
        </div>
      </div>
      <div class="stats-grid">${metricsHtml}</div>
    `;

    const trigger = document.getElementById('videocallHeroTrigger');
    if (trigger && DATA.photoGallery && DATA.photoGallery[0]) {
      const openCallPhoto = () => openLightbox(DATA.photoGallery[0]);
      trigger.addEventListener('click', openCallPhoto);
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCallPhoto();
        }
      });
    }
  }

  /* ========================================================================
     GALERÍA DE FOTOS Y LIGHTBOX TÁCTIL
     ======================================================================== */
  function renderPhotoGallery() {
    if (!els.photoGalleryGrid || !DATA.photoGallery) return;
    els.photoGalleryGrid.innerHTML = '';

    DATA.photoGallery.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'polaroid-card';
      btn.id = `gallery-photo-${idx + 1}`;
      btn.setAttribute('aria-label', `Ver foto: ${photo.title}`);

      btn.innerHTML = `
        <div class="polaroid-media">
          <img src="${photo.src}" alt="${photo.title}" loading="lazy">
          <span class="polaroid-badge">${photo.badge}</span>
        </div>
        <div class="polaroid-footer">
          <span class="polaroid-title">${photo.title}</span>
          <span class="polaroid-date">${photo.date}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        vibrate(15);
        if (window.samiAudio) window.samiAudio.playCardFlip();
        openLightbox(photo);
      });

      els.photoGalleryGrid.appendChild(btn);
    });
  }

  function openLightbox(photo) {
    if (!els.photoLightbox || !photo) return;
    els.lightboxImg.src = photo.src;
    els.lightboxImg.alt = photo.title;
    els.lightboxDate.textContent = photo.date;
    els.lightboxTitle.textContent = photo.title;
    els.lightboxText.textContent = photo.caption;
    els.photoLightbox.classList.add('is-open');
    els.photoLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!els.photoLightbox) return;
    els.photoLightbox.classList.remove('is-open');
    els.photoLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function setupLightbox() {
    if (els.lightboxCloseBtn) els.lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (els.lightboxBackdrop) els.lightboxBackdrop.addEventListener('click', closeLightbox);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.photoLightbox && els.photoLightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  /* ========================================================================
     TARJETAS ESTILO SPOTIFY (CANCIONES DEDICADAS Y SALSA A LA DISTANCIA)
     ======================================================================== */
  function renderSpotifyPlaylist() {
    if (!els.spotifyCardsList || !DATA.spotifyPlaylist) return;
    els.spotifyCardsList.innerHTML = '';

    DATA.spotifyPlaylist.forEach((song, idx) => {
      const card = document.createElement('article');
      card.className = 'spotify-card';
      card.id = song.id;
      card.style.setProperty('--sp-from', song.accentFrom);
      card.style.setProperty('--sp-to', song.accentTo);

      const fallbackAttr = song.fallbackCover
        ? `onerror="this.onerror=null;this.src='${song.fallbackCover}'"`
        : '';

      card.innerHTML = `
        <div class="spotify-card-top">
          <div class="spotify-cover-wrap">
            <img src="${song.coverImg}" alt="Portada de ${song.title}" loading="lazy" ${fallbackAttr}>
            <span class="spotify-vinyl-ring" aria-hidden="true"></span>
          </div>

          <div class="spotify-meta">
            <span class="spotify-dedication-pill">${song.dedicationTag}</span>
            <h4 class="spotify-title">${song.title}</h4>
            <p class="spotify-artist">${song.artist}</p>
          </div>

          <a class="spotify-play-btn" href="${song.spotifyUrl}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${song.title} en Spotify">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v14l11-7-11-7z"/>
            </svg>
          </a>
        </div>

        <p class="spotify-quote">${song.quote}</p>

        <div class="spotify-player-bar">
          <div class="spotify-track-rail">
            <span class="spotify-track-fill" style="width: ${song.progressPct}%"></span>
          </div>
          <div class="spotify-bar-foot">
            <span class="spotify-brand-mark">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.35-1.434-5.305-1.76-8.786-.963-.335.077-.67-.133-.746-.469-.077-.335.132-.67.469-.746 3.809-.871 7.076-.496 9.713 1.115.293.18.386.563.207.856zm1.224-2.723c-.226.367-.706.482-1.072.257-2.687-1.652-6.785-2.131-9.965-1.166-.413.127-.848-.106-.973-.517-.125-.413.108-.848.52-.973 3.632-1.102 8.147-.568 11.234 1.328.366.226.48.707.256 1.071zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71c-.493.15-1.016-.128-1.166-.62-.149-.493.129-1.016.621-1.166 3.532-1.073 9.404-.865 13.115 1.338.445.264.59.838.327 1.282-.264.443-.839.59-1.28.322z"/>
              </svg>
              <span>Escuchar en Spotify</span>
            </span>
            <span class="spotify-time">${song.duration}</span>
          </div>
        </div>
      `;

      const link = card.querySelector('.spotify-play-btn');
      if (link) {
        link.addEventListener('click', () => {
          vibrate(20);
          if (window.samiAudio) window.samiAudio.playSparkleChime();
          showToast(`🎶 Abriendo "${song.title}" en Spotify...`, 2400);
        });
      }

      // Hacer también clicable la barra inferior para abrir en Spotify cómodamente en el cel
      const barFoot = card.querySelector('.spotify-brand-mark');
      if (barFoot) {
        barFoot.addEventListener('click', () => {
          vibrate(20);
          window.open(song.spotifyUrl, '_blank', 'noopener,noreferrer');
        });
      }

      els.spotifyCardsList.appendChild(card);
    });
  }

  /* ========================================================================
     FLIP CARDS DEL 2026 Y VALES DEL 2027
     ======================================================================== */
  function renderMemories() {
    if (!els.memoriesGrid) return;
    els.memoriesGrid.innerHTML = '';

    DATA.memories2026.forEach((mem, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.id = `memory-card-${idx + 1}`;
      card.className = 'flip-card';
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', `Recuerdo ${mem.index}: ${mem.title}. Toca para voltear.`);

      card.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-face flip-face--front">
            <div class="flip-top-row">
              <span class="flip-index">Recuerdo ${mem.index}</span>
              <span class="flip-emoji" aria-hidden="true">${mem.emoji}</span>
            </div>
            <h4 class="flip-front-title">${mem.title}</h4>
            <span class="flip-tap-cue">Toca para descubrir ↻</span>
          </div>
          <div class="flip-face flip-face--back">
            <p class="flip-back-text">${mem.backText}</p>
            <span class="flip-back-tag">${mem.tag}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        const flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(flipped));
        vibrate(18);
        if (window.samiAudio) window.samiAudio.playCardFlip();
      });

      els.memoriesGrid.appendChild(card);
    });
  }

  function renderVouchers() {
    if (!els.vouchersStack) return;
    els.vouchersStack.innerHTML = '';

    DATA.vouchers2027.forEach((v) => {
      const isClaimed = claimedVouchers.includes(v.id);
      const article = document.createElement('article');
      article.className = `voucher-ticket${isClaimed ? ' is-claimed' : ''}`;
      article.id = `ticket-${v.id}`;

      article.innerHTML = `
        <div class="voucher-top">
          <span class="voucher-serial">${v.serial}</span>
          <span class="voucher-validity">${v.validity}</span>
        </div>
        <h4 class="voucher-title">${v.title}</h4>
        <div class="voucher-divider"></div>
        <div class="voucher-actions">
          <button type="button" class="voucher-claim-btn" id="claim-btn-${v.id}">
            <span>${isClaimed ? '✓ Reclamado por Sami' : '✨ Reclamar este vale'}</span>
          </button>
          <button type="button" class="voucher-wa-btn" id="wa-btn-${v.id}">
            <span>💬 Cobrárselo a José</span>
          </button>
        </div>
      `;

      const claimBtn = article.querySelector(`#claim-btn-${v.id}`);
      const waBtn = article.querySelector(`#wa-btn-${v.id}`);

      claimBtn.addEventListener('click', () => {
        const rect = claimBtn.getBoundingClientRect();
        if (window.samiSky) {
          window.samiSky.burstConfettiAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            54
          );
        }
        vibrate([30, 45, 65]);
        if (window.samiAudio) window.samiAudio.playVoucherClaim();

        if (!claimedVouchers.includes(v.id)) {
          claimedVouchers.push(v.id);
          saveJSON(STORAGE_KEYS.vouchers, claimedVouchers);
          article.classList.add('is-claimed');
          claimBtn.innerHTML = '<span>✓ Reclamado por Sami</span>';
          showToast('¡Vale guardado oficialmente para tu 2027! ✨');
        } else {
          showToast('Este vale ya es 100% tuyo, mi reina 🤍');
        }
      });

      waBtn.addEventListener('click', () => {
        const url = `https://wa.me/?text=${encodeURIComponent(v.waText)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });

      els.vouchersStack.appendChild(article);
    });
  }

  /* ========================================================================
     SISTEMA ANTI-TRAMPA DEL CANDADO (ANTES DE LAS 12:00 A. M.)
     ======================================================================== */
  function updateCheatCounterUI() {
    if (!els.cheatCounter) return;
    if (cheatCount > 0) {
      els.cheatCounter.textContent = `Intentos de abrirlo antes de las 12: ${cheatCount} 👀`;
      els.cheatCounter.classList.add('is-visible');
    } else {
      els.cheatCounter.textContent = '';
      els.cheatCounter.classList.remove('is-visible');
    }
  }

  function handleLockedVaultTap() {
    if (isUnlocked) return;

    cheatCount += 1;
    try {
      localStorage.setItem(STORAGE_KEYS.cheats, String(cheatCount));
    } catch (e) {}
    updateCheatCounterUI();

    vibrate([35, 50, 45]);
    if (window.samiAudio) window.samiAudio.playDenyLock();

    if (els.crystalVault) {
      els.crystalVault.classList.remove('is-shaking');
      void els.crystalVault.offsetWidth;
      els.crystalVault.classList.add('is-shaking');
    }

    const msg = DATA.antiCheatToasts[toastIndex % DATA.antiCheatToasts.length];
    toastIndex += 1;
    showToast(msg, 3800);
  }

  /* ========================================================================
     CONTADOR EN TIEMPO REAL Y FASE 2: EL CLÍMAX DE MEDIANOCHE
     ======================================================================== */
  function startCountdownLoop() {
    if (countdownInterval) clearInterval(countdownInterval);

    const tick = () => {
      if (isUnlocked) return;

      const now = Date.now();
      const target = isSimulatingCountdown && simulatedTargetTime
        ? simulatedTargetTime
        : midnightTimestamp;

      const diff = target - now;
      const totalSeconds = Math.ceil(diff / 1000);

      if (totalSeconds !== lastTickSecond) {
        if (totalSeconds % 30 === 0) renderCapsules();
        if (totalSeconds > 0 && totalSeconds <= 5) {
          if (window.samiAudio) window.samiAudio.playCountdownTick(totalSeconds <= 3);
          vibrate(25);
        }
        lastTickSecond = totalSeconds;
      }

      if (diff <= 0) {
        setCountdownDigits(0, 0, 0, 0);
        clearInterval(countdownInterval);
        triggerMidnightClimax({ immediate: false });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      setCountdownDigits(days, hours, mins, secs);
    };

    tick();
    countdownInterval = window.setInterval(tick, 250);
  }

  function setCountdownDigits(d, h, m, s) {
    if (els.cdDays) els.cdDays.textContent = pad2(d);
    if (els.cdHours) els.cdHours.textContent = pad2(h);
    if (els.cdMinutes) els.cdMinutes.textContent = pad2(m);
    if (els.cdSeconds) els.cdSeconds.textContent = pad2(s);
  }

  function triggerMidnightClimax({ immediate = false } = {}) {
    if (isUnlocked) return;
    isUnlocked = true;
    isSimulatingCountdown = false;

    try {
      localStorage.setItem(STORAGE_KEYS.unlocked, 'true');
    } catch (e) {}

    if (els.constellationCard) els.constellationCard.classList.add('is-united');
    if (els.distanceReadout) els.distanceReadout.textContent = '0 km en el corazón ✨';

    if (immediate) {
      if (els.phaseLocked) els.phaseLocked.classList.add('is-hidden');
      if (els.phaseUnlocked) els.phaseUnlocked.classList.add('is-active');
      revealLetterStaggered();
      if (window.samiSky) {
        window.setTimeout(() => window.samiSky.startFireworksShow(4500), 350);
      }
      return;
    }

    if (els.padlockBtn && window.samiSky) {
      const rect = els.padlockBtn.getBoundingClientRect();
      if (rect.width > 0) {
        window.samiSky.shatterLockAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else {
        window.samiSky.shatterLockAt(window.innerWidth / 2, window.innerHeight * 0.42);
      }
      els.padlockBtn.classList.add('is-shattering');
    }

    if (els.vaultStatusLabel) {
      els.vaultStatusLabel.textContent = '¡Feliz 2027, Samira! ✨';
    }

    if (els.heartbeatOverlay) {
      els.heartbeatOverlay.classList.add('is-climax-flash');
      window.setTimeout(() => els.heartbeatOverlay.classList.remove('is-climax-flash'), 1500);
    }

    vibrate([70, 60, 90, 60, 160]);
    if (window.samiAudio) window.samiAudio.playMidnightBells();
    if (window.samiSky) window.samiSky.startFireworksShow(9000);

    window.setTimeout(() => {
      if (els.phaseLocked) els.phaseLocked.classList.add('is-exiting');
      window.setTimeout(() => {
        if (els.phaseLocked) {
          els.phaseLocked.classList.add('is-hidden');
          els.phaseLocked.classList.remove('is-exiting');
        }
        if (els.phaseUnlocked) els.phaseUnlocked.classList.add('is-active');
        revealLetterStaggered();
      }, 650);
    }, 850);
  }

  /* ========================================================================
     BOTÓN "ABRAZO DE MEDIANOCHE A LA DISTANCIA" (MANTENER 2 SEG)
     ======================================================================== */
  function setupMidnightHugButton() {
    const btn = els.hugHoldBtn;
    const ring = els.hugRingProgress;
    if (!btn || !ring) return;

    const CIRCUMFERENCE = 352;
    const HOLD_DURATION_MS = 2000;

    let isHolding = false;
    let holdStartTime = 0;
    let rafId = null;
    let heartbeatInterval = null;

    if (hugAlreadySent) {
      els.hugResultMsg.classList.add('is-visible');
      els.hugBtnCaption.textContent = 'Otro abrazo';
      els.hugInstruction.textContent = 'Puedes mantenerlo presionado cada vez que quieras otro abrazo 🤍';
    }

    const setRingProgress = (progress01) => {
      const clamped = Math.max(0, Math.min(1, progress01));
      ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - clamped));
    };

    const stopHold = (completed = false) => {
      if (!isHolding && !completed) return;
      isHolding = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }

      btn.classList.remove('is-holding');
      if (els.heartbeatOverlay) els.heartbeatOverlay.classList.remove('is-pulsing');

      if (!completed) {
        setRingProgress(0);
        if (!hugAlreadySent) {
          els.hugInstruction.textContent = 'Casi... mantén presionado 2 segundos sin soltar 🤍';
        }
      }
    };

    const completeHug = () => {
      stopHold(true);
      setRingProgress(1);
      hugAlreadySent = true;
      try {
        localStorage.setItem(STORAGE_KEYS.hugSent, 'true');
      } catch (e) {}

      btn.classList.add('is-completed');
      els.hugIcon.textContent = '💞';
      els.hugBtnCaption.textContent = 'Enviado ✨';
      els.hugInstruction.textContent = 'Latido recibido al otro lado de los 62 km.';
      els.hugResultMsg.classList.add('is-visible');

      vibrate([85, 90, 140, 90, 220]);
      if (window.samiAudio) window.samiAudio.playEmbraceComplete();

      const rect = btn.getBoundingClientRect();
      if (window.samiSky) {
        window.samiSky.burstConfettiAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);
      }

      showToast(`Abrazo enviado a través de ${DATA.distanceKm} km. Feliz Año Nuevo ✨`, 4200);
    };

    const updateHoldFrame = (now) => {
      if (!isHolding) return;
      const ratio = (now - holdStartTime) / HOLD_DURATION_MS;
      setRingProgress(ratio);
      if (ratio >= 1) {
        completeHug();
        return;
      }
      rafId = requestAnimationFrame(updateHoldFrame);
    };

    const startHold = (ev) => {
      if (ev.type === 'mousedown' && ev.button !== 0) return;
      if (ev.cancelable) ev.preventDefault();
      if (isHolding) return;

      isHolding = true;
      holdStartTime = performance.now();
      btn.classList.add('is-holding');
      els.hugInstruction.textContent = 'Sintiendo el latido... no sueltes ✨';

      if (els.heartbeatOverlay) els.heartbeatOverlay.classList.add('is-pulsing');

      const pulseBeat = () => {
        vibrate([65, 110, 95]);
        if (window.samiAudio) window.samiAudio.playHeartbeatLubDub();
      };
      pulseBeat();
      heartbeatInterval = window.setInterval(pulseBeat, 760);
      rafId = requestAnimationFrame(updateHoldFrame);
    };

    btn.addEventListener('pointerdown', startHold);
    window.addEventListener('pointerup', () => stopHold(false));
    window.addEventListener('pointercancel', () => stopHold(false));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());

    btn.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !isHolding) startHold(e);
    });
    btn.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' || e.key === ' ') stopHold(false);
    });
  }

  /* ========================================================================
     AUDIO Y MODO VISTA PREVIA SECRETO (?preview=2027 / 5 TAPS)
     ======================================================================== */
  function syncAudioUI(isPlaying) {
    if (!els.audioToggleBtn || !els.audioLabelText) return;
    els.audioToggleBtn.classList.toggle('is-playing', isPlaying);
    els.audioToggleBtn.setAttribute('aria-pressed', String(isPlaying));
    els.audioLabelText.textContent = isPlaying ? 'Sonando' : 'Sonido';
  }

  function setupAudioControls() {
    if (!els.audioToggleBtn) return;
    els.audioToggleBtn.addEventListener('click', () => {
      if (!window.samiAudio) return;
      const playing = window.samiAudio.toggleMusic();
      syncAudioUI(playing);
      vibrate(15);
    });
    window.addEventListener('sami:audioStateChanged', (e) => {
      syncAudioUI(Boolean(e.detail && e.detail.playing));
    });
  }

  function openCreatorPreviewBar() {
    if (!els.creatorBar) return;
    els.creatorBar.classList.add('is-visible');
    showToast('🛠️ Modo Vista Previa activado para José Andrés');
  }

  /* ========================================================================
     SOBRE SECRETO DEL 1 DE FEBRERO (PRIMER ENCUENTRO + CONTADOR EN VIVO)
     ======================================================================== */
  let febCountdownTimer = null;

  function updateFebCountdown() {
    if (!DATA.firstMeetingSecret) return;
    const target = new Date(DATA.firstMeetingSecret.targetISO).getTime();
    const diff = target - Date.now();

    if (diff <= 0) {
      if (els.febDays) els.febDays.textContent = '00';
      if (els.febHours) els.febHours.textContent = '00';
      if (els.febMins) els.febMins.textContent = '00';
      if (els.febSecs) els.febSecs.textContent = '00';
      if (els.febCountdownLabel) {
        els.febCountdownLabel.textContent = '¡Llegó el día de vernos por primera vez! ✨';
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (els.febDays) els.febDays.textContent = pad2(days);
    if (els.febHours) els.febHours.textContent = pad2(hours);
    if (els.febMins) els.febMins.textContent = pad2(mins);
    if (els.febSecs) els.febSecs.textContent = pad2(secs);
  }

  function setupFirstMeetingEnvelope() {
    const cfg = DATA.firstMeetingSecret;
    if (!cfg || !els.envelopeStage || !els.openFebEnvelopeBtn) return;

    if (els.febBigDate) els.febBigDate.textContent = cfg.dateDisplay;
    if (els.febHeadline) els.febHeadline.textContent = cfg.headline;
    if (els.febBody) els.febBody.textContent = cfg.message;

    updateFebCountdown();
    if (febCountdownTimer) clearInterval(febCountdownTimer);
    febCountdownTimer = window.setInterval(updateFebCountdown, 1000);

    const openEnvelope = (animate = true) => {
      if (els.envelopeStage.classList.contains('is-opened')) return;

      try {
        localStorage.setItem(STORAGE_KEYS.febEnvelope, 'true');
      } catch (e) {}

      if (els.openFebEnvelopeBtn) {
        els.openFebEnvelopeBtn.setAttribute('aria-expanded', 'true');
      }
      if (els.envelopePromptDesc) {
        els.envelopePromptDesc.textContent = '¡Sobre abierto! Guarda esta fecha en tu corazón ✨';
      }

      if (!animate) {
        els.envelopeStage.classList.add('is-opened');
        return;
      }

      vibrate([40, 60, 100]);
      if (window.samiAudio) {
        window.samiAudio.playSparkleChime();
        window.setTimeout(() => window.samiAudio.playEmbraceComplete(), 220);
      }

      const rect = els.openFebEnvelopeBtn.getBoundingClientRect();
      if (window.samiSky) {
        window.samiSky.burstConfettiAt(
          rect.left + rect.width / 2,
          rect.top + rect.height * 0.5,
          65
        );
      }

      els.envelopeStage.classList.add('is-opening');
      window.setTimeout(() => {
        els.envelopeStage.classList.remove('is-opening');
        els.envelopeStage.classList.add('is-opened');
        showToast('💌 ¡1 de Febrero: nos vemos por primera vez! ✨', 4000);
      }, 420);
    };

    const closeEnvelope = () => {
      els.envelopeStage.classList.remove('is-opened', 'is-opening');
      if (els.openFebEnvelopeBtn) {
        els.openFebEnvelopeBtn.setAttribute('aria-expanded', 'false');
      }
      if (els.envelopePromptDesc) {
        els.envelopePromptDesc.textContent = 'Toca el sello dorado para abrir este sobre y descubrir el día que tanto esperamos.';
      }
      vibrate(18);
      if (window.samiAudio) window.samiAudio.playCardFlip();
    };

    els.openFebEnvelopeBtn.addEventListener('click', () => openEnvelope(true));

    if (els.febRefoldBtn) {
      els.febRefoldBtn.addEventListener('click', closeEnvelope);
    }

    if (els.febConfirmWaBtn) {
      els.febConfirmWaBtn.addEventListener('click', () => {
        vibrate([30, 50]);
        if (window.samiAudio) window.samiAudio.playVoucherClaim();
        const url = `https://wa.me/?text=${encodeURIComponent(cfg.waText)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    if (localStorage.getItem(STORAGE_KEYS.febEnvelope) === 'true') {
      openEnvelope(false);
    }
  }

  /* ========================================================================
     BUZÓN "TU DESEO DE 2027 PARA NOSOTROS" (WHATSAPP + ESTRELLA FUGAZ)
     ======================================================================== */
  function setupWishMailbox() {
    const textarea = els.wishTextarea;
    const sendBtn = els.sendWishWaBtn;
    if (!textarea || !sendBtn) return;

    const updateCount = () => {
      const len = textarea.value.length;
      if (els.wishCharCount) els.wishCharCount.textContent = `${len} / 420`;
    };

    const savedText = localStorage.getItem(STORAGE_KEYS.wishText) || '';
    const wasSent = localStorage.getItem(STORAGE_KEYS.wishSent) === 'true';

    if (savedText) {
      textarea.value = savedText;
      updateCount();
    }

    if (wasSent && els.wishSentStatus) {
      els.wishSentStatus.textContent = '✨ Tu deseo de 2027 ya quedó guardado en el cielo. Puedes editarlo y volverlo a enviar cuando quieras 🤍';
      els.wishSentStatus.classList.add('is-visible');
    }

    textarea.addEventListener('input', () => {
      updateCount();
      try {
        localStorage.setItem(STORAGE_KEYS.wishText, textarea.value);
      } catch (e) {}
      if (els.wishSavedBadge) {
        els.wishSavedBadge.textContent = textarea.value.trim()
          ? 'Guardado ✨'
          : 'Se guarda automáticamente ✨';
      }
    });

    if (els.wishChips) {
      els.wishChips.querySelectorAll('.wish-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const text = chip.getAttribute('data-wish') || '';
          if (!text) return;
          const current = textarea.value.trim();
          textarea.value = current ? `${current} ${text}` : text;
          textarea.value = textarea.value.slice(0, 420);
          updateCount();
          try {
            localStorage.setItem(STORAGE_KEYS.wishText, textarea.value);
          } catch (e) {}
          vibrate(15);
          if (window.samiAudio) window.samiAudio.playCardFlip();
          textarea.focus();
        });
      });
    }

    sendBtn.addEventListener('click', () => {
      const wish = textarea.value.trim();
      if (!wish) {
        vibrate([25, 40, 25]);
        if (window.samiAudio) window.samiAudio.playDenyLock();
        if (els.wishMailboxSection) {
          els.wishMailboxSection.classList.remove('is-shaking');
          void els.wishMailboxSection.offsetWidth;
          els.wishMailboxSection.classList.add('is-shaking');
        }
        showToast('Escribe primero tu deseo de 2027, mi reina ✨');
        textarea.focus();
        return;
      }

      try {
        localStorage.setItem(STORAGE_KEYS.wishText, wish);
        localStorage.setItem(STORAGE_KEYS.wishSent, 'true');
      } catch (e) {}

      vibrate([35, 50, 80]);
      if (window.samiAudio) window.samiAudio.playVoucherClaim();

      const rect = sendBtn.getBoundingClientRect();
      if (window.samiSky) {
        window.samiSky.burstConfettiAt(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          56
        );
        window.samiSky.spawnShootingStar();
      }

      if (els.wishSentStatus) {
        els.wishSentStatus.textContent = '🌠 Deseo lanzado al cielo del 2027 y listo en WhatsApp para José ✨';
        els.wishSentStatus.classList.add('is-visible');
      }

      showToast('🌠 Abriendo WhatsApp con tu deseo de 2027...', 3200);

      const fullWaMessage = `🌠 Mi deseo de 2027 para nosotros, amor mío:\n\n"${wish}"\n\n— Samira 🤍✨`;
      const url = `https://wa.me/?text=${encodeURIComponent(fullWaMessage)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  function resetToLockedRealMode() {
    try {
      localStorage.removeItem(STORAGE_KEYS.unlocked);
      localStorage.removeItem(STORAGE_KEYS.capsules);
      localStorage.removeItem(STORAGE_KEYS.vouchers);
      localStorage.removeItem(STORAGE_KEYS.cheats);
      localStorage.removeItem(STORAGE_KEYS.hugSent);
      localStorage.removeItem(STORAGE_KEYS.febEnvelope);
      localStorage.removeItem(STORAGE_KEYS.wishText);
      localStorage.removeItem(STORAGE_KEYS.wishSent);
    } catch (e) {}

    isUnlocked = false;
    isSimulatingCountdown = false;
    simulatedTargetTime = null;
    previewForceCapsules = false;
    cheatCount = 0;
    openedCapsules = [];
    claimedVouchers = [];
    hugAlreadySent = false;

    if (els.constellationCard) els.constellationCard.classList.remove('is-united');
    if (els.distanceReadout) els.distanceReadout.textContent = `${DATA.distanceKm} km · Conectados`;
    if (els.padlockBtn) els.padlockBtn.classList.remove('is-shattering');
    if (els.vaultStatusLabel) els.vaultStatusLabel.textContent = 'Sellado hasta el 1 de enero · 12:00 a. m.';

    if (els.phaseUnlocked) els.phaseUnlocked.classList.remove('is-active');
    if (els.phaseLocked) els.phaseLocked.classList.remove('is-hidden', 'is-exiting');

    document.querySelectorAll('.letter-p').forEach((p) => p.classList.remove('is-revealed'));
    if (els.letterSignoff) els.letterSignoff.classList.remove('is-revealed');
    if (els.envelopeStage) els.envelopeStage.classList.remove('is-opened', 'is-opening');
    if (els.openFebEnvelopeBtn) els.openFebEnvelopeBtn.setAttribute('aria-expanded', 'false');
    if (els.envelopePromptDesc) {
      els.envelopePromptDesc.textContent = 'Toca el sello dorado para abrir este sobre y descubrir el día que tanto esperamos.';
    }
    if (els.wishTextarea) els.wishTextarea.value = '';
    if (els.wishCharCount) els.wishCharCount.textContent = '0 / 420';
    if (els.wishSentStatus) els.wishSentStatus.classList.remove('is-visible');
    if (els.hugResultMsg) els.hugResultMsg.classList.remove('is-visible');
    if (els.hugHoldBtn) els.hugHoldBtn.classList.remove('is-completed');
    if (els.hugIcon) els.hugIcon.textContent = '🤍';
    if (els.hugBtnCaption) els.hugBtnCaption.textContent = 'Mantén 2s';
    if (els.hugRingProgress) els.hugRingProgress.style.strokeDashoffset = '352';

    updateCheatCounterUI();
    renderCapsules();
    renderMemories();
    renderVouchers();
    startCountdownLoop();

    showToast('🔒 Cofre bloqueado de nuevo en horario real.');
  }

  function setupCreatorPreviewMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '2027') {
      openCreatorPreviewBar();
    }

    if (els.secretPreviewTrigger) {
      els.secretPreviewTrigger.addEventListener('click', () => {
        secretTapCount += 1;
        if (secretTapTimer) clearTimeout(secretTapTimer);
        secretTapTimer = window.setTimeout(() => {
          secretTapCount = 0;
        }, 1600);

        if (secretTapCount >= 5) {
          secretTapCount = 0;
          vibrate([25, 40, 25]);
          openCreatorPreviewBar();
        }
      });
    }

    if (els.closeCreatorBarBtn) {
      els.closeCreatorBarBtn.addEventListener('click', () => {
        els.creatorBar.classList.remove('is-visible');
      });
    }

    if (els.simulateMidnightBtn) {
      els.simulateMidnightBtn.addEventListener('click', () => {
        if (window.samiAudio) window.samiAudio.init();
        if (isUnlocked) resetToLockedRealMode();
        isSimulatingCountdown = true;
        simulatedTargetTime = Date.now() + 3400;
        startCountdownLoop();
        showToast('⏳ Simulando últimos 3 segundos antes de medianoche...');
      });
    }

    if (els.unlockCapsulesPreviewBtn) {
      els.unlockCapsulesPreviewBtn.addEventListener('click', () => {
        if (isUnlocked) resetToLockedRealMode();
        previewForceCapsules = true;
        renderCapsules();
        showToast('✨ Cápsulas de 9, 10 y 11 p. m. habilitadas para probar.');
      });
    }

    if (els.resetLockBtn) {
      els.resetLockBtn.addEventListener('click', resetToLockedRealMode);
    }
  }

  /* ========================================================================
     INICIALIZACIÓN GENERAL
     ======================================================================== */
  function init() {
    renderLetter();
    setupFirstMeetingEnvelope();
    renderTimeline();
    renderCallsShowcase();
    renderPhotoGallery();
    renderSpotifyPlaylist();
    renderCapsules();
    renderArchiveCapsules();
    renderMemories();
    renderVouchers();
    setupWishMailbox();
    updateCheatCounterUI();
    setupAudioControls();
    setupLightbox();
    setupMidnightHugButton();
    setupCreatorPreviewMode();

    if (els.padlockBtn) {
      els.padlockBtn.addEventListener('click', handleLockedVaultTap);
    }

    if (els.replayFireworksBtn) {
      els.replayFireworksBtn.addEventListener('click', () => {
        vibrate([30, 50]);
        if (window.samiAudio) window.samiAudio.init();
        if (window.samiSky) window.samiSky.startFireworksShow(6500);
        showToast('🎆 Iluminando el cielo de 2027 para ti, Sami ✨');
      });
    }

    const storedUnlock = localStorage.getItem(STORAGE_KEYS.unlocked) === 'true';
    const isPastMidnight = Date.now() >= midnightTimestamp;

    if (storedUnlock) {
      triggerMidnightClimax({ immediate: true });
    } else if (isPastMidnight) {
      window.setTimeout(() => triggerMidnightClimax({ immediate: false }), 450);
    } else {
      startCountdownLoop();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
