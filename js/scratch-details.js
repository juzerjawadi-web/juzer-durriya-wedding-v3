import gsap from 'gsap';

/** Set up the gold-foil scratch card with Three.js sparkle bursts. */
export function initScratchCard(canvas, sceneApi) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  canvas.width = 500;
  canvas.height = 420;

  let drawing = false;
  let celebrated = false;
  let videoTriggered = false;
  let strokes = 0;
  let lastSparkAt = 0;

  const videoModal = document.getElementById('scratch-video-modal');
  const scratchVideo = document.getElementById('scratch-video');
  const videoClose = document.getElementById('scratch-video-close');
  let resumeBgmAfterVideo = false;

  function closeScratchVideo() {
    if (!videoModal || videoModal.classList.contains('hidden')) return;
    if (scratchVideo) scratchVideo.pause();
    videoModal.classList.add('hidden');
    window.__lenis?.start();
    const bgm = document.getElementById('bgm');
    if (resumeBgmAfterVideo && bgm) {
      bgm.play().catch(() => {});
    }
    resumeBgmAfterVideo = false;
  }

  function openScratchVideo() {
    if (!videoModal || !scratchVideo) return;
    const bgm = document.getElementById('bgm');
    resumeBgmAfterVideo = Boolean(bgm && !bgm.paused);
    if (bgm && !bgm.paused) bgm.pause();
    window.__lenis?.stop();
    videoModal.classList.remove('hidden');
    scratchVideo.currentTime = 0;
    scratchVideo.muted = false;
    scratchVideo.play().catch(() => {
      scratchVideo.muted = true;
      scratchVideo.play().catch(() => {});
    });
  }

  videoClose?.addEventListener('click', closeScratchVideo);
  scratchVideo?.addEventListener('ended', closeScratchVideo);
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeScratchVideo();
  });

  function drawFoil() {
    celebrated = false;
    videoTriggered = false;
    strokes = 0;
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, 500, 420);
    grad.addColorStop(0, '#8c8a52');
    grad.addColorStop(0.5, '#e4d6a0');
    grad.addColorStop(1, '#777746');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 500, 420);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = 'rgba(255,255,220,.3)';
      ctx.fillRect(Math.random() * 500, Math.random() * 420, 2, 2);
    }
  }

  function checkRevealProgress() {
    if (celebrated) return;
    const data = ctx.getImageData(0, 0, 500, 420).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 64) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    if (cleared / sampled > 0.38) {
      celebrated = true;
      const r = canvas.getBoundingClientRect();
      sceneApi.triggerCelebration(r.left + r.width / 2, r.top + r.height / 2);
      gsap.fromTo(
        '.heart-inner',
        { scale: 0.96 },
        { scale: 1.05, duration: 0.38, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
    }
  }

  function rub(e) {
    const r = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(
      ((e.clientX - r.left) * 500) / r.width,
      ((e.clientY - r.top) * 420) / r.height,
      38,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const now = performance.now();
    if (now - lastSparkAt > 48) {
      lastSparkAt = now;
      sceneApi.emitBurst(e.clientX, e.clientY, 5, 1.1);
    }
    if (++strokes % 12 === 0) checkRevealProgress();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!videoTriggered) {
      videoTriggered = true;
      openScratchVideo();
    }
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    rub(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drawing) rub(e);
  });
  const stop = () => {
    drawing = false;
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  drawFoil();
  return { redraw: drawFoil };
}

/** Update the engagement countdown timer every second. */
export function initCountdown(countEl) {
  const target = new Date('2026-12-24T13:52:00+05:30').getTime();
  const tick = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    countEl.innerHTML = [
      [Math.floor(s / 86400), 'Days'],
      [Math.floor(s / 3600) % 24, 'Hours'],
      [Math.floor(s / 60) % 60, 'Minutes'],
      [s % 60, 'Seconds'],
    ]
      .map(([n, l]) => `<div><span>${n}</span>${l}</div>`)
      .join('');
  };
  tick();
  return setInterval(tick, 1000);
}
