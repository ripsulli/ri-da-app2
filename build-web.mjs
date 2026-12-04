// Copies index.html and every library it needs into www/ so the app runs fully offline.
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const nm = (...p) => join('node_modules', ...p);
const out = 'www';
const vendor = join(out, 'vendor');

rmSync(out, { recursive: true, force: true });
mkdirSync(join(vendor, 'files'), { recursive: true });
cpSync('index.html', join(out, 'index.html'));

// Libraries
cpSync(nm('jszip', 'dist', 'jszip.min.js'), join(vendor, 'jszip.min.js'));
cpSync(nm('pdfjs-dist', 'build', 'pdf.min.js'), join(vendor, 'pdf.min.js'));
cpSync(nm('pdfjs-dist', 'build', 'pdf.worker.min.js'), join(vendor, 'pdf.worker.min.js'));
cpSync(nm('pdfjs-dist', 'cmaps'), join(vendor, 'cmaps'), { recursive: true });
cpSync(nm('pdfjs-dist', 'standard_fonts'), join(vendor, 'standard_fonts'), { recursive: true });

// Fonts (replaces Google Fonts). Keeps only woff2 and only the slices that are needed.
const faceRe = /@font-face\s*\{[^}]*\}/g;
const codepoints = (range) => {
  const list = [];
  for (const part of range.replace(/U\+/gi, '').split(',')) {
    const [a, b] = part.trim().split('-');
    list.push([parseInt(a, 16), parseInt(b || a, 16)]);
  }
  return list;
};
const covers = (range, cp) => codepoints(range).some(([a, b]) => cp >= a && cp <= b);

function fontCss(pkg, cssFile, keep) {
  const css = readFileSync(nm('@fontsource', pkg, cssFile), 'utf8');
  let faces = css.match(faceRe) || [];
  const filtered = faces.filter(keep);
  faces = filtered.length ? filtered : faces;
  return faces.map((face) => {
    const m = face.match(/url\(\.\/files\/([^)]+\.woff2)\)/);
    if (!m) return '';
    const file = nm('@fontsource', pkg, 'files', m[1]);
    if (!existsSync(file)) return '';
    cpSync(file, join(vendor, 'files', m[1]));
    return face.replace(/src:[^;]*;/, `src: url(./files/${m[1]}) format("woff2");`);
  }).join('\n');
}

const latin = (f) => /-latin(-ext)?-\d+-/.test(f);
// 読書 = U+8AAD U+66F8: ship only the Noto Serif JP slice(s) containing them
const kanji = (f) => {
  const r = (f.match(/unicode-range:\s*([^;]+);/) || [])[1];
  return r && covers(r, 0x8aad) && covers(r, 0x66f8) ? true : r && (covers(r, 0x8aad) || covers(r, 0x66f8));
};

const css = [
  fontCss('noto-serif-jp', '900.css', kanji),
  fontCss('source-serif-4', '400.css', latin),
  fontCss('source-serif-4', '600.css', latin),
  fontCss('source-serif-4', '400-italic.css', latin),
].join('\n');
writeFileSync(join(vendor, 'fonts.css'), css);

console.log('www/ ready');
