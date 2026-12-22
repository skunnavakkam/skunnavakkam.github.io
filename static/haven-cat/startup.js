export function startupError(error) {
  console.error(error);
  document.getElementById('loading')?.classList.add('failed');
  document.getElementById('titleScreen')?.setAttribute('hidden', '');
  const el = document.getElementById('err');
  const message = error?.message || String(error);
  const graphics = /creating webgl|webgl .*context|context .*webgl/i.test(message);
  const text = graphics
    ? 'This browser couldn’t start WebGL 2. Try again, or open the game in a browser with hardware acceleration enabled.'
    : /^(model |texture )/.test(message)
      ? 'Some of the scenery couldn’t load.'
      : 'Lighthaven couldn’t open. ' + message.slice(0, 180);
  const retry = document.createElement('button');
  retry.textContent = 'Try again';
  retry.onclick = () => location.reload();
  el.replaceChildren(text, retry);
  el.hidden = false;
  retry.focus({ preventScroll: true });
}
