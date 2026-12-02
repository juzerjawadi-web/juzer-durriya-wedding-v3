/** Dynamically load Three.js only after the user taps to open, keeping initial LCP fast. */
export function createDeferredScene(canvas) {
  let real = null;
  let pendingLoad = null;
  const sharedScrollState = { progress: 0, swirl: 0, glow: 1 };

  function load() {
    if (!pendingLoad) {
      pendingLoad = import('./scene.js').then(({ initWeddingScene }) => {
        real = initWeddingScene(canvas);
        Object.assign(real.scrollState, sharedScrollState);
        return real;
      });
    }
    return pendingLoad;
  }

  return {
    scrollState: new Proxy(sharedScrollState, {
      set(target, prop, value) {
        target[prop] = value;
        if (real) real.scrollState[prop] = value;
        return true;
      },
    }),
    preload: load,
    setActive(next) {
      if (real) real.setActive(next);
      else if (next) load().then((api) => api.setActive(true));
    },
    emitBurst(x, y, count, speed) {
      if (real) real.emitBurst(x, y, count, speed);
    },
    triggerCelebration(x, y) {
      if (real) real.triggerCelebration(x, y);
    },
  };
}
