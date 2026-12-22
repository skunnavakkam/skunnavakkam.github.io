import { story, checkpoint, listSaves, switchStory, renameSave, exportSave, importSave, newGame } from './story.js';
import { freshWallet } from './mana.js';

const page = document.getElementById('filesPage');
const chapters = ['I', 'II', 'III', 'IV', 'V'];
let activated, resume, editing, titleMenu;

const glyphs = {
  next: 'M4 12h15m-6-6 6 6-6 6',
  add: 'M5 12h14M12 5v14',
  rename: 'm5 15 11-11a2.8 2.8 0 0 1 4 4L9 19l-6 2 2-6Zm9-9 4 4',
  export: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  import: 'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
  restart: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  close: 'm6 6 12 12m0-12L6 18',
  more: 'M5 12h.01m6.99 0h.01m6.99 0h.01',
};
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="${name === 'more' ? 3.8 : 1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;

// Each file keeps its own pose. The light behind it follows the saved chapter.
const cats = [
  'M109 91q-6-12 4-23l3-7-5-9 1-13 7 6 7-1 6-7 1 13-3 7-4 3 2 12-1 15q5 0 5 4h-10l-1-14-1 14Z',
  'M85 87q8-13 4-23l-1-5q5-9 16-7l18 4 7-1 1-11 4 5 6-1 5-5 1 8 5 6q-1 5-10 5l-8 9 2 13 4 5h-8l-7-16-5 14 3 3h-8l3-22-10-1-7 7-1 13 4 3h-8l-1-15-5 13 2 2h-8Z',
  'M89 89q6-11 7-22l-3-8q10-12 17 0l12 16 8-2 1-8 5 6 7-1 4-5 1 10 4 4q-1 5-8 5l-7-1 6 4 12 1 1 3h-17l-15-5q-9 0-18-15l-1 16 4 4h-9l1-17-7 13 2 4h-9Z',
  'M91 89q-7-9 1-18 8-10 22-9l13 3 4-8 5 6 7 2 8-4-1 10q4 10-3 15l7 2-2 3H95Z',
];
const tails = [
  'M117 86q-9 7-22 1t-15 1',
  'M95 57C68 54 81 30 69 38',
  'M99 58Q84 48 91 36t-5-13',
  'M97 76q-19 15 18 11l18-1',
];
const skies = [
  ['#77bfc6', '#ffdd97'],
  ['#c58385', '#ffc57c'],
  ['#545780', '#f8a880'],
  ['#243654', '#678793'],
  ['#515885', '#eca49c'],
  ['#82c9cc', '#fff4bb'],
];
function scene({ slot, chapter }) {
  const empty = chapter === null;
  const [top, bottom] = skies[chapter] ?? ['#17383c', '#315b5a'];
  const night = chapter === 2 || chapter === 3;
  const ink = empty ? '#132f33' : '#10272d';
  const edge = empty ? '#6ba29b' : '#ffe2a0';
  const sky = 'fileSky' + slot;
  return `<svg class="sf-art" aria-hidden="true" viewBox="0 0 232 108" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${sky}" x2="0" y2="1">
      <stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
    </linearGradient></defs>
    <rect width="232" height="108" fill="url(#${sky})"/>
    ${
      empty
        ? ''
        : `<circle cx="135" cy="43" r="31" fill="#fff4cb" opacity=".12"/>
      <circle cx="135" cy="43" r="22" fill="#fff4cb" opacity=".92"/>
      ${night ? '<circle cx="142" cy="36" r="19" fill="' + top + '"/>' : ''}`
    }
    <path d="M0 46q40-9 77 12t61-1q30-17 94-16v67H0Z" fill="${ink}" opacity=".28"/>
    <path d="M0 59q18-4 48 5t40 4q22-7 50 0t94-12v52H0Z" fill="${ink}" opacity=".46"/>
    <g fill="${ink}" opacity="${empty ? '.4' : '.85'}">
      <path d="M0 40 42 24v-5l4 5 42 16q-23 5-45 4-25 0-43-4ZM4 42h8v45H4zm18 2h5v42h-5zm38 0h5v42h-5zm15-2h6v50h-6z"/>
      <path d="M158 82V46l26-16 22 7 26-14v61Zm-10-34 35-23 24 9 25-16v7l-25 14-23-8-30 19Z"/>
      <path fill="${edge}" d="M165 52h6v10h-6zm9 0h6v10h-6zm15-9h5v11h-5zm8 0h5v11h-5zm17 2h6v12h-6zm9 0h6v12h-6z"/>
    </g>
    <path d="M-2 2Q115 30 234 5M24-2Q120 26 234 29" fill="none" stroke="${ink}" opacity=".7"/>
    <path d="M4 4q110 25 224 3" stroke="${edge}" stroke-width="3.8" stroke-dasharray=".1 19" stroke-linecap="round" fill="none"/>
    <path fill="${ink}" d="M0 52q8-15 15 9 12-7 13 11 15-4 27 11 57 14 129 0 4-15 15-8 5-19 17-11 7-27 16-20v64H0Z"/>
    <path d="M70 91h93" stroke="${edge}" stroke-width="1" opacity=".67"/>
    <path d="${tails[slot]}" fill="none" stroke="${edge}" stroke-linecap="round" stroke-width="6.9"/>
    <path d="${tails[slot]}" fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="5.7"/>
    <path d="${cats[slot]}" fill="${ink}" stroke="${edge}" stroke-width=".65" stroke-linejoin="round"/>
    ${!empty && slot === 0 ? '<path d="M115 60q7 4 12 1" fill="none" stroke="#76ddc3" stroke-width="2.5"/>' : ''}
  </svg>`;
}

function savedWhen(time) {
  if (!time) return '';
  const date = new Date(time),
    today = new Date();
  const day =
    date.toDateString() === today.toDateString()
      ? 'Today'
      : date.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
        });
  return day + ', ' + date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function action(label, glyph, run, description = label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sf-action sf-' + glyph;
  button.innerHTML = (glyphs[glyph] ? icon(glyph) : '') + label;
  button.setAttribute('aria-label', description);
  button.title = description;
  button.onclick = run;
  return button;
}

function exportFile(slot) {
  const link = document.createElement('a');
  const file = new Blob([exportSave(slot)], { type: 'application/json' });
  link.href = URL.createObjectURL(file);
  link.download = 'Haven-Cat-' + (slot + 1) + '-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function importFile(slot) {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    try {
      if (file.size > 524288) throw Error('Choose a Haven Cat file under 512 KB.');
      importSave(slot, await file.text());
      render(slot, '', 'File ' + (slot + 1) + ' imported.');
    } catch (error) {
      render(slot, '', error.message);
    }
  };
  picker.click();
}

function tools(row, file, mode) {
  const { slot, active, name } = file;
  const number = slot + 1;
  const controls = document.createElement('div');
  controls.className = 'sf-tools';
  const cancel = () => render(slot);
  if (mode === 'rename') {
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 24;
    input.placeholder = 'File ' + number;
    input.value = name;
    input.setAttribute('aria-label', 'Name for file ' + number);
    input.autocomplete = 'off';
    const save = () => {
      if (renameSave(slot, input.value)) render(slot);
      else render(slot, '', 'Could not rename this file.');
    };
    input.onkeydown = (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        save();
      }
    };
    controls.append(input, action('Save', 'accept', save), action('Cancel', 'cancel', cancel));
  } else if (mode === 'restart') {
    const prompt = document.createElement('span');
    prompt.textContent = 'Restart file ' + number + '? This erases its progress.';
    controls.append(
      prompt,
      action('Cancel', 'cancel', cancel),
      action('Restart', 'erase', () => {
        if (titleMenu) return titleMenu.begin(slot, false, true);
        if (slot !== story.slot) return render(story.slot);
        newGame();
        activated(slot, true);
      }),
    );
  } else {
    controls.append(
      action('Rename', 'rename', () => render(slot, 'rename')),
      action('Export', 'export', () => {
        try {
          exportFile(slot);
        } catch {
          render(slot, '', 'Could not export this file.');
        }
      }),
    );
    if (active || titleMenu) controls.append(action('Restart', 'restart', () => render(slot, 'restart')));
    controls.append(action('', 'close', cancel, 'Close file options'));
  }
  row.append(controls);
}

function fileRow(file, mode) {
  const { slot, title, name, active, chapter, empty, savedAt, unavailable } = file;
  const label = 'File ' + (slot + 1);
  const row = document.createElement('div');
  row.dataset.slot = slot;
  row.className = 'sf-row' + (active ? ' playing' : '') + (empty ? ' empty' : '');
  const primary = document.createElement(mode || unavailable ? 'div' : 'button');
  primary.className = 'sf-main';
  const chapterLabel =
    chapter === null ? '' : chapters[chapter] ? 'Chapter ' + chapters[chapter] : file.book || 'Dawn';
  const marker = titleMenu ? (slot === titleMenu.last ? label + ' · Last played' : label) : active ? label + ' · Playing' : label;
  const eyebrow = chapterLabel ? marker + ' · ' + chapterLabel : marker;
  const heading = unavailable ? 'Unreadable file' : empty ? 'New story' : name || title;
  const date = savedWhen(savedAt);
  const mana = empty || unavailable ? '' : (file.mana ?? freshWallet().cash) + ' mana';
  const minutes = Math.floor(file.seconds / 60);
  const played = minutes ? (minutes >= 60 ? Math.floor(minutes / 60) + 'h ' : '') + (minutes % 60) + 'm' : '';
  const detail = [name ? title : '', date, played, mana].filter(Boolean).join(' · ');
  primary.innerHTML =
    scene(file) +
    `<span class="sf-copy"><span class="sf-label">${eyebrow.replace('Chapter', '<span class="sf-long">Chapter</span><span class="sf-short">Ch.</span>')}</span>
    <bdi class="sf-name"></bdi><span class="sf-meta"></span></span>`;
  primary.querySelector('.sf-name').textContent = heading;
  const meta = primary.querySelector('.sf-meta');
  if (name) {
    const subtitle = document.createElement('span');
    subtitle.textContent = title;
    meta.append(subtitle);
  }
  if (date) {
    const time = document.createElement('time');
    time.dateTime = new Date(savedAt).toISOString();
    time.textContent = date;
    meta.append(time);
  }
  if (played) {
    const duration = document.createElement('span');
    duration.className = 'sf-clock';
    duration.textContent = played;
    duration.title = 'Time played in this file';
    meta.append(duration);
  }
  if (mana) {
    const balance = document.createElement('span');
    balance.className = 'sf-mana';
    balance.innerHTML = '<svg aria-hidden="true"><use href="#manaIcon"/></svg>';
    balance.append(mana);
    meta.append(balance);
  }
  row.append(primary);
  if (mode) {
    row.dataset.mode = mode;
    tools(row, file, mode);
  } else if (!unavailable) {
    const verb = active && !titleMenu ? 'Resume' : empty ? 'Start' : 'Continue';
    primary.type = 'button';
    primary.setAttribute('aria-label', [verb, eyebrow, heading, detail].filter(Boolean).join(', '));
    if (active) primary.setAttribute('aria-current', 'true');
    primary.insertAdjacentHTML(
      'beforeend',
      `<span class="sf-go">${empty ? '' : '<span>' + verb + '</span>'}${icon(empty ? 'add' : 'next')}</span>`,
    );
    primary.onclick = () => {
      if (titleMenu) return titleMenu.begin(slot, empty);
      if (active) return resume();
      if (switchStory(slot)) activated(slot, empty);
      else render(story.slot, '', 'Could not open this file.');
    };
    row.append(
      empty
        ? action('Import', 'import', () => importFile(slot), 'Import into file ' + (slot + 1))
        : action('', 'more', () => render(slot, 'options'), 'Manage file ' + (slot + 1)),
    );
  }
  return row;
}

function render(slot, mode = '', message = '') {
  editing = mode ? slot : null;
  const rows = listSaves().map((file) => fileRow(file, file.slot === slot ? mode : ''));
  const status = document.createElement('div');
  status.className = 'sf-status';
  status.setAttribute('role', 'status');
  status.textContent = [message, story.writing ? '' : 'Progress is temporary. Export your file before leaving.']
    .filter(Boolean)
    .join(' ');
  page.replaceChildren(...rows, status);
  const focus = rows[slot].querySelector('input, button');
  if (focus && page.getClientRects().length) {
    focus.focus({ preventScroll: true });
    focus.select?.();
    rows[slot].scrollIntoView({ block: 'nearest' });
  }
}

export function showFiles(atTitle = null) {
  titleMenu = atTitle;
  if (titleMenu) return render(titleMenu.last ?? titleMenu.free ?? 0, '', titleMenu.message);
  // Capture the current visit before displaying its date and storage status.
  checkpoint();
  render(story.slot);
}
export function setupSavePicker(onActivated, closeJournal) {
  activated = onActivated;
  resume = closeJournal;
  page.onkeydown = (event) => {
    if (event.key === 'Escape' && editing !== null) {
      event.preventDefault();
      event.stopPropagation();
      render(editing);
    } else if (event.target.matches('input')) {
      event.stopPropagation();
    } else if (
      editing === null &&
      ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
    ) {
      event.preventDefault();
      event.stopPropagation();
      const choices = [...page.querySelectorAll('button.sf-main')];
      let index = choices.indexOf(event.target.closest('.sf-row')?.querySelector('button.sf-main'));
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = choices.length - 1;
      else {
        const columns = page.firstElementChild.offsetWidth < page.clientWidth * 0.6 ? 2 : 1;
        const step = event.key === 'ArrowDown' || event.key === 'ArrowUp' ? columns : 1;
        index += event.key === 'ArrowDown' || event.key === 'ArrowRight' ? step : -step;
      }
      choices[(index + choices.length) % choices.length].focus();
    }
  };
}
