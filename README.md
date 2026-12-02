# Zombie Invasion: Story — "Ditinggal"

Versi Story (terpisah dari game utama). Kota Neon Voxel dievakuasi, kamu tertinggal sendirian.

## Isi
- `story/dialog.json` — seluruh naskah Lv 1–15, petunjuk, pilihan Lv 8 & Lv 15, dan dua akhir.
- `src/dialog.js` — `StoryEngine` (muat naskah, simpan progres di localStorage) dan `showDialog()`.

## Cara pakai
```js
import { StoryEngine, showDialog } from './src/dialog.js';
const story = new StoryEngine();
await story.load('story/dialog.json');

showDialog(story.lines(1, 'before'), () => startLevel(1));
// setelah level selesai:
showDialog(story.lines(1, 'after'), () => story.completeLevel(1));

// Lv 8 dan Lv 15:
const c = story.choiceFor(8);      // c.options[i].locked
story.choose(8, 0);                // 0 = "Aku percaya kamu"
```

## Aturan akhir
- Akhir Harapan hanya terbuka bila pemain memilih "Aku percaya kamu" di Lv 8 (flag `trust`).
- Pilihan Lv 8 juga mengubah nada Mira di Lv 9 (`beforeIf`).
- Bila `trust` bernilai false, opsi Akhir Harapan di Lv 15 terkunci; pemain hanya bisa Akhir Sunyi.

## Setup
1. Salin kode game Zombie Invasion yang sekarang ke repo ini sebagai dasar.
2. Letakkan folder `story/` dan `src/dialog.js` ke dalamnya.
3. Hubungkan `showDialog` ke awal/akhir level, lalu `choiceFor` ke layar pilihan Lv 8 dan Lv 15.
4. Aktifkan GitHub Pages: Settings → Pages → deploy dari branch `main`.
