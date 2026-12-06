// Gera as artes estáticas (animadas) do perfil em assets/.
// Uso: node scripts/gerar-arte.mjs
//
// Todas as animações são CSS/SMIL puros dentro do SVG — sem JavaScript e sem
// serviços externos — por isso funcionam no GitHub e nunca "caem".

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COR, FONTE, esc, meioTom, moldura, svg } from './tema.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = join(RAIZ, 'assets');
mkdirSync(SAIDA, { recursive: true });

// Gerador pseudoaleatório com semente: o resultado é sempre o mesmo.
function aleatorio(semente) {
  let s = semente;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const salvar = (nome, conteudo) => {
  writeFileSync(join(SAIDA, nome), conteudo);
  console.log(`✔ assets/${nome} (${(conteudo.length / 1024).toFixed(1)} KB)`);
};

/* ------------------------------------------------------------------ */
/* Cabeçalho                                                           */
/* ------------------------------------------------------------------ */
function cabecalho() {
  const W = 1000;
  const H = 320;
  const m = moldura(W, H, 'cab');
  const rnd = aleatorio(42);
  const T = COR.tinta;

  // Poeira de película: pontinhos que piscam como sujeira no filme.
  const poeira = Array.from({ length: 34 }, () => {
    const x = (rnd() * W).toFixed(1);
    const y = (rnd() * H).toFixed(1);
    const r = (0.5 + rnd() * 1.2).toFixed(2);
    const d = (rnd() * 5).toFixed(2);
    const t = (2.5 + rnd() * 3).toFixed(2);
    return `<circle class="poeira" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${d}s;animation-duration:${t}s"/>`;
  }).join('\n    ');

  // Riscos verticais de filme gasto, cada um aparecendo em momentos diferentes.
  const riscos = [
    { x: 212, d: 0.7, t: 5.3 },
    { x: 548, d: 2.9, t: 7.1 },
    { x: 691, d: 1.6, t: 6.2 },
    { x: 377, d: 4.2, t: 8.3 },
  ]
    .map((r) => `<rect class="risco" x="${r.x}" y="0" width="1" height="${H}" style="animation-delay:${r.d}s;animation-duration:${r.t}s"/>`)
    .join('\n    ');

  // Textura tipográfica do pôster: "Eu sou o ___ do Jack", na versão do Iker.
  const frases = [
    'EU SOU O CAFÉ FRIO DO IKER',
    'EU SOU O COMMIT PERDIDO DO IKER',
    'EU SOU O DEPLOY DE SEXTA DO IKER',
    'EU SOU A INSÔNIA DO IKER',
    'EU SOU O BUG EM PRODUÇÃO DO IKER',
    'EU SOU O MERGE CONFLICT DO IKER',
    'EU SOU O PONTO E VÍRGULA DO IKER',
  ];
  const textura = frases
    .map((f, i) => `<text class="jack" x="${-20 + (i % 3) * 38}" y="${34 + i * 44}">${esc(f)} · ${esc(frases[(i + 3) % frases.length])}</text>`)
    .join('\n    ');

  // Placa vermelha diagonal (colagem de pôster) e raios de quadrinho girando atrás do sabão.
  const OX = 832;
  const OY = 160;
  const placa = `610,0 ${W},0 ${W},${H} 520,${H}`;
  const raios = Array.from({ length: 16 }, (_, i) => {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = a0 + Math.PI / 16;
    const R = 520;
    return `<path d="M${OX},${OY} L${(OX + R * Math.cos(a0)).toFixed(1)},${(OY + R * Math.sin(a0)).toFixed(1)} L${(OX + R * Math.cos(a1)).toFixed(1)},${(OY + R * Math.sin(a1)).toFixed(1)} Z"/>`;
  }).join('');

  const chips = ['React', 'Node.js', 'Flutter', 'Firebase', 'SaaS'];
  let cx = 64;
  const chipsSvg = chips
    .map((nome, i) => {
      const w = nome.length * 8.6 + 30;
      const g = `<g class="chip" style="animation-delay:${2.3 + i * 0.12}s">
      <rect x="${cx + 3}" y="239" width="${w.toFixed(1)}" height="30" rx="6" fill="${i % 2 ? COR.mapa : COR.ferrugem}"/>
      <rect x="${cx}" y="236" width="${w.toFixed(1)}" height="30" rx="6" fill="${COR.fundo1}" stroke="${COR.texto}" stroke-width="1.5"/>
      <text x="${(cx + w / 2).toFixed(1)}" y="256" class="chip-txt">${esc(nome)}</text>
    </g>`;
      cx += w + 12;
      return g;
    })
    .join('\n    ');

  const orbitas = [
    { rx: 138, ry: 46, rot: -24, cor: COR.mapa, dur: 7 },
    { rx: 138, ry: 46, rot: 36, cor: COR.camisa, dur: 9 },
    { rx: 138, ry: 46, rot: 96, cor: COR.texto, dur: 11 },
  ]
    .map((o, i) => {
      const caminho = `M ${OX - o.rx} ${OY} a ${o.rx} ${o.ry} 0 1 0 ${2 * o.rx} 0 a ${o.rx} ${o.ry} 0 1 0 ${-2 * o.rx} 0`;
      return `<g transform="rotate(${o.rot} ${OX} ${OY})" class="orbita" style="animation-delay:${1 + i * 0.25}s">
      <path d="${caminho}" fill="none" stroke="${T}" stroke-opacity="0.75" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round"/>
      <circle r="7" fill="${o.cor}" stroke="${T}" stroke-width="2.5">
        <animateMotion dur="${o.dur}s" repeatCount="indefinite" path="${caminho}"/>
      </circle>
    </g>`;
    })
    .join('\n    ');

  const bolhas = [
    { x: -30, r: 6, d: 0.2, t: 4.2 },
    { x: 18, r: 4, d: 1.4, t: 3.6 },
    { x: 40, r: 7.5, d: 2.6, t: 4.8 },
    { x: -8, r: 3.2, d: 3.3, t: 3.2 },
    { x: 6, r: 5, d: 0.9, t: 5.1 },
  ]
    .map((b) => `<g class="bolha" style="animation-delay:${b.d}s;animation-duration:${b.t}s"><circle cx="${OX + b.x}" cy="${OY - 34}" r="${b.r}" fill="${COR.texto}" fill-opacity="0.15" stroke="${COR.texto}" stroke-width="1.8"/><circle cx="${OX + b.x - b.r * 0.35}" cy="${OY - 34 - b.r * 0.35}" r="${(b.r * 0.22).toFixed(2)}" fill="${COR.texto}"/></g>`)
    .join('\n    ');

  const corpo = `
<defs>${m.defs}
  <clipPath id="placa-clip"><polygon points="${placa}"/></clipPath>
  <filter id="grao" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 0.94  0 0 0 0 0.9  0 0 0 0 0.82  0 0 0 1.4 -0.55"/>
  </filter>
  <radialGradient id="queimado">
    <stop offset="0" stop-color="#FFF6D8"/>
    <stop offset="0.55" stop-color="#F2C46B"/>
    <stop offset="0.85" stop-color="#5A1A10" stop-opacity="0.9"/>
    <stop offset="1" stop-color="#5A1A10" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="tag-clip"><rect x="60" y="66" width="0" height="30"><animate attributeName="width" values="0;0;320" keyTimes="0;0.35;1" dur="1.8s" fill="freeze"/></rect></clipPath>
</defs>
<style>
  .poeira { fill: ${COR.texto}; opacity: .1; animation: piscar 4s ease-in-out infinite; }
  @keyframes piscar { 0%,100% { opacity: .08 } 50% { opacity: .6 } }

  .jack { font: 900 30px ${FONTE.sans}; fill: ${COR.texto}; fill-opacity: .035; letter-spacing: 1px; }
  .raios { transform-box: view-box; transform-origin: ${OX}px ${OY}px; animation: girar 80s linear infinite; }
  @keyframes girar { to { transform: rotate(360deg) } }
  .placa { transform-box: fill-box; transform-origin: right center; animation: bater .6s cubic-bezier(.2,1.4,.4,1) .1s both; }
  @keyframes bater { from { transform: translateX(60px); opacity: 0 } to { transform: none; opacity: 1 } }

  .grao { opacity: .12; }
  .tremor { animation: tremor 5s steps(1) infinite; }
  @keyframes tremor { 0%,100% { opacity: 0 } 31% { opacity: .05 } 32% { opacity: 0 } 77% { opacity: .07 } 78% { opacity: 0 } }

  .risco { fill: ${COR.texto}; opacity: 0; animation: risco 6s steps(1) infinite; }
  @keyframes risco { 0%,100% { opacity: 0; transform: none } 12% { opacity: .22 } 14% { opacity: .1; transform: translateX(6px) } 16% { opacity: 0 } }

  /* Marca de troca de rolo — a "queimadura de cigarro" que o Tyler explica. */
  .queimado { opacity: 0; animation: queimado 16s steps(1) 4s infinite; }
  @keyframes queimado { 0%,100% { opacity: 0 } 40% { opacity: .95 } 41.5% { opacity: 0 } 90% { opacity: .95 } 91.5% { opacity: 0 } }

  /* Quadro subliminar: aparece por um instante, como o Tyler nas emendas do filme. */
  .subliminar { opacity: 0; animation: subliminar 13s steps(1) 6s infinite; }
  @keyframes subliminar { 0%,100% { opacity: 0 } 61% { opacity: 1 } 61.677% { opacity: 0 } }
  .sub-txt { font: 900 46px ${FONTE.sans}; fill: ${COR.texto}; stroke: ${T}; stroke-width: 7; stroke-linejoin: round; paint-order: stroke; text-anchor: middle; letter-spacing: 4px; }

  .tag { font: 500 16px ${FONTE.mono}; fill: ${COR.mapa}; }
  .tag .sinal { fill: ${COR.apagado}; }

  .nome { font: 900 74px ${FONTE.sans}; letter-spacing: -1px; }
  .nome-traco { fill: none; stroke: ${COR.texto}; stroke-width: 1.6; stroke-dasharray: 900; stroke-dashoffset: 900;
    animation: desenhar 2.2s cubic-bezier(.6,0,.3,1) .4s forwards, sumir .8s ease 2.2s forwards; }
  .nome-cheio { fill: ${COR.texto}; stroke: ${T}; stroke-width: 3; paint-order: stroke; opacity: 0; animation: aparecer 1s ease 1.6s forwards; }
  .nome-sombra { fill: ${COR.ferrugem}; stroke: ${T}; stroke-width: 3; paint-order: stroke; opacity: 0; animation: aparecer .4s ease 2.1s forwards; }
  .glitch { opacity: 0; animation: glitch 7s steps(1) 3.5s infinite; }
  .glitch.g2 { animation-name: glitch2; }
  @keyframes glitch { 0%,100% { opacity: 0; transform: none } 92% { opacity: .85; transform: translate(-4px,1px) } 93% { opacity: .85; transform: translate(3px,-1px) } 94.5% { opacity: 0; transform: none } }
  @keyframes glitch2 { 0%,100% { opacity: 0; transform: none } 92% { opacity: .85; transform: translate(4px,-1px) } 93% { opacity: .85; transform: translate(-3px,1px) } 94.5% { opacity: 0; transform: none } }
  @keyframes desenhar { to { stroke-dashoffset: 0 } }
  @keyframes sumir { to { opacity: 0 } }
  @keyframes aparecer { to { opacity: 1 } }

  .sub { font: 400 22px ${FONTE.sans}; fill: ${COR.texto}; opacity: 0; animation: subir .9s ease 1.9s forwards; }
  .sub .ponto { fill: ${COR.ferrugem}; }
  .sub .forte { font-weight: 700; }
  @keyframes subir { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }

  .chip { opacity: 0; transform-box: fill-box; transform-origin: center; animation: pop .5s cubic-bezier(.3,1.6,.5,1) forwards; }
  .chip-txt { font: 700 13px ${FONTE.mono}; fill: ${COR.texto}; text-anchor: middle; }
  @keyframes pop { from { opacity: 0; transform: scale(.6) } to { opacity: 1; transform: scale(1) } }

  .orbita { opacity: 0; animation: aparecer 1.2s ease forwards; }
  .sabonete { transform-box: fill-box; transform-origin: center; animation: boiar 5s ease-in-out infinite; }
  @keyframes boiar { 0%,100% { transform: translateY(0) rotate(-5deg) } 50% { transform: translateY(-6px) rotate(3deg) } }
  .bolha { opacity: 0; animation: bolha 4s ease-out infinite; }
  @keyframes bolha { 0% { opacity: 0; transform: translateY(0) } 15% { opacity: 1 } 100% { opacity: 0; transform: translateY(-110px) } }
  .marca { font: 900 30px ${FONTE.sans}; text-anchor: middle; letter-spacing: -1px; }
  .marca-mini { font: 800 7.5px ${FONTE.sans}; text-anchor: middle; letter-spacing: 2px; }

  .cracha { transform-box: fill-box; transform-origin: top center; animation: balancar 4.5s ease-in-out infinite; }
  @keyframes balancar { 0%,100% { transform: rotate(-9deg) } 50% { transform: rotate(-4deg) } }
  .ola { font: 900 17px ${FONTE.sans}; fill: ${COR.texto}; text-anchor: middle; letter-spacing: 1px; }
  .ola-mini { font: 700 8px ${FONTE.sans}; fill: ${COR.texto}; text-anchor: middle; letter-spacing: 1px; }
  .bob { font: 700 30px 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Marker Felt', cursive; fill: ${T}; text-anchor: middle; }

  .visor { font: 700 8.5px ${FONTE.mono}; fill: ${T}; text-anchor: middle; letter-spacing: .5px; }
  .led { animation: led 1.1s steps(1) infinite; }
  @keyframes led { 0% { fill: #FF3B2A } 50% { fill: #5A1A10 } }
  .bip { font: 900 15px ${FONTE.sans}; fill: ${COR.texto}; stroke: ${T}; stroke-width: 4; stroke-linejoin: round; paint-order: stroke; opacity: 0; animation: bip 1.1s steps(1) infinite; }
  @keyframes bip { 0% { opacity: 1 } 35% { opacity: 0 } }

  .regra { font: 600 10px ${FONTE.mono}; fill: ${T}; opacity: .7; text-anchor: end; }
</style>

${m.sombra}
<g clip-path="url(#cab-clip)">
  ${m.fundo}
  <g>
    ${textura}
  </g>
  ${meioTom({ cx: 0, cy: H, raio: 300, passo: 11, rmax: 4.2, cor: COR.texto, opacidade: 0.13, area: [0, 40, 420, H] })}
  <g>
    ${poeira}
  </g>

  <g class="placa">
    <polygon points="${placa}" fill="${COR.ferrugem}"/>
    <g clip-path="url(#placa-clip)">
      <g class="raios" fill="${COR.ferrugemEscuro}">${raios}</g>
      ${meioTom({ cx: W, cy: H, raio: 330, passo: 12, rmax: 5, cor: T, opacidade: 0.4, area: [520, 0, W, H] })}
    </g>
    <line x1="610" y1="0" x2="520" y2="${H}" stroke="${T}" stroke-width="5"/>
    <line x1="598" y1="0" x2="508" y2="${H}" stroke="${COR.texto}" stroke-width="2"/>
  </g>

  <text class="tag" x="64" y="88" clip-path="url(#tag-clip)"><tspan class="sinal">&lt;</tspan>bem-vindo ao clube<tspan class="sinal"> /&gt;</tspan></text>

  <text class="nome glitch" x="60" y="168" fill="${COR.ferrugem}">Iker Brandão</text>
  <text class="nome glitch g2" x="60" y="168" fill="${COR.mapa}">Iker Brandão</text>
  <text class="nome nome-sombra" x="65" y="173">Iker Brandão</text>
  <text class="nome nome-traco" x="60" y="168">Iker Brandão</text>
  <text class="nome nome-cheio" x="60" y="168">Iker Brandão</text>

  <text class="sub" x="64" y="210"><tspan class="forte">Desenvolvedor Full-Stack</tspan><tspan class="ponto"> ◆ </tspan>Criador de Produtos</text>

  ${chipsSvg}

  <!-- Crachá "OLÁ, meu nome é Rek1!" (no clube, ninguém usa o nome verdadeiro). -->
  <g class="cracha">
    <rect x="574" y="22" width="118" height="80" rx="7" fill="${T}" transform="translate(4 4)"/>
    <rect x="574" y="22" width="118" height="80" rx="7" fill="${COR.texto}" stroke="${T}" stroke-width="2.5"/>
    <path d="M574,29 a7,7 0 0 1 7,-7 h104 a7,7 0 0 1 7,7 v22 h-118 z" fill="${COR.mapa}" stroke="${T}" stroke-width="2.5"/>
    <text class="ola" x="633" y="40">OLÁ</text>
    <text class="ola-mini" x="633" y="49">MEU NOME É</text>
    <text class="bob" x="633" y="88" transform="rotate(-4 633 80)">Rek1!</text>
  </g>

  <!-- Bomba C4 com o código clássico no visor, bipando. -->
  <g class="bomba" transform="rotate(-10 612 266)">
    <rect x="564" y="248" width="104" height="44" rx="6" fill="${T}" transform="translate(4 4)"/>
    <rect x="564" y="248" width="104" height="44" rx="6" fill="${COR.areia}" stroke="${T}" stroke-width="2.5"/>
    <line x1="598" y1="248" x2="598" y2="292" stroke="${T}" stroke-width="2"/>
    <line x1="633" y1="248" x2="633" y2="292" stroke="${T}" stroke-width="2"/>
    <rect x="571" y="246" width="9" height="48" fill="#3B362D" stroke="${T}" stroke-width="2"/>
    <rect x="651" y="246" width="9" height="48" fill="#3B362D" stroke="${T}" stroke-width="2"/>
    <path d="M590,250 C584,232 566,236 568,222" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    <path d="M590,250 C584,232 566,236 568,222" fill="none" stroke="#F2C46B" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M642,250 C650,232 668,238 664,222" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    <path d="M642,250 C650,232 668,238 664,222" fill="none" stroke="${COR.camisa}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="586" y="238" width="62" height="40" rx="4" fill="#2F332B" stroke="${T}" stroke-width="2.5"/>
    <rect x="591" y="243" width="44" height="12" rx="2" fill="${COR.mapa}" stroke="${T}" stroke-width="1.5"/>
    <text class="visor" x="613" y="252.5">7355608</text>
    <circle class="led" cx="642" cy="249" r="3.6" stroke="${T}" stroke-width="1.5"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${592 + (i % 4) * 11}" y="${260 + Math.floor(i / 4) * 8}" width="8" height="5.5" rx="1" fill="${COR.texto}" stroke="${T}" stroke-width="1"/>`).join('')}
  </g>
  <text class="bip" x="680" y="236" transform="rotate(-14 680 236)">BIP!</text>

  <g>
    ${orbitas}
    ${bolhas}
    <g class="sabonete">
      <rect x="${OX - 50}" y="${OY - 28}" width="108" height="68" rx="24" fill="${T}"/>
      <rect x="${OX - 54}" y="${OY - 34}" width="108" height="68" rx="24" fill="${COR.sabao}" stroke="${T}" stroke-width="3"/>
      <rect x="${OX - 45}" y="${OY - 25}" width="90" height="50" rx="17" fill="none" stroke="${T}" stroke-opacity="0.35" stroke-width="1.5"/>
      <text class="marca" x="${OX}" y="${OY + 8}" fill="${T}">IB</text>
      <text class="marca-mini" x="${OX}" y="${OY + 19}" fill="${T}">PAPER STREET</text>
      <path d="M${OX - 40},${OY - 16} q6,-10 20,-11" fill="none" stroke="${COR.texto}" stroke-width="4" stroke-linecap="round"/>
    </g>
  </g>

  <text class="regra" x="${W - 24}" y="${H - 18}">regra nº 1: você não fala sobre o clube</text>

  <g class="subliminar">
    <rect width="${W}" height="${H}" fill="${COR.fundo1}" fill-opacity="0.72"/>
    <text class="sub-txt" x="${W / 2}" y="${H / 2 + 16}" transform="rotate(-3 ${W / 2} ${H / 2})">VOCÊ NÃO É O SEU CÓDIGO</text>
  </g>

  <rect class="grao" width="${W}" height="${H}" filter="url(#grao)"/>
  <rect class="tremor" width="${W}" height="${H}" fill="${COR.texto}"/>
  <g>
    ${riscos}
  </g>
  <circle class="queimado" cx="${W - 58}" cy="52" r="15" fill="url(#queimado)"/>
</g>
${m.borda}`;

  return svg(W, H, corpo, 'Iker Brandão — Desenvolvedor Full-Stack e Criador de Produtos');
}

/* ------------------------------------------------------------------ */
/* Terminal "sobre mim"                                                */
/* ------------------------------------------------------------------ */
function terminal() {
  const W = 1000;
  const FS = 17;
  const CW = 10.2; // largura fixa por caractere (forçada com textLength)
  const X0 = 32;
  const Y0 = 92;
  const LH = 30;
  const VEL = 0.045; // segundos por tecla

  // Cada passo: comando digitado + saídas que aparecem depois.
  const roteiro = [
    { cmd: 'whoami', saida: [[{ t: 'Iker Brandão', c: COR.texto, b: 1 }, { t: ' — desenvolvedor full-stack autodidata', c: COR.suave }]] },
    {
      cmd: 'cat sobre.txt',
      saida: [
        [{ t: 'Construo produtos reais do zero: da ideia à produção.', c: COR.suave }],
        [{ t: 'Gosto de unir código, design e automação para resolver problemas.', c: COR.suave }],
      ],
    },
    {
      cmd: 'ls -a ./foco',
      saida: [
        [
          { t: 'saas/', c: COR.mapa, b: 1 },
          { t: '    ' },
          { t: 'mobile/', c: COR.camisa, b: 1 },
          { t: '    ' },
          { t: 'web/', c: COR.oliva, b: 1 },
          { t: '    ' },
          { t: 'automacao/', c: COR.sabao, b: 1 },
          { t: '    ' },
          { t: 'arquitetura/', c: COR.areia, b: 1 },
          { t: '    ' },
          { t: '.projeto_mayhem/', c: COR.ferrugem, b: 1 },
        ],
      ],
    },
    {
      cmd: 'cat regras.txt',
      saida: [
        [{ t: '1ª regra:', c: COR.ferrugem, b: 1 }, { t: ' você não fala sobre o clube do código.', c: COR.suave }],
        [{ t: '2ª regra:', c: COR.ferrugem, b: 1 }, { t: ' você ', c: COR.suave }, { t: 'NÃO', c: COR.texto, b: 1 }, { t: ' fala sobre o clube do código.', c: COR.suave }],
        [{ t: '3ª regra:', c: COR.ferrugem, b: 1 }, { t: ' se o build quebrar, a luta acabou.', c: COR.suave }],
        [{ t: '8ª regra:', c: COR.ferrugem, b: 1 }, { t: ' se é sua primeira noite no clube, você faz deploy.', c: COR.suave }],
      ],
    },
    { cmd: 'echo $LEMA', saida: [[{ t: '"Sempre entregando, sempre aprendendo."', c: COR.areia }]] },
  ];

  const linhas = roteiro.reduce((n, p) => n + 1 + p.saida.length, 1);
  const H = Y0 + (linhas - 1) * LH + 42;

  const PROMPT = [
    { t: 'iker', c: COR.mapa },
    { t: '@', c: COR.apagado },
    { t: 'paperstreet', c: COR.ferrugem },
    { t: ' ~ ', c: COR.apagado },
    { t: '$', c: COR.camisa },
  ];
  const promptLen = PROMPT.reduce((n, p) => n + p.t.length, 0);

  const texto = (x, y, partes, cls = '') => {
    const n = partes.reduce((s, p) => s + [...p.t].length, 0);
    const spans = partes
      .map((p) => `<tspan${p.c ? ` fill="${p.c}"` : ''}${p.b ? ' font-weight="700"' : ''}>${esc(p.t)}</tspan>`)
      .join('');
    return `<text x="${x}" y="${y}" textLength="${(n * CW).toFixed(1)}" lengthAdjust="spacing"${cls ? ` class="${cls}"` : ''} xml:space="preserve">${spans}</text>`;
  };

  let t = 0.6;
  let y = Y0;
  const el = [];

  for (const passo of roteiro) {
    const n = passo.cmd.length;
    const xCmd = X0 + (promptLen + 1) * CW;
    const dur = n * VEL;
    el.push(`<g class="surgir" style="animation-delay:${t.toFixed(2)}s">${texto(X0, y, PROMPT)}</g>`);
    el.push(texto(xCmd, y, [{ t: passo.cmd, c: COR.texto }]));
    el.push(
      `<g class="digitar" style="--d:${(n * CW).toFixed(1)}px;animation:digitar ${dur.toFixed(2)}s steps(${n}) ${(t + 0.35).toFixed(2)}s both">` +
        `<rect x="${xCmd - 1}" y="${y - 16}" width="${(n * CW + 12).toFixed(1)}" height="22" fill="${COR.painel}"/>` +
        `<rect class="cursor-dig" x="${xCmd}" y="${y - 15}" width="${CW - 1}" height="20" fill="${COR.mapa}" style="animation:ativo ${(dur + 0.25).toFixed(2)}s linear ${(t + 0.35).toFixed(2)}s"/>` +
        `</g>`,
    );
    t += 0.35 + dur + 0.3;
    y += LH;
    for (const s of passo.saida) {
      el.push(`<g class="surgir" style="animation-delay:${t.toFixed(2)}s">${texto(X0 + 2 * CW, y, s)}</g>`);
      t += 0.12;
      y += LH;
    }
    t += 0.35;
  }

  // Linha final com cursor piscando para sempre.
  const xCur = X0 + (promptLen + 1) * CW;
  el.push(`<g class="surgir" style="animation-delay:${t.toFixed(2)}s">${texto(X0, y, PROMPT)}
    <rect class="cursor" x="${xCur}" y="${y - 15}" width="${CW - 1}" height="20" fill="${COR.mapa}" style="animation-delay:${t.toFixed(2)}s"/></g>`);

  const m = moldura(W, H, 'ter');
  const corpo = `
<defs>${m.defs}</defs>
<style>
  text { font: 400 ${FS}px ${FONTE.mono}; fill: ${COR.texto}; }
  .titulo { font-size: 13px; fill: ${COR.apagado}; text-anchor: middle; }
  .surgir { animation: surgir .3s ease both; }
  @keyframes surgir { from { opacity: 0 } to { opacity: 1 } }
  @keyframes digitar { from { transform: translateX(0) } to { transform: translateX(var(--d)) } }
  .cursor-dig { opacity: 0; }
  @keyframes ativo { from, to { opacity: 1 } }
  .cursor { animation: piscar 1.05s steps(1) infinite; }
  @keyframes piscar { 0% { opacity: 1 } 50% { opacity: 0 } }
</style>
${m.sombra}
<g clip-path="url(#ter-clip)">
  <rect width="${W}" height="${H}" fill="${COR.painel}"/>
  <rect width="${W}" height="44" fill="#FFFFFF" fill-opacity="0.03"/>
  <line x1="0" y1="44" x2="${W}" y2="44" stroke="${COR.borda}"/>
  <circle cx="26" cy="22" r="6.5" fill="${COR.ferrugem}"/>
  <circle cx="48" cy="22" r="6.5" fill="${COR.areia}"/>
  <circle cx="70" cy="22" r="6.5" fill="${COR.mapa}"/>
  <text class="titulo" x="${W / 2}" y="27">iker@paperstreet: ~/clube — zsh</text>
  ${el.join('\n  ')}
</g>
${m.borda}`;

  return svg(W, H, corpo, 'Terminal: sobre Iker Brandão');
}

/* ------------------------------------------------------------------ */
/* Títulos de seção                                                    */
/* ------------------------------------------------------------------ */
function titulo(numero, nome) {
  const W = 1000;
  const H = 104;
  const FS = 28;
  const rotulo = nome.toLocaleUpperCase('pt-BR');
  const largura = [...rotulo].length * FS * 0.7;
  const meio = W / 2;
  const bw = largura + 60;
  const bx = meio - bw / 2;
  const by = 40;
  const bh = 50;
  const ini = bw / 2 + 28;
  const fim = 300;
  const T = COR.tinta;

  // Faixa de pôster carimbada no centro, com sombra dura e linhas tracejadas dos lados.
  const corpo = `
<style>
  .num { font: 700 13px ${FONTE.mono}; fill: ${COR.ferrugem}; text-anchor: middle; letter-spacing: 3px; opacity: 0; animation: surgir .6s ease .1s forwards; }
  .faixa { transform-box: fill-box; transform-origin: center; animation: carimbo .55s cubic-bezier(.2,1.5,.4,1) .2s both; }
  .tit { font: 900 ${FS}px ${FONTE.sans}; fill: ${COR.texto}; text-anchor: middle; letter-spacing: 1px; }
  .linha { transform-box: fill-box; animation: crescer 1s cubic-bezier(.6,0,.2,1) .6s both; }
  .linha.e { transform-origin: right center; }
  .linha.d { transform-origin: left center; }
  .gema { opacity: 0; animation: surgir .5s ease .9s forwards, brilho 2.4s ease-in-out 1.5s infinite; }
  .faisca { animation: correr 3.2s ease-in-out 1.4s infinite; opacity: 0; }
  @keyframes surgir { to { opacity: 1 } }
  @keyframes carimbo { from { opacity: 0; transform: rotate(-2deg) scale(1.7) } to { opacity: 1; transform: rotate(-2deg) scale(1) } }
  @keyframes crescer { from { transform: scaleX(0) } to { transform: scaleX(1) } }
  @keyframes brilho { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
  @keyframes correr {
    0% { transform: translateX(0); opacity: 0 }
    15% { opacity: 1 }
    70% { opacity: 0 }
    100% { transform: translateX(var(--dx)); opacity: 0 }
  }
</style>
<text class="num" x="${meio}" y="22">${esc(numero)}</text>
<rect class="linha e" x="${meio - ini - fim}" y="63.5" width="${fim}" height="3" fill="${COR.ferrugem}" mask="url(#tracos)"/>
<rect class="linha d" x="${meio + ini}" y="63.5" width="${fim}" height="3" fill="${COR.mapa}" mask="url(#tracos)"/>
<mask id="tracos"><rect width="${W}" height="${H}" fill="url(#padrao-tracos)"/></mask>
<defs><pattern id="padrao-tracos" width="14" height="${H}" patternUnits="userSpaceOnUse"><rect width="9" height="${H}" fill="#FFFFFF"/></pattern></defs>
<polygon class="gema" points="${meio - ini - 7},65 ${meio - ini},58 ${meio - ini + 7},65 ${meio - ini},72" fill="${COR.ferrugem}" stroke="${T}" stroke-width="1.5"/>
<polygon class="gema" points="${meio + ini - 7},65 ${meio + ini},58 ${meio + ini + 7},65 ${meio + ini},72" fill="${COR.mapa}" stroke="${T}" stroke-width="1.5"/>
<circle class="faisca" style="--dx:-${fim - 20}px" cx="${meio - ini - 12}" cy="65" r="3" fill="${COR.ferrugem}"/>
<circle class="faisca" style="--dx:${fim - 20}px" cx="${meio + ini + 12}" cy="65" r="3" fill="${COR.mapa}"/>
<g class="faixa">
  <rect x="${bx + 6}" y="${by + 6}" width="${bw}" height="${bh}" rx="4" fill="${COR.mapa}" stroke="${T}" stroke-width="2.5"/>
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="${COR.ferrugem}" stroke="${T}" stroke-width="2.5"/>
  ${meioTom({ cx: bx + bw, cy: by + bh, raio: 90, passo: 7, rmax: 2.4, cor: T, opacidade: 0.35, area: [bx + bw - 90, by + 2, bx + bw - 2, by + bh - 2] })}
  <text class="tit" x="${meio}" y="${by + 35}" textLength="${largura.toFixed(1)}" lengthAdjust="spacingAndGlyphs" stroke="${T}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${esc(rotulo)}</text>
</g>`;

  return svg(W, H, corpo, `${numero} ${nome}`);
}

/* ------------------------------------------------------------------ */
/* Tecnologias                                                         */
/* ------------------------------------------------------------------ */
function icone(arquivo, x, y, tam) {
  const bruto = readFileSync(join(SAIDA, 'icones', `${arquivo}.svg`), 'utf8').trim();
  const interior = bruto.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const vb = bruto.match(/viewBox="([^"]+)"/)[1];
  return `<svg x="${x}" y="${y}" width="${tam}" height="${tam}" viewBox="${vb}">${interior}</svg>`;
}

function tecnologias() {
  const W = 1000;
  const PAD = 32;
  const ROW = 92;
  const TOP = 24;
  const TAM = 58;
  const GAP = 16;

  const grupos = [
    { nome: 'Front-end', desc: 'Interfaces rápidas, responsivas e bonitas', cor: COR.mapa, icones: [['React-Dark', 'React'], ['JavaScript', 'JavaScript'], ['TailwindCSS-Dark', 'Tailwind'], ['Vite-Dark', 'Vite']] },
    { nome: 'Back-end', desc: 'APIs, autenticação e dados em tempo real', cor: COR.oliva, icones: [['NodeJS-Dark', 'Node.js'], ['Firebase-Dark', 'Firebase']] },
    { nome: 'Mobile', desc: 'Apps multiplataforma com uma única base', cor: COR.camisa, icones: [['Flutter-Dark', 'Flutter'], ['Dart-Dark', 'Dart']] },
    { nome: 'Ferramentas', desc: 'Versionamento e trabalho em equipe', cor: COR.ferrugem, icones: [['Git', 'Git'], ['Github-Dark', 'GitHub']] },
  ];

  const H = TOP * 2 + grupos.length * ROW - 8;
  const m = moldura(W, H, 'tec');
  let k = 0;

  const linhas = grupos
    .map((g, i) => {
      const y = TOP + i * ROW;
      const meioY = y + ROW / 2 - 4;
      const larguraIcones = g.icones.length * TAM + (g.icones.length - 1) * GAP;
      const xIcones = W - PAD - larguraIcones;
      const icones = g.icones
        .map(([arq, nome], j) => {
          const x = xIcones + j * (TAM + GAP);
          const atraso = 0.35 + k++ * 0.09;
          return `<g class="pop" style="animation-delay:${atraso.toFixed(2)}s"><g class="boia" style="animation-delay:${(k * 0.37).toFixed(2)}s">
      <title>${esc(nome)}</title>
      ${icone(arq, x, meioY - TAM / 2, TAM)}
    </g></g>`;
        })
        .join('\n    ');
      const separador =
        i < grupos.length - 1
          ? `<line x1="${PAD}" y1="${y + ROW - 4}" x2="${W - PAD}" y2="${y + ROW - 4}" stroke="${COR.borda}" stroke-opacity="0.6"/>`
          : '';
      const xGuia = PAD + 360;
      return `<g class="linha" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s">
    <rect x="${PAD}" y="${meioY - 18}" width="4" height="36" rx="2" fill="${g.cor}"/>
    <text class="cat" x="${PAD + 18}" y="${meioY - 2}">${esc(g.nome)}</text>
    <text class="desc" x="${PAD + 18}" y="${meioY + 20}">${esc(g.desc)}</text>
    <line class="guia" x1="${xGuia}" y1="${meioY}" x2="${xIcones - 24}" y2="${meioY}" stroke="${g.cor}" stroke-opacity="0.45" stroke-dasharray="2 7" stroke-linecap="round"/>
    <circle cx="${xIcones - 16}" cy="${meioY}" r="3" fill="${g.cor}"/>
  </g>
  ${separador}
    ${icones}`;
    })
    .join('\n  ');

  const corpo = `
<defs>${m.defs}</defs>
<style>
  .cat { font: 700 20px ${FONTE.sans}; fill: ${COR.texto}; }
  .desc { font: 400 14px ${FONTE.sans}; fill: ${COR.suave}; }
  .linha { opacity: 0; animation: entrar .7s ease forwards; }
  .guia { animation: fluxo 1.4s linear infinite; }
  .pop { opacity: 0; transform-box: fill-box; transform-origin: center; animation: pop .55s cubic-bezier(.3,1.6,.5,1) forwards; }
  .boia { animation: boiar 4s ease-in-out infinite; }
  @keyframes entrar { from { opacity: 0; transform: translateX(-14px) } to { opacity: 1; transform: none } }
  @keyframes fluxo { to { stroke-dashoffset: -18 } }
  @keyframes pop { from { opacity: 0; transform: scale(.4) } to { opacity: 1; transform: scale(1) } }
  @keyframes boiar { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
</style>
${m.sombra}
<g clip-path="url(#tec-clip)">
  ${m.fundo}
  ${linhas}
</g>
${m.borda}`;

  return svg(W, H, corpo, 'Tecnologias: React, JavaScript, Tailwind, Vite, Node.js, Firebase, Flutter, Dart, Git e GitHub');
}

/* ------------------------------------------------------------------ */
/* Rodapé                                                              */
/* ------------------------------------------------------------------ */
function rodape() {
  const W = 1000;
  const H = 150;

  const onda = (base, amp, periodo, fase) => {
    const pts = [];
    for (let x = 0; x <= W * 2; x += 10) {
      const y = base + amp * Math.sin(((x + fase) / periodo) * Math.PI * 2);
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return `M0,${H} L${pts.join(' L')} L${W * 2},${H} Z`;
  };

  const corpo = `
<defs>
</defs>
<style>
  .onda { animation: mar 14s linear infinite; }
  .onda.b { animation-duration: 10s; animation-direction: reverse; }
  .onda.c { animation-duration: 7s; }
  @keyframes mar { to { transform: translateX(-${W / 2}px) } }
  .fim { font: 700 15px ${FONTE.mono}; fill: ${COR.ferrugem}; text-anchor: middle; opacity: 0; animation: surgir 1.2s ease .3s forwards; }
  .fim .c { fill: ${COR.mapa}; }
  @keyframes surgir { to { opacity: 1 } }
</style>
<text class="fim" x="${W / 2}" y="34"><tspan class="c">//</tspan> obrigado pela visita <tspan class="c">✦</tspan> onde está minha mente?</text>
<path class="onda" d="${onda(92, 10, 500, 0)}" fill="${COR.mapa}" stroke="${COR.tinta}" stroke-width="2.5"/>
<path class="onda b" d="${onda(104, 12, 500, 160)}" fill="${COR.texto}" stroke="${COR.tinta}" stroke-width="2.5"/>
<path class="onda c" d="${onda(118, 8, 250, 60)}" fill="${COR.ferrugem}" stroke="${COR.tinta}" stroke-width="2.5"/>`;

  return svg(W, H, corpo, 'Obrigado pela visita');
}

salvar('cabecalho.svg', cabecalho());
salvar('terminal.svg', terminal());
salvar('titulo-sobre.svg', titulo('REGRA Nº 1 · QUEM SOU', 'Sobre mim'));
salvar('titulo-tecnologias.svg', titulo('REGRA Nº 2 · FERRAMENTAS', 'Tecnologias'));
salvar('titulo-numeros.svg', titulo('REGRA Nº 3 · ATIVIDADE', 'Em números'));
salvar('titulo-contribuicoes.svg', titulo('REGRA Nº 4 · DIA A DIA', 'Contribuições'));
salvar('titulo-contato.svg', titulo('REGRA Nº 5 · BORA CONVERSAR', 'Contato'));
salvar('tecnologias.svg', tecnologias());
salvar('rodape.svg', rodape());
