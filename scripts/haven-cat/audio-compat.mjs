// Rebuild compatible local tracks after editing the original recordings.
// The desktop game streams only one format. Use the same time base for rhythm play.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { statSync, existsSync } from 'node:fs';
import { VOICES, AMBIENCE } from '../../static/haven-cat/assets.js';
const folder = fileURLToPath(new URL('../../static/haven-cat/assets/audio/', import.meta.url));
const run = (tool, ...args) =>
  execFileSync(tool, args, { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const probe = (path) =>
  JSON.parse(
    run(
      'ffprobe',
      '-v',
      'error',
      '-select_streams',
      'a:0',
      '-show_entries',
      'stream=channels,duration,codec_name',
      '-of',
      'json',
      path,
    ),
  ).streams[0];
for (const name of [...VOICES, ...AMBIENCE]) {
  const input = name + '.ogg',
    output = name + '.mp3';
  if (
    !process.argv.includes('--force') &&
    existsSync(folder + output) &&
    statSync(folder + input).mtimeMs <= statSync(folder + output).mtimeMs
  )
    continue;
  const src = probe(input);
  run(
    'ffmpeg',
    '-loglevel',
    'error',
    '-nostdin',
    '-y',
    '-i',
    input,
    '-map',
    '0:a:0',
    '-map_metadata',
    '-1',
    '-c:a',
    'libmp3lame',
    '-q:a',
    src.channels === 1 ? '4' : '3',
    '-write_xing',
    '1',
    output,
  );
  const mp3 = probe(output);
  if (mp3.codec_name !== 'mp3' || Math.abs(+src.duration - +mp3.duration) > 0.19 || mp3.channels !== src.channels)
    throw Error(name + ' changed duration or channels');
  console.log(output, Math.round(statSync(folder + output).size / 1024) + ' KiB');
}
