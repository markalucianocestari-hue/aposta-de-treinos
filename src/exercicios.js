// Catálogo de exercícios por músculo, com desenhos próprios em SVG.
export const MUSCULOS = {
  peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço',
  abdomen: 'Abdômen', gluteos: 'Glúteos e quadril', quadriceps: 'Quadríceps', posterior: 'Posterior de coxa',
  panturrilha: 'Panturrilha', cardio: 'Cardio',
};

// Juntas de cada pose, em um quadro de 100 x 80. h cabeça, s ombro, p quadril, e cotovelo,
// w mão, k joelho, f pé. e2, w2, k2 e f2 são o outro lado. g é o aparelho, c são anilhas.
const sentado = { p: [50, 54], k: [40, 57], f: [38, 72], k2: [60, 57], f2: [62, 72] };
const empe = { p: [50, 50], k: [45, 61], f: [42, 72], k2: [55, 61], f2: [58, 72] };
const banco = 'M16 54H64M26 54V72M58 54V72';
const POSE = {
  supino: { h: [20, 46], s: [32, 48], p: [58, 48], e: [28, 35], w: [34, 22], k: [74, 47], f: [76, 71], g: banco, c: [[34, 20, 9]] },
  testa: { h: [20, 46], s: [32, 48], p: [58, 48], e: [32, 30], w: [18, 26], k: [74, 47], f: [76, 71], g: banco, c: [[16, 26, 7]] },
  inclinado: { h: [25, 27], s: [32, 36], p: [54, 57], e: [42, 28], w: [44, 15], k: [72, 54], f: [74, 71], g: 'M22 34L48 63H64M50 63V72', c: [[44, 13, 8]] },
  voador: { h: [50, 16], s: [50, 28], ...sentado, e: [34, 31], w: [36, 16], e2: [66, 31], w2: [64, 16], g: 'M31 10V36M69 10V36M42 60H58M50 60V72' },
  cross: { h: [50, 17], s: [50, 28], ...empe, e: [35, 33], w: [45, 45], e2: [65, 33], w2: [55, 45], g: 'M12 6V72M88 6V72M12 9L45 45M88 9L55 45' },
  flexao: { h: [18, 42], s: [28, 47], p: [55, 55], e: [22, 58], w: [28, 70], k: [71, 61], f: [87, 69], g: 'M8 73H94' },
  mergulho: { h: [50, 13], s: [50, 25], p: [50, 47], e: [36, 28], w: [34, 42], e2: [64, 28], w2: [66, 42], k: [46, 58], f: [50, 70], g: 'M26 42H40M60 42H74M30 42V74M70 42V74' },
  puxada: { h: [50, 24], s: [50, 35], ...sentado, e: [32, 28], w: [28, 12], e2: [68, 28], w2: [72, 12], g: 'M20 12H80M50 12V3M42 60H58M50 60V72' },
  barra: { h: [50, 20], s: [50, 30], p: [50, 52], e: [33, 25], w: [32, 9], e2: [67, 25], w2: [68, 9], k: [46, 62], f: [50, 74], g: 'M14 9H86M18 9V74M82 9V74' },
  remada: { h: [36, 20], s: [37, 31], p: [36, 55], e: [44, 45], w: [58, 41], k: [58, 49], f: [76, 60], g: 'M26 60H48M37 60V72M80 48V70M58 41H90M90 10V72' },
  curvada: { h: [24, 28], s: [35, 33], p: [60, 40], e: [44, 45], w: [38, 56], k: [54, 56], f: [60, 72], c: [[38, 60, 9]] },
  lombar: { h: [16, 32], s: [27, 36], p: [52, 46], e: [30, 46], w: [22, 42], k: [66, 56], f: [80, 67], g: 'M46 52L60 60M53 56V73M42 73H88M84 60V73' },
  militar: { h: [50, 21], s: [50, 32], ...sentado, e: [34, 32], w: [34, 13], e2: [66, 32], w2: [66, 13], g: 'M16 13H84M22 4V22M78 4V22M42 60H58M50 60V72' },
  lateral: { h: [50, 16], s: [50, 28], ...empe, e: [34, 30], w: [18, 29], e2: [66, 30], w2: [82, 29], g: 'M18 22V36M82 22V36' },
  encolher: { h: [50, 16], s: [50, 28], ...empe, e: [37, 39], w: [35, 52], e2: [63, 39], w2: [65, 52], g: 'M28 52H42M58 52H72' },
  rosca: { h: [46, 13], s: [46, 25], p: [46, 49], e: [48, 41], w: [61, 31], k: [49, 61], f: [46, 72], c: [[64, 28, 7]] },
  scott: { h: [38, 19], s: [38, 30], p: [34, 54], e: [54, 43], w: [64, 30], k: [54, 57], f: [54, 72], g: 'M46 36L63 52M58 48V72M26 59H42M34 59V72', c: [[67, 27, 7]] },
  punho: { h: [38, 17], s: [38, 28], p: [34, 53], e: [46, 46], w: [64, 47], k: [58, 53], f: [58, 72], g: 'M24 59H46M34 59V72', c: [[69, 47, 6]] },
  polia: { h: [44, 13], s: [44, 25], p: [42, 49], e: [46, 40], w: [61, 46], k: [46, 61], f: [42, 72], g: 'M82 6V72M82 8H61M61 8V46M55 46H67' },
  frances: { h: [46, 20], s: [46, 31], p: [46, 54], e: [50, 15], w: [36, 12], k: [64, 55], f: [64, 72], g: 'M34 60H56M45 60V72', c: [[32, 12, 6]] },
  agachar: { h: [50, 17], s: [46, 29], p: [32, 51], e: [56, 38], w: [46, 32], k: [57, 52], f: [47, 72], c: [[42, 28, 9]] },
  leg: { h: [14, 36], s: [21, 45], p: [40, 63], e: [32, 52], w: [42, 58], k: [52, 41], f: [70, 34], g: 'M8 44L34 71H52M65 20L79 46M56 72L92 26' },
  extensora: { h: [36, 15], s: [36, 27], p: [36, 50], e: [32, 40], w: [40, 50], k: [58, 50], f: [77, 41], g: 'M27 18V56H56M42 56V72M32 72H54', c: [[74, 48, 4]] },
  flexora: { h: [14, 44], s: [24, 48], p: [50, 48], e: [20, 59], w: [14, 55], k: [70, 48], f: [75, 28], g: 'M18 54H72M28 54V72M62 54V72', c: [[81, 30, 4]] },
  terra: { h: [24, 28], s: [34, 35], p: [58, 40], e: [35, 48], w: [36, 60], k: [56, 57], f: [58, 72], c: [[36, 63, 9]] },
  elevar: { h: [15, 38], s: [26, 43], p: [52, 44], e: [36, 52], w: [48, 40], k: [71, 46], f: [71, 71], g: 'M12 50H30M16 50V72M27 50V72', c: [[52, 35, 8]] },
  abrir: { h: [50, 15], s: [50, 27], p: [50, 52], e: [39, 40], w: [42, 52], e2: [61, 40], w2: [58, 52], k: [29, 55], f: [25, 72], k2: [71, 55], f2: [75, 72], g: 'M22 45V63M78 45V63M42 58H58M50 58V72' },
  avanco: { h: [46, 11], s: [46, 23], p: [46, 45], e: [46, 35], w: [48, 47], k: [65, 50], f: [65, 72], k2: [42, 64], f2: [23, 69], g: 'M41 48H55' },
  coice: { h: [28, 18], s: [34, 28], p: [44, 48], e: [26, 36], w: [18, 32], k: [44, 60], f: [42, 72], k2: [60, 50], f2: [76, 40], g: 'M14 8V72M14 70L76 42' },
  ponta: { h: [46, 10], s: [46, 21], p: [46, 42], e: [54, 31], w: [64, 27], k: [46, 54], f: [46, 65], g: 'M64 14V72M46 68H60V73M40 65L52 68' },
  abdominal: { h: [28, 47], s: [36, 55], p: [56, 67], e: [28, 60], w: [22, 50], k: [70, 48], f: [82, 70], g: 'M12 73H92' },
  prancha: { h: [16, 48], s: [26, 53], p: [55, 58], e: [26, 70], w: [39, 70], k: [71, 63], f: [87, 69], g: 'M8 73H94' },
  suspenso: { h: [44, 22], s: [48, 30], p: [48, 52], e: [50, 19], w: [48, 8], k: [66, 49], f: [82, 47], g: 'M26 8H74M30 8V74M70 8V34' },
  correr: { h: [52, 11], s: [49, 23], p: [44, 44], e: [40, 33], w: [50, 38], k: [59, 50], f: [54, 65], k2: [38, 58], f2: [23, 60], g: 'M16 71L78 69L84 28H73' },
  pedalar: { h: [46, 13], s: [44, 25], p: [32, 46], e: [54, 35], w: [66, 33], k: [53, 49], f: [48, 65], g: 'M26 49H40M33 49L40 72M66 26V50M24 73H78', c: [[66, 60, 10]] },
  escada: { h: [48, 9], s: [46, 20], p: [43, 40], e: [54, 29], w: [66, 25], k: [58, 42], f: [57, 53], k2: [42, 54], f2: [36, 65], g: 'M20 73V67H44V55H66V43H82M66 25L88 25' },
};

// nome, músculo principal, pose e músculos que também trabalham
const L = (mu, itens) => itens.map(([nome, pose, ...extra]) => ({ nome, mu, pose, extra }));
export const EXERCICIOS = [
  ...L('peito', [['Supino reto', 'supino', 'triceps', 'ombros'], ['Supino inclinado', 'inclinado', 'ombros', 'triceps'], ['Supino máquina', 'voador', 'triceps'], ['Voador', 'voador'], ['Crucifixo', 'supino', 'ombros'], ['Crossover', 'cross'], ['Flexão de braço', 'flexao', 'triceps'], ['Paralelas', 'mergulho', 'triceps']]),
  ...L('costas', [['Puxada alta', 'puxada', 'biceps'], ['Remada baixa', 'remada', 'biceps'], ['Remada curvada', 'curvada', 'biceps'], ['Remada máquina', 'remada', 'biceps'], ['Barra fixa', 'barra', 'biceps'], ['Levantamento terra', 'terra', 'posterior', 'gluteos'], ['Extensão lombar', 'lombar', 'gluteos'], ['Encolhimento', 'encolher']]),
  ...L('ombros', [['Desenvolvimento', 'militar', 'triceps'], ['Elevação lateral', 'lateral'], ['Elevação frontal', 'rosca'], ['Voador inverso', 'voador', 'costas'], ['Arnold press', 'militar', 'triceps']]),
  ...L('biceps', [['Rosca direta', 'rosca', 'antebraco'], ['Rosca alternada', 'rosca', 'antebraco'], ['Rosca Scott', 'scott'], ['Rosca martelo', 'rosca', 'antebraco'], ['Rosca na polia', 'polia', 'antebraco']]),
  ...L('triceps', [['Tríceps na polia', 'polia'], ['Tríceps testa', 'testa'], ['Tríceps francês', 'frances'], ['Tríceps banco', 'mergulho', 'peito'], ['Supino fechado', 'supino', 'peito']]),
  ...L('antebraco', [['Rosca de punho', 'punho'], ['Rosca inversa', 'rosca', 'biceps'], ['Caminhada do fazendeiro', 'encolher', 'costas']]),
  ...L('abdomen', [['Abdominal na máquina', 'abdominal'], ['Abdominal no solo', 'abdominal'], ['Prancha', 'prancha'], ['Elevação de pernas', 'suspenso'], ['Abdominal na polia', 'abdominal']]),
  ...L('gluteos', [['Elevação pélvica', 'elevar', 'posterior'], ['Cadeira abdutora', 'abrir'], ['Cadeira adutora', 'abrir'], ['Coice na polia', 'coice', 'posterior'], ['Agachamento búlgaro', 'avanco', 'quadriceps']]),
  ...L('quadriceps', [['Agachamento', 'agachar', 'gluteos', 'posterior'], ['Leg press', 'leg', 'gluteos'], ['Cadeira extensora', 'extensora'], ['Hack', 'agachar', 'gluteos'], ['Smith', 'agachar', 'gluteos'], ['Avanço', 'avanco', 'gluteos']]),
  ...L('posterior', [['Mesa flexora', 'flexora'], ['Cadeira flexora', 'extensora'], ['Stiff', 'terra', 'gluteos'], ['Levantamento romeno', 'terra', 'gluteos'], ['Bom dia', 'curvada', 'gluteos']]),
  ...L('panturrilha', [['Panturrilha', 'ponta'], ['Panturrilha sentado', 'extensora'], ['Panturrilha no leg press', 'leg']]),
  ...L('cardio', [['Esteira', 'correr'], ['Bicicleta', 'pedalar'], ['Elíptico', 'escada'], ['Escada', 'escada'], ['Remo', 'remada', 'costas']]),
];

// Fichas prontas: sugestões gerais, por grupo muscular.
export const FICHAS = [
  { l: 'A', t: 'Peito, ombros e tríceps', ex: ['Supino reto', 'Supino inclinado', 'Voador', 'Desenvolvimento', 'Elevação lateral', 'Tríceps na polia', 'Tríceps testa'] },
  { l: 'B', t: 'Costas e bíceps', ex: ['Puxada alta', 'Remada baixa', 'Remada curvada', 'Barra fixa', 'Rosca direta', 'Rosca Scott', 'Rosca martelo'] },
  { l: 'C', t: 'Pernas e glúteos', ex: ['Agachamento', 'Leg press', 'Cadeira extensora', 'Mesa flexora', 'Stiff', 'Elevação pélvica', 'Panturrilha'] },
  { l: 'D', t: 'Abdômen, lombar e cardio', ex: ['Abdominal na máquina', 'Prancha', 'Elevação de pernas', 'Extensão lombar', 'Esteira', 'Bicicleta'] },
  { l: 'E', t: 'Corpo todo', ex: ['Agachamento', 'Supino reto', 'Remada baixa', 'Desenvolvimento', 'Rosca direta', 'Tríceps na polia', 'Prancha'] },
];

const chave = (s) => String(s ?? '').trim().toLowerCase();
export const acharExercicio = (nome) => EXERCICIOS.find((e) => chave(e.nome) === chave(nome));
// Fotos antigas não têm o músculo salvo: usa o nome do aparelho.
export const musculoDa = (foto) => (MUSCULOS[foto.mu] ? foto.mu : acharExercicio(foto.name)?.mu);

const l = (...p) => 'M' + p.map((x) => x.join(' ')).join('L');
const meio = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export function figura({ pose, mu }) {
  const j = POSE[pose], braco2 = j.e2, perna2 = j.k2;
  const partes = {
    peito: () => l(meio(j.s, j.p, 0.08), meio(j.s, j.p, 0.4)), costas: () => l(meio(j.s, j.p, 0.08), meio(j.s, j.p, 0.7)),
    abdomen: () => l(meio(j.s, j.p, 0.42), meio(j.s, j.p, 0.95)),
    ombros: () => l(j.s, meio(j.s, j.e, 0.45)) + (braco2 ? l(j.s, meio(j.s, j.e2, 0.45)) : ''),
    biceps: () => l(j.s, j.e) + (braco2 ? l(j.s, j.e2) : ''), antebraco: () => l(j.e, j.w) + (braco2 ? l(j.e2, j.w2) : ''),
    gluteos: () => l(meio(j.p, j.s, 0.15), j.p, meio(j.p, j.k, 0.35)) + (perna2 ? l(j.p, meio(j.p, j.k2, 0.35)) : ''),
    quadriceps: () => l(j.p, j.k) + (perna2 ? l(j.p, j.k2) : ''), panturrilha: () => l(j.k, j.f) + (perna2 ? l(j.k2, j.f2) : ''),
    cardio: () => l(j.s, j.p, j.k, j.f) + (perna2 ? l(j.p, j.k2, j.f2) : ''),
  };
  partes.triceps = partes.biceps;
  partes.posterior = partes.quadriceps;
  const corpo = l(j.s, j.p, j.k, j.f) + l(j.s, j.e, j.w) + (braco2 ? l(j.s, j.e2, j.w2) : '') + (perna2 ? l(j.p, j.k2, j.f2) : '');
  return `<svg class="fig" viewBox="0 0 100 80" aria-hidden="true"><path class="ap" d="${j.g || 'M10 74H90'}"/>${(j.c || []).map(([x, y, r]) => `<circle class="ap" cx="${x}" cy="${y}" r="${r}"/>`).join('')}<path class="cp" d="${corpo}"/><circle class="cp" cx="${j.h[0]}" cy="${j.h[1]}" r="6"/><path class="mu" d="${partes[mu]()}"/></svg>`;
}

const CONTORNO = 'M4 25L5 31Q20 33 26 41Q31 52 32 66Q37 82 41 100L44 110Q41 116 37 110L33 100Q27 86 24 70L21 58Q20 76 19 88Q24 104 23 124Q23 140 19 150Q21 164 17 180L16 194Q20 200 20 204L8 204Q8 196 8 190Q6 172 7 154Q5 130 1 110';
const OMBRO = 'M20 36Q28 40 28 53Q22 52 20 44Z', BRACO = 'M24 55Q30 58 31 71Q27 76 25 70Z', ANTE = 'M28 76Q34 80 38 98L34 99Q29 90 28 76Z';
const FRENTE = {
  peito: 'M1 40Q14 36 20 44Q20 56 12 59Q4 60 1 56Z', ombros: OMBRO, biceps: BRACO, antebraco: ANTE,
  abdomen: 'M1 61Q10 62 17 58Q16 74 14 90Q8 100 1 104Z', quadriceps: 'M4 108Q10 104 19 98Q23 116 20 138Q14 146 9 140Q5 124 4 108Z',
  panturrilha: 'M9 154Q17 152 18 160Q17 174 14 184Q9 172 9 154Z',
};
const COSTAS = {
  costas: 'M1 33Q12 34 19 42Q20 62 14 82L1 90Z', ombros: OMBRO, triceps: BRACO, antebraco: ANTE,
  gluteos: 'M1 94Q14 88 19 98Q21 110 12 113Q4 114 1 108Z', posterior: 'M3 117Q12 118 21 112Q22 130 19 142Q12 148 8 142Q4 130 3 117Z',
  panturrilha: 'M8 152Q18 148 19 160Q17 174 13 180Q8 170 8 152Z',
};
// Atalho visual: os botões com o nome de cada músculo fazem o mesmo pelo teclado.
export function corpo(atual) {
  const lado = (x, regioes, nome) => `<g transform="translate(${x} 0)"><ellipse class="ct" cx="0" cy="14" rx="9" ry="11"/>${[1, -1].map((s) => `<g transform="scale(${s} 1)"><path class="ct" d="${CONTORNO}"/>${Object.entries(regioes).map(([k, d]) => `<path class="rg${k === atual ? ' on' : ''}" data-a="musculo" data-d="${k}" d="${d}"/>`).join('')}</g>`).join('')}<text x="0" y="219">${nome}</text></g>`;
  return `<svg class="corpo" viewBox="0 0 220 224" aria-hidden="true">${lado(56, FRENTE, 'Frente')}${lado(164, COSTAS, 'Costas')}</svg>`;
}
