// Stream only the selected track. On older browsers keep short, frequently
// used sounds on MP3 and decode the original music in a temporary worker.
import { asset, MUSIC } from './assets.js';
let vorbis;
async function get(name, ext, signal) {
  try {
    const response = await fetch(asset('audio/' + name + ext), { priority: signal ? 'auto' : 'low', signal });
    if (response.ok) return { bytes: await response.arrayBuffer(), ext };
  } catch {}
  return null;
}
export function recording(name, signal) {
  if (vorbis === undefined) vorbis = !!document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"');
  if (MUSIC.includes(name)) return get(name, '.ogg', signal);
  const ext = name === 'foley' || !vorbis ? '.mp3' : '.ogg';
  return get(name, ext, signal).then((clip) =>
    clip || ext !== '.ogg' || signal?.aborted ? clip : get(name, '.mp3', signal),
  );
}

async function decodeMusic(ctx, bytes, signal) {
  if (signal?.aborted) return null;
  const worker = new Worker(asset('audio/vorbis.js'));
  let cancel;
  try {
    const result = await new Promise((resolve) => {
      cancel = () => resolve(null);
      signal?.addEventListener('abort', cancel, { once: true });
      worker.onmessage = (e) => resolve(e.data);
      worker.onerror = worker.onmessageerror = cancel;
      worker.postMessage(bytes, [bytes]);
    });
    if (!result || signal?.aborted) return null;
    const { channels, sampleRate } = result;
    const output = ctx.createBuffer(channels.length, channels[0].length, sampleRate);
    channels.forEach((data, i) => output.copyToChannel(data, i));
    return output;
  } finally {
    signal?.removeEventListener('abort', cancel);
    worker.terminate();
  }
}

export async function readRecording(ctx, name, signal, source) {
  const clip = await (source ?? recording(name, signal));
  if (!ctx || signal?.aborted || !clip) return null;
  if (MUSIC.includes(name)) {
    if (vorbis) {
      // decodeAudioData detaches the buffer even when the decoder rejects it.
      try { return await ctx.decodeAudioData(clip.bytes.slice(0)); } catch {}
    }
    return decodeMusic(ctx, clip.bytes, signal).catch(() => null);
  }
  try {
    return await ctx.decodeAudioData(clip.bytes);
  } catch {
    if (signal?.aborted || clip.ext !== '.ogg') return null;
    const alt = await get(name, '.mp3', signal);
    if (!alt || signal?.aborted) return null;
    return ctx.decodeAudioData(alt.bytes).catch(() => null);
  }
}
