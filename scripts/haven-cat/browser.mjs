import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright-core');

export const url = process.env.GAME_URL || 'http://127.0.0.1:8791/haven-cat/';
if (!['127.0.0.1', '[::1]', 'localhost'].includes(new URL(url).hostname)) {
  throw Error('The game only exposes the simulation on a local server.');
}

export function launch() {
  const executablePath =
    process.env.CHROME_BIN ||
    ['/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
  const args = ['--enable-webgl', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'];
  if (process.env.HAVEN_VULKAN === '1')
    args.push(
      '--ignore-gpu-blocklist',
      '--enable-gpu',
      '--use-gl=angle',
      '--use-angle=vulkan',
      '--enable-features=Vulkan',
      '--disable-vulkan-surface',
    );
  return chromium.launch({ executablePath, args, headless: true });
}

// The local harness advances the simulation in fixed steps between inputs.
export async function manualTime(page) {
  // These simulations start from the currently selected file on each visit.
  // Exercise the normal title action, keeping production code free of test flags.
  await page.addInitScript(() => {
    if (new URLSearchParams(location.search).has('dev')) return;
    addEventListener('DOMContentLoaded', () => {
      const menu = document.getElementById('titleScreen');
      if (!menu) return;
      const start = () => {
        const item = menu.querySelector('#titleList .chosen');
        if (menu.hidden || !item) return;
        ready.disconnect();
        item.click();
      };
      const ready = new MutationObserver(start);
      ready.observe(menu, { attributes:true, attributeFilter:['hidden'] });
      start();
    });
  });
  await page.route(/\/game\.js(?:\?.*)?$/, async (route) => {
    const res = await route.fetch();
    await route.fulfill({
      response: res,
      body: (await res.text()).replaceAll('requestAnimationFrame(frame);', ''),
    });
  });
}
