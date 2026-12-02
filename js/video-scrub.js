const DEFAULT_WIDTH = 576;
const DEFAULT_HEIGHT = 1024;

/**
 * Preload an image sequence as GPU-ready ImageBitmaps and blend adjacent frames smoothly.
 */
export function initVideoScrub(canvas, frameCount = 119, pathForIndex) {
  const state = { frame: 0 };
  if (!canvas) return { state, render() {}, reset() {}, startPreload() {} };

  const ctx = canvas.getContext('2d', { alpha: true });
  canvas.width = DEFAULT_WIDTH;
  canvas.height = DEFAULT_HEIGHT;

  const frames = new Array(frameCount);
  const loaded = new Array(frameCount).fill(false);
  let lastFrameValue = -1;
  let preloadStarted = false;

  function findNearestLoaded(target) {
    if (loaded[target]) return target;
    for (let offset = 1; offset < frameCount; offset++) {
      if (target - offset >= 0 && loaded[target - offset]) return target - offset;
      if (target + offset < frameCount && loaded[target + offset]) return target + offset;
    }
    return -1;
  }

  function drawFrame(value) {
    const clamped = Math.max(0, Math.min(frameCount - 1, value));
    if (Math.abs(clamped - lastFrameValue) < 0.01) return;
    lastFrameValue = clamped;

    const baseIdx = Math.floor(clamped);
    const nextIdx = Math.min(frameCount - 1, baseIdx + 1);
    const frac = clamped - baseIdx;

    const baseBest = findNearestLoaded(baseIdx);
    if (baseBest < 0 || !frames[baseBest]) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.drawImage(frames[baseBest], 0, 0, canvas.width, canvas.height);

    if (frac > 0.04 && nextIdx !== baseIdx && loaded[nextIdx] && frames[nextIdx]) {
      ctx.globalAlpha = frac;
      ctx.drawImage(frames[nextIdx], 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  }

  async function decodeToBitmap(img) {
    if (typeof createImageBitmap === 'function') {
      try {
        return await createImageBitmap(img);
      } catch {
        return img;
      }
    }
    return img;
  }

  function loadIndex(i) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = async () => {
        frames[i] = await decodeToBitmap(img);
        loaded[i] = true;
        if (i === 0 && lastFrameValue < 0) drawFrame(0);
        resolve();
      };
      img.onerror = resolve;
      img.src = pathForIndex(i);
    });
  }

  // Load frame 0 immediately so the curtain is ready; defer remaining frames until tap.
  loadIndex(0);

  async function startPreload() {
    if (preloadStarted) return;
    preloadStarted = true;
    const order = [];
    for (let i = 4; i < frameCount; i += 4) order.push(i);
    for (let i = 1; i < frameCount; i++) {
      if (i % 4 !== 0) order.push(i);
    }
    const batchSize = 8;
    for (let i = 0; i < order.length; i += batchSize) {
      await Promise.all(order.slice(i, i + batchSize).map(loadIndex));
    }
  }

  return {
    state,
    startPreload,
    render: () => drawFrame(state.frame),
    reset() {
      state.frame = 0;
      lastFrameValue = -1;
      drawFrame(0);
    },
  };
}
