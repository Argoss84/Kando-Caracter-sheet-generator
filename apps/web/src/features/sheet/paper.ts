import { type Model } from './sheetModel';
import { type Enrollment, disciplineName } from '../academy/AcademyPanel';

// Paper form adapted from Kandorya/site-kandorya. All variable text passes through tx.
type Cell = string | number | undefined;
type Style = {
  w?: number;
  fs?: number;
  min?: number;
  b?: number;
  i?: number;
  a?: string;
  c?: string;
};
const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FF = 'Arial,Helvetica,sans-serif';
function fit(txt: Cell, w: number, fs: number, min: number) {
  txt = String(txt ?? '');
  let f = fs;
  const cw = 0.53;
  while (f > min && txt.length * f * cw > w) f -= 0.5;
  let s = txt;
  if (s.length * f * cw > w) {
    const n = Math.max(1, Math.floor(w / (f * cw)) - 1);
    s = s.slice(0, n) + '…';
  }
  return { s, f };
}
function tx(x: number, y: number, txt: Cell, o: Style = {}) {
  const { s, f } = o.w
    ? fit(txt, o.w, o.fs || 12, o.min || 7)
    : { s: String(txt ?? ''), f: o.fs || 12 };
  return `<text x="${x}" y="${y}" font-family="${FF}" font-size="${f}"${o.b ? ' font-weight="700"' : ''}${o.i ? ' font-style="italic"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''} fill="${o.c || '#000'}">${esc(s)}</text>`;
}
const rc = (x: number, y: number, w: number, h: number, fill?: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill || '#fff'}" stroke="#000" stroke-width="1"/>`;
function txWrap(x: number, y: number, w: number, h: number, txt: Cell, o: Style = {}) {
  txt = String(txt ?? '');
  if (!txt) return '';
  const fs = o.fs || 12,
    cw = 0.53,
    f1 = Math.min(fs, w / Math.max(1, txt.length * cw)),
    f2 = Math.min(fs, (h - 3) / 2.2);
  if (f1 >= f2 || !/\s/.test(txt))
    return tx(x, y + h / 2 + fs * 0.36, txt, Object.assign({}, o, { fs: Math.max(f1, 6.5), w }));
  const maxL = (f: number) => Math.max(2, Math.floor((h - 2) / (f * 1.12)));
  let f = f2,
    L = wrapLines(txt, w, f);
  while (L.length > maxL(f) && f > 7) {
    f -= 0.5;
    L = wrapLines(txt, w, f);
  }
  const m = maxL(f);
  if (L.length > m) L = L.slice(0, m - 1).concat(L.slice(m - 1).join(' '));
  const b1 = y + (h - L.length * f * 1.12) / 2 + f * 0.92;
  return L.map((l, i) =>
    tx(x, b1 + i * f * 1.12, fit(l, w, f, f).s, Object.assign({}, o, { fs: f, w: undefined })),
  ).join('');
}
function hdr(cells: [number, number, string, number?][], y: number, h: number) {
  return cells
    .map(
      ([x, w, t, fs]) =>
        rc(x, y, w, h, '#e4e4e4') +
        tx(x + w / 2, y + h / 2 + 5, t, { a: 'middle', fs: fs || 14, w: w - 6 }),
    )
    .join('');
}
function grid(
  x0: number,
  y0: number,
  n: number,
  rh: number,
  cols: number[],
  data: Cell[][],
  num: boolean,
) {
  let s = '';
  for (let r = 0; r < n; r++) {
    const y = y0 + r * rh;
    let x = x0;
    if (num) {
      s += rc(x, y, 16, rh) + tx(x + 8, y + rh / 2 + 4, r + 1, { a: 'middle', fs: 10 });
      x += 16;
    }
    cols.forEach((w, ci) => {
      s += rc(x, y, w, rh);
      const v = data[r]?.[ci];
      if (v != null && v !== '')
        s +=
          ci === 0
            ? txWrap(x + 4, y, w - 7, rh, v, { fs: 12, i: 1 })
            : tx(x + w / 2, y + rh / 2 + 4.5, v, { a: 'middle', fs: 11, w: w - 6 });
      x += w;
    });
  }
  return s;
}
function wrapLines(t: string, w: number, fs: number) {
  const words = String(t).split(/\s+/);
  const out = [];
  let cur = '';
  const cw = fs * 0.52;
  for (const wd of words) {
    const nx = cur ? cur + ' ' + wd : wd;
    if (nx.length * cw > w && cur) {
      out.push(cur);
      cur = wd;
    } else cur = nx;
  }
  if (cur) out.push(cur);
  return out;
}
export type PaperProps = {
  model: Model;
  budget: number;
  player: string;
  enrollments: Enrollment[];
};
export function paperSvg({ model, budget: B, player, enrollments }: PaperProps) {
  const { detail, race, arch, skills, spells, powers } = model;
  const spent = detail.validation.costPe;
  const source = (code: string) =>
    arch.find((a) => {
      const e = model.entries.get(a.code);
      return (
        e?.grants?.includes(code) ||
        e?.opensCategories?.includes(model.entries.get(code)?.category || '')
      );
    })?.label || '';
  const comments = [
    ...(detail.academyPlan?.length
      ? ['Académies proposées, en attente de validation par l’organisation.']
      : []),
    ...powers.map((g) => g.label),
    ...[...arch.slice(5), ...skills.slice(13), ...spells.slice(8)].map(
      (e) => e.label + ' (' + (e.cost ?? '—') + ' PE)',
    ),
  ];
  function orgaSheet(oy: number) {
    const RH = 24.8;
    let s = `<g transform="translate(0 ${oy})">`;
    s += tx(6, 18, 'Fiche Chroniques de Kandorya', { b: 1, fs: 18 });
    s +=
      tx(8, 38, 'Nom et Prénom', { fs: 9 }) +
      rc(8, 43, 247, 100) +
      txWrap(16, 43, 230, 100, player, { fs: 16, i: 1 });
    s +=
      tx(8, 162, 'Nom de Personnage', { fs: 9 }) +
      rc(8, 167, 247, 75) +
      txWrap(16, 167, 230, 75, detail.name, { fs: 16, i: 1 });
    s +=
      tx(30, 288, 'PE acquis', { fs: 9, b: 1 }) +
      rc(80, 266, 88, 50) +
      `<line x1="80" y1="316" x2="168" y2="266" stroke="#000"/>` +
      tx(170, 312, 'PE utilisés', { fs: 9, b: 1 });
    s +=
      tx(100, 288, B, { fs: 16, a: 'middle', b: 1 }) +
      tx(150, 309, spent, { fs: 16, a: 'middle', b: 1 });
    s +=
      tx(8, 362, 'Points de vie', { fs: 9, b: 1 }) +
      rc(80, 341, 88, 49) +
      tx(124, 373, detail.computedStats.pv, { fs: 22, a: 'middle', b: 1 });
    s +=
      tx(8, 410, 'Cachet Validation Organisation', { fs: 9, b: 1 }) +
      rc(8, 415, 247, 150, '#ececec');
    s += hdr(
      [
        [263, 215, 'Archétype Choisi'],
        [478, 22, 'PE', 9],
        [500, 92, 'Race'],
        [592, 20, 'PE', 8],
      ],
      20,
      24,
    );
    s += grid(
      263,
      44,
      5,
      RH,
      [199, 22],
      arch.slice(0, 5).map((x) => [x.label, x.cost]),
      true,
    );
    s += rc(500, 44, 92, 49) + rc(592, 44, 20, 49);
    const rl = wrapLines(race[0]?.label || '', 84, 11).slice(0, 3);
    rl.forEach(
      (l, i) => (s += tx(546, 62 + i * 13 - (rl.length - 1) * 6, l, { fs: 11, a: 'middle', i: 1 })),
    );
    s += tx(602, 73, race[0]?.cost ?? '', { fs: 11, a: 'middle' });
    s += hdr([[500, 112, 'Domicilié au Fief', 12]], 93, 24) + rc(500, 117, 112, 51);
    s += hdr(
      [
        [263, 215, 'Compétences choisies (niv)', 14],
        [478, 22, 'PE*', 8],
        [500, 92, 'Archétype', 9],
        [592, 20, 'X', 9],
      ],
      168,
      24,
    );
    s += grid(
      263,
      192,
      13,
      RH,
      [199, 22, 92, 20],
      skills
        .slice(0, 13)
        .map((x) => [
          x.label,
          x.cost,
          x.gift && x.academic ? 'Académie' : source(x.code),
          x.academic ? 'X' : '',
        ]),
      true,
    );
    s +=
      hdr([[263, 349, 'Fait partie de la troupe de/du : (jeu des fiefs)', 13]], 514.4, 24) +
      rc(263, 538.4, 349, 24);
    s += tx(
      270,
      574,
      '* : Indiquez le coût total (+ cumul de niveau - les réductions possibles ). Cochez la colonne X si réduction par enseignement académique',
      { fs: 7, i: 1, w: 600 },
    );
    s += hdr(
      [
        [620, 277, 'Sorts / secrets alchimiques connus', 14],
        [897, 21, 'PE*', 8],
        [918, 17, 'X', 9],
      ],
      20,
      24,
    );
    s += grid(
      620,
      44,
      8,
      RH,
      [261, 21, 17],
      spells.slice(0, 8).map((x) => [x.label, x.cost, x.academic ? 'X' : '']),
      true,
    );
    s +=
      hdr(
        [
          [620, 228, 'Membre de Guilde', 14],
          [848, 87, 'Titre', 11],
        ],
        242.4,
        24,
      ) +
      rc(620, 266.4, 228, 49.6) +
      rc(848, 266.4, 87, 49.6);
    s +=
      hdr(
        [
          [620, 228, 'Académie suivie', 14],
          [848, 87, 'Niveau Actuel', 11],
        ],
        316,
        24,
      ) +
      rc(620, 340, 228, 50) +
      rc(848, 340, 87, 50);
    enrollments.slice(0, 3).forEach((e, i) => {
      const y = 352 + i * 14;
      s +=
        tx(
          626,
          y,
          (e.label || disciplineName(e.disciplineCode)) +
            ' · ' +
            e.arcaneCount +
            ' arcanes' +
            (e.pendingHours ? ' · ' + e.pendingHours + ' h en cours' : ''),
          {
            fs: 10,
            w: 216,
            i: 1,
          },
        ) + tx(891, y, disciplineName(e.rankCode), { fs: 10, a: 'middle', w: 80, i: 1 });
    });
    s += hdr(
      [
        [620, 228, 'Arcanes connus', 14],
        [848, 87, 'Niveau', 9],
      ],
      390,
      24,
    );
    const awards = detail.awards || [];
    const lines = Math.max(6, awards.length);
    s += grid(
      620,
      414,
      lines,
      (6 * RH) / lines,
      [212, 87],
      awards.map((a) => [
        (enrollments.find((e) => e.disciplineCode === a.disciplineCode)?.label ||
          a.disciplineCode) + (a.choice ? ' · ' + model.label(a.choice) : ''),
        ['Novice I', 'Novice II', 'Disciple', 'Maître', 'Grand Maître'][a.level - 1],
      ]),
      true,
    );
    s +=
      `<rect x="5" y="586" width="243" height="78" fill="#fff" stroke="#000" stroke-dasharray="2 2"/>` +
      tx(9, 600, 'Nom Personnage (pour vol Ame ou Esprit)', { fs: 9 }) +
      txWrap(14, 604, 228, 56, detail.name, { fs: 14, i: 1 });
    s +=
      rc(255, 586, 381, 78) +
      tx(260, 602, 'Commentaires (clarification & spécificités)', { fs: 14 });
    const cl = wrapLines(comments.join(' · '), 368, 8.5).slice(0, 6);
    cl.forEach((l, i) => (s += tx(260, 614 + i * 9.6, l, { fs: 8.5, i: 1 })));
    s += rc(636, 586, 299, 78, '#ececec') + tx(642, 602, "Notes de l'Organisation", { fs: 14 });
    return s + '</g>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 1330" width="940" height="1330"><rect width="940" height="1330" fill="#fff"/>${orgaSheet(0)}${orgaSheet(665)}</svg>`;
}
export function jpegPdf(jpg: Uint8Array, w: number, h: number) {
  const enc = new TextEncoder(),
    parts: Uint8Array[] = [],
    offs: number[] = [];
  let len = 0;
  const add = (x: string | Uint8Array) => {
    const b = typeof x === 'string' ? enc.encode(x) : x;
    parts.push(b);
    len += b.length;
  };
  const obj = (n: number, body: string | (string | Uint8Array)[]) => {
    offs[n] = len;
    add(n + ' 0 obj\n');
    for (const b of typeof body === 'string' ? [body] : body) add(b);
    add('\nendobj\n');
  };
  const W = 595.28,
    H = 841.89,
    cs = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
  );
  obj(4, [`<< /Length ${cs.length} >>\nstream\n`, cs, '\nendstream']);
  obj(5, [
    `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
    jpg,
    '\nendstream',
  ]);
  const x = len;
  add(
    'xref\n0 6\n0000000000 65535 f \n' +
      [1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join(''),
  );
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
  return new Blob(
    parts.map((part) => part.slice()),
    { type: 'application/pdf' },
  );
}
