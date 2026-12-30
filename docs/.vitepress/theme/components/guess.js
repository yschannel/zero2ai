// 首页的笑话：同一根香蕉，换个角度，AI 就换一个答案。这里只有形状和每个答案的摆法。
const C = [[0.8, 0.03], [0.95, 0.42], [0.7, 0.95], [0.05, 0.66]], N = 60
const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
const spine = Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N, m = 1 - t
  const at = (k) => m ** 3 * C[0][k] + 3 * m * m * t * C[1][k] + 3 * m * t * t * C[2][k] + t ** 3 * C[3][k]
  const d = (k) => 3 * m * m * (C[1][k] - C[0][k]) + 6 * m * t * (C[2][k] - C[1][k]) + 3 * t * t * (C[3][k] - C[2][k])
  const len = Math.hypot(d(0), d(1))
  return { x: at(0), y: at(1), nx: d(1) / len, ny: -d(0) / len, r: 0.108 * (0.27 + 0.73 * smooth(0.06, 0.27, t)) * (1 - 0.74 * smooth(0.76, 0.985, t)) }
})
// 先转 40 度，让两头一样高、肚子朝下，再挪到原点；后面的角度都从“微笑”算起
const a = 40 * Math.PI / 180, put = (x, y) => { const u = x - 0.55, v = y - 0.5; return [(u * Math.cos(a) - v * Math.sin(a)) * 400, (u * Math.sin(a) + v * Math.cos(a)) * 400] }
const band = (from, to, i = 0, j = N) => {
  const s = spine.slice(i, j + 1), p = (q, u) => put(q.x + q.nx * q.r * u, q.y + q.ny * q.r * u).map((v) => v.toFixed(1)).join(' ')
  return `M${s.map((q) => p(q, from)).join('L')}L${[...s].reverse().map((q) => p(q, to)).join('L')}Z`
}
export const SHAPE = { body: band(-1, 1), light: band(-1, -0.38), dark: band(0.3, 1), stem: band(-1, 1, 0, 4), tip: band(-1, 1, 58, 60) }

/** b 是每根香蕉的 [x, y, 角度, 大小]，第二根平时叠在第一根后面；prop 是旁边的道具。答案的字在 HomePage.vue 里翻译 */
export const GUESSES = [
  { id: 'moon', b: [[0, 0, -72, 0.84], [0, 0, -72, 0.84]], prop: '<path d="M-150 -96v28M-164 -82h28M-190 70v18M-199 79h18M150 98v16M142 106h16" />' },
  { id: 'phone', b: [[0, -42, 180, 0.94], [0, -42, 180, 0.94]], prop: '<path d="M-132 158q0-46 44-62l22-52h132l22 52q44 16 44 62z" /><circle cx="0" cy="100" r="34" /><circle cx="0" cy="100" r="7" />' },
  { id: 'boat', b: [[0, 46, 0, 1], [0, 46, 0, 1]], prop: '<path d="M0 40V-138L92 -8H0M-240 138q20-16 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" />' },
  { id: 'paren', b: [[-120, 0, 90, 0.86], [120, 0, -90, 0.86]], fill: true, prop: '<text y="26" text-anchor="middle">3, 4</text>' },
  { id: 'smile', b: [[0, 52, 0, 0.9], [0, 52, 0, 0.9]], fill: true, prop: '<circle cx="-62" cy="-66" r="15" /><circle cx="62" cy="-66" r="15" />' },
  { id: 'brow', b: [[-118, -40, 172, 0.52], [118, -40, 188, 0.52]], fill: true, prop: '<circle cx="-112" cy="44" r="15" /><circle cx="112" cy="44" r="15" /><path d="M-34 128h68" class="hm-line" />' }
]

// 最低点：“微积分”那张小图的切线正好贴在这里
export const BOTTOM = SHAPE.body.match(/-?[\d.]+ -?[\d.]+/g).map((q) => q.split(' ').map(Number)).reduce((m, q) => (q[1] > m[1] ? q : m))
