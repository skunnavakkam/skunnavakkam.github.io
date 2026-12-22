// Browsers may evict a background tab's GL resources. Three rebuilds its
// context on restoration. Leave simulation time, dialogue and input paused
// in the meantime so that a live run can continue where it stopped.
export function watchGraphics(renderer, preserve) {
  const canvas = renderer.domElement;
  let panel, timer;
  function blockKeys(event) {
    if (event.key !== 'Tab') event.stopImmediatePropagation();
    if (event.key === 'Escape') event.preventDefault();
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (panel) return;
    // The ordinary blur path also releases pointer lock and pauses timed play.
    window.dispatchEvent(new Event('blur'));
    preserve();
    panel = document.createElement('dialog');
    panel.id = 'restoreGraphics';
    panel.setAttribute('aria-labelledby', 'restoreText');
    const line = document.createElement('p');
    line.id = 'restoreText';
    line.textContent = 'Restoring the picture…';
    panel.append(line);
    panel.oncancel = (e) => e.preventDefault();
    document.body.append(panel);
    panel.showModal();
    window.addEventListener('keydown', blockKeys, true);
    timer = setTimeout(() => {
      line.textContent = 'The browser paused the graphics. You can wait here or reload your last save.';
      const retry = document.createElement('button');
      retry.textContent = 'Reload from save';
      retry.onclick = () => location.reload();
      panel.append(retry);
    }, 6500);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!panel) return;
    clearTimeout(timer);
    window.removeEventListener('keydown', blockKeys, true);
    panel.close();
    panel.remove();
    panel = null;
    renderer.shadowMap.needsUpdate = true;
  });
  return () => !!panel;
}
