/* 図面の字で、シンボルの名前を決める（かつ・2026-12-11「下の自販機は囲ってない」「証明写真の機械も拾えてない」「パンフレットの所もなんで便器やねん」）。画面に触らない。
 *
 * シンボルの形だけでは分からない物（自販機・証明写真の機械・パンフレットスタンドなど）は、図面の人が箱の中かすぐ横に名前を書いている。
 * その字があれば、形の判定より字を優先する（字の無い物は今まで通り）。
 *   箱の大きさ：名前ごとの上限（OBJ_LABELS の3つ目）より大きい箱には付けない
 *   字の場所：箱の中か、箱から 40cm 以内。1つの字はいちばん近い箱だけ。同じ箱を複数の字が指す時は、近い字が勝つ
 *   つながった同じ物：名前を付けた箱に直接接する、同じ大きさの箱だけ（2つに分けて描いたパンフレットスタンド）。列の先までは広げない
 *   水まわりの器具の名前（便器・洗面・流しなど）が箱の中にある時は付けない
 *   「コピー禁止」のような注意書きや、「〜置場」のような場所の名前は、物の名前にしない */
/* [字の決まり, 名前, 長い辺の上限 m]（上限より大きい箱は、そばに字があってもその物ではない。階段の囲いに「消火栓」を付けない等） */
export const OBJ_LABELS = [
  [/自販機|自動販売機/, '自販機', 1.6], [/証明写真|写真機/, '証明写真機', 2.0], [/パンフレット|マガジン/, 'パンフレットスタンド', 1.8],
  [/ゴミ|ごみ|ダスト/, 'ゴミ箱', 1.2], [/冷蔵/, '冷蔵庫', 1.2], [/コピー|複合機/, '複合機', 1.6], [/傘立/, '傘立て', 1.5], [/下駄箱|靴箱/, '下駄箱', 3.0],
  [/ロッカー/, 'ロッカー', 6.0], [/書棚|本棚/, '本棚', 6.0], [/食器棚/, '食器棚', 3.0], [/キャビネット/, 'キャビネット', 4.0], [/消火栓/, '消火栓', 1.2],
];
const FIX_NAME = /便器|洗面|手洗|流し|^SK$|浴|シンク|水栓/;
const NOTE = /禁止|注意|厳禁|凡例|注記|置場|置き場|コーナー|スペース/;
const txtOf = t => String(t.t != null ? t.t : (t.s || '')).normalize('NFKC').trim();
const posOf = t => (t.c ? t.c : [+t.x, +t.y]);
export function labelOf(s) { if (!s || s.length > 14 || NOTE.test(s)) return null; for (const [re, name, max] of OBJ_LABELS) if (re.test(s)) return { name, max }; return null; }
const norm = b => [Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]), Math.max(b[1], b[3])];
const ptGap = (p, b) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[3]));
const boxGap = (a, b) => Math.hypot(Math.max(0, a[0] - b[2], b[0] - a[2]), Math.max(0, a[1] - b[3], b[1] - a[3]));

/* boxes：[[x0,y0,x1,y1] | null, ...]、texts：図面の字。戻り：boxes と同じ並びで、名前（'自販機' など）か null。f は縮尺の係数（距離を広げる） */
export function textLabels(boxes = [], texts = [], f = 1) {
  const B = boxes.map(b => (b ? norm(b) : null)), out = B.map(() => null);
  const T = (texts || []).filter(t => t && (t.c || (isFinite(+t.x) && isFinite(+t.y)))).map(t => ({ s: txtOf(t), p: posOf(t) }));
  const fixIn = b => T.some(t => FIX_NAME.test(t.s) && ptGap(t.p, b) <= 0.1 * f);
  const claims = [];
  T.forEach((t, ti) => { const L = labelOf(t.s); if (!L) return;
    B.forEach((b, k) => { if (!b || Math.max(b[2] - b[0], b[3] - b[1]) > L.max * f) return; const d = ptGap(t.p, b); if (d <= 0.4 * f && !fixIn(b)) claims.push({ ti, k, d, name: L.name }); }); });
  claims.sort((a, b) => a.d - b.d || a.ti - b.ti);
  const usedT = new Set(), usedB = new Set();
  for (const c of claims) { if (usedT.has(c.ti) || usedB.has(c.k)) continue; out[c.k] = c.name; usedT.add(c.ti); usedB.add(c.k); }
  /* 2つに分けて描いた物だけ。名前が付いた箱から1つ先まで。列の奥までは広げない */
  const seeds = []; out.forEach((name, i) => { if (name) seeds.push(i); });
  B.forEach((b, k) => { if (!b || out[k]) return; const w = b[2] - b[0], h = b[3] - b[1];
    const j = seeds.find(i => { const o = B[i]; return boxGap(o, b) <= 0.15 * f && Math.abs((o[2] - o[0]) - w) <= 0.03 && Math.abs((o[3] - o[1]) - h) <= 0.03; });
    if (j >= 0 && !fixIn(b)) out[k] = out[j]; });
  return out;
}
