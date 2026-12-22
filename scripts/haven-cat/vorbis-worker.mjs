// Loaded only on browsers without native Vorbis support. Keep lengthy
// performances and WebAssembly compilation off the rendering thread.
import { StbVorbis } from 'stb-vorbis';
self.onmessage = async ({ data }) => {
  try {
    await StbVorbis.ready;
    const audio = StbVorbis.decode(data);
    self.postMessage(audio, audio.channels.map((channel) => channel.buffer));
  } catch {
    self.postMessage(null);
  }
};
