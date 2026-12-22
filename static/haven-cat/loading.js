// The bar follows completed work. Network events can arrive in any order
// and a cached game needn't spend a minimum amount of time on this screen.
const $ = (id) => document.getElementById(id);
const loading = $('loading');
let previous = -1;
function display(percent, caption, detail) {
  if (percent < previous) return;
  previous = percent;
  $('loadTrack').setAttribute('aria-valuenow', String(percent));
  $('loadFill').style.transform = 'scaleX(' + percent / 100 + ')';
  $('loadWalker').style.transform = 'translate3d(' + percent + '%, 0, 0)';
  $('loadTrack').setAttribute('aria-valuetext', [caption, percent + '%', detail].filter(Boolean).join(', '));
  $('loadCount').textContent = detail;
  if ($('loadStage').textContent !== caption) $('loadStage').textContent = caption;
  $('loadNumber').textContent = percent + '%';
}

// Completed models and images occupy the first stage. The remaining portion
// covers building the world and compiling both views on the GPU.
export function assetsReady(images, textureCount, models, modelCount) {
  const fraction = (images + models) / (textureCount + modelCount);
  const detail = images + ' / ' + textureCount + ' textures  ·  ' + models + ' / ' + modelCount + ' models';
  display(Math.floor(fraction * 82), 'Loading Lighthaven', detail);
}

// Yield a real paint between heavy synchronous passes. The loading art
// animates in CSS, independent of the game render loop.
export async function buildStep(start, label) {
  display(start, label, '');
  if (!document.hidden) await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

export function finishLoading() {
  display(100, 'Ready', '');
  loading.classList.add('arrived');
  loading.setAttribute('aria-hidden', 'true');
  const done = () => {
    loading.hidden = true;
  };
  loading.addEventListener('transitionend', (event) => {
    if (event.target === loading) done();
  });
  setTimeout(done, 720);
}
