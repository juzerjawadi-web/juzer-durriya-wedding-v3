import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { createDeferredScene } from './deferred-scene.js';
import { initVideoScrub } from './video-scrub.js';
import { initCountdown, initScratchCard } from './scratch-details.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const LenisCtor = globalThis.Lenis;
const $ = (id) => document.getElementById(id);
const FRAME_COUNT = 101;

/** Manage the HTML5 opening video gate, tap-to-open playback, and Lenis activation. */
function initVideoOpeningGate(lenis, sceneApi, videoScrub, cue, cueNext) {
  const opening = $('opening');
  const openVideo = $('open-video');
  const openBtn = $('open');
  const namesSection = $('names');
  let started = false;
  let completed = false;
  let blobFallbackPromise = null;
  let blobTried = false;

  gsap.set([cue, cueNext], { autoAlpha: 0, pointerEvents: 'none' });

  const cueFloat = gsap.to(cue, {
    y: -6,
    duration: 1.4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    paused: true,
  });

  openVideo.pause();
  openVideo.loop = false;
  openVideo.controls = false;
  openVideo.addEventListener('loadedmetadata', () => {
    if (!started && openVideo.currentTime > 0.05) openVideo.currentTime = 0;
  });

  function loadVideoBlobFallback() {
    if (!blobFallbackPromise) {
      blobTried = true;
      blobFallbackPromise = fetch('assets/open.mp4')
        .then((res) => res.arrayBuffer())
        .then((buf) => {
          const url = URL.createObjectURL(new Blob([buf], { type: 'video/mp4' }));
          openVideo.src = url;
          openVideo.load();
        });
    }
    return blobFallbackPromise;
  }

  openVideo.addEventListener('error', () => {
    if (blobTried) {
      if (started) completeOpening();
      return;
    }
    loadVideoBlobFallback().catch(() => {
      if (started) completeOpening();
    });
  });

  function completeOpening() {
    if (completed) return;
    completed = true;
    document.body.classList.remove('locked');
    lenis.start();
    sceneApi.setActive(true);
    ScrollTrigger.refresh();

    gsap.to(opening, {
      autoAlpha: 0,
      duration: 0.7,
      ease: 'power2.out',
      onComplete: () => {
        opening.style.display = 'none';
      },
    });

    gsap.fromTo(
      cue,
      { autoAlpha: 0, y: 14, pointerEvents: 'none' },
      {
        autoAlpha: 1,
        y: 0,
        pointerEvents: 'auto',
        duration: 0.65,
        ease: 'back.out(1.4)',
        delay: 0.15,
        onComplete: () => cueFloat.restart(),
      }
    );
  }

  openVideo.addEventListener('ended', completeOpening);

  async function playUnmutedOrMuted() {
    openVideo.muted = false;
    try {
      await openVideo.play();
    } catch {
      openVideo.muted = true;
      await openVideo.play();
    }
  }

  async function startVideoPlayback() {
    if (openVideo.error || openVideo.networkState === 3) {
      await loadVideoBlobFallback();
    }
    if (openVideo.currentTime > 0.05) openVideo.currentTime = 0;
    try {
      await playUnmutedOrMuted();
    } catch {
      try {
        await loadVideoBlobFallback();
        await playUnmutedOrMuted();
      } catch {
        completeOpening();
      }
    }
  }

  openBtn.addEventListener('click', () => {
    if (started) return;
    started = true;
    openBtn.disabled = true;
    openBtn.style.pointerEvents = 'none';
    videoScrub.startPreload();
    sceneApi.preload();
    startVideoPlayback();
  });

  cue.addEventListener('click', () => {
    const targetY = namesSection.offsetTop + namesSection.offsetHeight - window.innerHeight;
    lenis.scrollTo(targetY, {
      duration: 3.4,
      easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    });
  });

  cueNext.addEventListener('click', () => {
    lenis.scrollTo('#journey', { duration: 1.1 });
  });

  return {
    reset() {
      started = false;
      completed = false;
      cueFloat.pause(0);
      sceneApi.setActive(false);
      openVideo.pause();
      openVideo.currentTime = 0;
      openBtn.disabled = false;
      openBtn.style.pointerEvents = '';
      opening.style.display = '';
      document.body.classList.add('locked');
      gsap.set([opening, cue, cueNext], { clearProps: 'all' });
      gsap.set(opening, { autoAlpha: 1 });
      gsap.set([cue, cueNext], { autoAlpha: 0, pointerEvents: 'none' });
    },
  };
}

/** Scrub the curtain video sequence with ScrollTrigger and reveal the fullscreen portrait. */
function initScrollChoreography(sceneApi, videoScrub, cueWrap, cueNext) {
  const poster = $('poster');
  const videoCanvas = $('video-canvas');
  const curtainBlessing = $('curtain-blessing');
  let posterCelebrated = false;

  gsap.to(sceneApi.scrollState, {
    progress: 1,
    ease: 'none',
    scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true },
  });

  const revealTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#names',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.16,
      onUpdate: (self) => {
        if (self.progress > 0.72 && !posterCelebrated) {
          posterCelebrated = true;
          sceneApi.triggerCelebration(window.innerWidth / 2, window.innerHeight * 0.44);
        } else if (self.progress < 0.55) {
          posterCelebrated = false;
        }
      },
    },
  });

  revealTl
    .to(cueWrap, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 0)
    .to(curtainBlessing, { autoAlpha: 0, y: -12, duration: 0.18, ease: 'power2.out' }, 0)
    .to(
      videoScrub.state,
      { frame: FRAME_COUNT - 1, duration: 0.72, ease: 'none', onUpdate: videoScrub.render },
      0
    )
    .to(sceneApi.scrollState, { swirl: 1, glow: 1.35, duration: 0.72, ease: 'sine.inOut' }, 0)
    .fromTo(
      poster,
      { autoAlpha: 0, scale: 1.04 },
      { autoAlpha: 1, scale: 1, duration: 0.32, ease: 'power2.out' },
      0.16
    )
    .to(videoCanvas, { autoAlpha: 0, duration: 0.18, ease: 'power2.out' }, 0.6)
    .fromTo(
      cueNext,
      { autoAlpha: 0, y: 14, pointerEvents: 'none' },
      { autoAlpha: 1, y: 0, pointerEvents: 'auto', duration: 0.12, ease: 'power2.out' },
      0.84
    )
    .to({}, { duration: 0.14 }, 0.86);

  gsap.from('.invite-img', {
    scale: 1.04,
    autoAlpha: 0,
    duration: 0.95,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#journey', start: 'top 76%', once: true },
  });

  const inviteVideo = document.getElementById('invite-video');
  if (inviteVideo && 'IntersectionObserver' in window) {
    const inviteObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!inviteVideo.ended) {
              inviteVideo.play().catch(() => {});
            }
          } else if (!inviteVideo.paused) {
            inviteVideo.pause();
          }
        }
      },
      { threshold: 0.2 }
    );
    inviteObserver.observe(inviteVideo);
  }

  gsap.from('#heart', {
    scale: 0.93,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.scratch', start: 'top 68%', once: true },
  });

  gsap.from('#details > *', {
    y: 22,
    autoAlpha: 0,
    duration: 0.85,
    stagger: 0.06,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#details', start: 'top 80%', once: true },
  });

  return {
    reset() {
      posterCelebrated = false;
      revealTl.progress(0);
      gsap.set([poster, cueWrap, videoCanvas, curtainBlessing], { clearProps: 'all' });
      gsap.set(poster, { autoAlpha: 0 });
    },
  };
}

const lenis = LenisCtor
  ? new LenisCtor({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9 })
  : {
      start() {},
      stop() {},
      raf() {},
      on() {},
      scrollTo(target, opts) {
        const top = typeof target === 'number' ? target : document.querySelector(target)?.offsetTop || 0;
        window.scrollTo({ top, behavior: 'smooth' });
        opts?.onComplete?.();
      },
    };
lenis.stop();
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

const cue = $('cue');
const cueWrap = $('cue-wrap');
const cueNext = $('cue-next');
const sceneApi = createDeferredScene($('webgl-layer'));
const videoScrub = initVideoScrub(
  $('video-canvas'),
  FRAME_COUNT,
  (i) => `assets/frames/frame_${String(i + 1).padStart(3, '0')}.webp`
);
const gate = initVideoOpeningGate(lenis, sceneApi, videoScrub, cue, cueNext);
const choreography = initScrollChoreography(sceneApi, videoScrub, cueWrap, cueNext);
const scratch = initScratchCard($('scratch'), sceneApi);
initCountdown($('count'));

const bgm = $('bgm');
if (bgm) {
  bgm.loop = true;
  const startBgm = () => {
    if (!bgm.paused) return;
    bgm.play().then(() => {
      window.removeEventListener('pointerdown', startBgm);
      window.removeEventListener('click', startBgm);
      window.removeEventListener('keydown', startBgm);
    }).catch(() => {});
  };
  startBgm();
  window.addEventListener('pointerdown', startBgm, { passive: true });
  window.addEventListener('click', startBgm, { passive: true });
  window.addEventListener('keydown', startBgm, { passive: true });
}

$('replay').addEventListener('click', () => {
  lenis.scrollTo(0, {
    duration: 1.1,
    onComplete: () => {
      lenis.stop();
      window.__lenis = lenis;
      gate.reset();
      choreography.reset();
      videoScrub.reset();
      scratch.redraw();
      ScrollTrigger.refresh();
    },
  });
});
