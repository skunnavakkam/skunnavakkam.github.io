// Only the notes that made it into this file reach the archive. The search
// never sees dialogue, answers or possible outcomes from the story scripts.
const lower = (s) => s.toLocaleLowerCase().replace(/[’‘]/g, "'");
export function archive(data) {
  const book = document.getElementById('memories');
  const memory = document.getElementById('recollection');
  memory.replaceChildren();
  book.hidden = !data?.length;
  if (book.hidden) {
    book.open = false;
    return;
  }
  function add(target, tag, value = '', className = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    target.append(node);
    return node;
  }
  let input, announce;
  if (data.length > 3) {
    const bar = add(memory, 'div', '', 'findNotes');
    input = add(bar, 'input');
    input.type = 'search';
    input.placeholder = 'Search earlier notes';
    input.setAttribute('aria-label', input.placeholder);
    input.autocapitalize = 'none';
    input.autocomplete = 'off';
    input.oninput = draw;
    input.onkeydown = (e) => {
      if (e.key === 'Escape' && input.value) {
        e.preventDefault();
        e.stopPropagation();
        input.value = '';
        draw();
      }
      if (e.key === 'Enter') input.blur();
    };
    announce = add(bar, 'span');
    announce.setAttribute('role', 'status');
  }
  const entries = add(memory, 'div');
  function draw() {
    const query = lower(input?.value?.trim() || '');
    entries.replaceChildren();
    let section = '',
      count = 0;
    for (const { title, series, lines } of data) {
      const all = lower(title).includes(query) || lower(series || '').includes(query);
      const shown = all ? lines : lines.filter((line) => lower(line).includes(query));
      if (!shown.length && !all) continue;
      if (series && section !== series) {
        section = series;
        add(entries, 'div', series, 'eyebrow volumeName');
      }
      const page = add(entries, 'details');
      page.open = !!query;
      add(page, 'summary', title);
      for (const line of shown) {
        const p = add(page, 'p');
        let rest = line;
        if (query) {
          for (let i = lower(rest).indexOf(query); i !== -1; i = lower(rest).indexOf(query)) {
            p.append(rest.slice(0, i));
            add(p, 'mark', rest.slice(i, i + query.length));
            rest = rest.slice(i + query.length);
          }
        }
        p.append(rest);
      }
      count++;
    }
    if (announce) announce.textContent = query ? String(count) : '';
    if (!count) add(entries, 'p', 'Nothing in these notes.');
  }
  draw();
}
