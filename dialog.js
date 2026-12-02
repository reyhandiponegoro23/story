// Sistem dialog + progres cerita untuk Zombie Invasion: Story.
// Pakai: const story = new StoryEngine(); await story.load('story/dialog.json');
const SAVE_KEY = 'zombie-invasion-story:v1';

export class StoryEngine {
  constructor() {
    this.data = null;
    this.state = { chapter: 1, level: 1, flags: {}, clues: [], ending: null };
  }

  async load(url) {
    this.data = await (await fetch(url)).json();
    this.restore();
  }

  // ---------- Simpan / muat ----------
  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
  }
  restore() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) this.state = { ...this.state, ...JSON.parse(raw) };
    } catch (e) {}
  }
  reset() {
    this.state = { chapter: 1, level: 1, flags: {}, clues: [], ending: null };
    this.save();
  }

  // ---------- Akses naskah ----------
  getLevel(n) {
    for (const ch of this.data.chapters) {
      const lv = ch.levels.find(l => l.level === n);
      if (lv) return { chapter: ch, ...lv };
    }
    return null;
  }

  // phase: 'before' | 'after'
  lines(n, phase) {
    const lv = this.getLevel(n);
    if (!lv) return [];
    if (phase === 'before' && lv.beforeIf) {
      const [key, val] = Object.entries(lv.beforeIf).find(([k]) => k !== 'lines') || [];
      if (key && this.state.flags[key] === val) return lv.beforeIf.lines;
    }
    return lv[phase] || [];
  }

  // ---------- Pilihan ----------
  choiceFor(n) {
    const lv = this.getLevel(n);
    if (!lv || !lv.choice) return null;
    return {
      id: lv.choice.id,
      options: lv.choice.options.map(o => ({
        ...o,
        locked: !!o.requires && !Object.entries(o.requires).every(([k, v]) => this.state.flags[k] === v)
      }))
    };
  }

  choose(n, index) {
    const opt = this.choiceFor(n)?.options[index];
    if (!opt || opt.locked) return false;
    if (opt.set) Object.assign(this.state.flags, opt.set);
    if (opt.ending) this.state.ending = opt.ending;
    this.save();
    return opt;
  }

  // ---------- Petunjuk & progres ----------
  collectClue(n) {
    const clue = this.getLevel(n)?.clue;
    if (clue && !this.state.clues.includes(clue.id)) {
      this.state.clues.push(clue.id);
      this.save();
    }
    return clue || null;
  }

  completeLevel(n) {
    const lv = this.getLevel(n);
    if (!lv) return;
    this.collectClue(n);
    this.state.level = Math.min(n + 1, 15);
    this.state.chapter = this.getLevel(this.state.level).chapter.id;
    this.save();
  }

  getEnding() {
    return this.state.ending ? this.data.endings[this.state.ending] : null;
  }
}

// ---------- Kotak dialog sederhana ----------
// lines: [{who, text}], klik/tap/Enter untuk lanjut.
export function showDialog(lines, onDone) {
  if (!lines.length) return onDone && onDone();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:5%;right:5%;bottom:5%;padding:14px 18px;' +
    'background:rgba(0,0,0,.85);color:#fff;border:2px solid #7cf;border-radius:8px;' +
    'font:16px/1.4 sans-serif;z-index:1000;cursor:pointer';
  document.body.appendChild(box);
  let i = 0;
  const render = () => {
    const l = lines[i];
    box.innerHTML = '';
    const who = document.createElement('b');
    who.textContent = l.who === 'Narasi' ? '' : l.who + ': ';
    box.append(who, document.createTextNode(l.text));
  };
  const next = () => {
    if (++i >= lines.length) {
      box.remove();
      window.removeEventListener('keydown', onKey);
      onDone && onDone();
    } else render();
  };
  const onKey = e => { if (e.key === 'Enter' || e.key === ' ') next(); };
  box.addEventListener('click', next);
  window.addEventListener('keydown', onKey);
  render();
}
