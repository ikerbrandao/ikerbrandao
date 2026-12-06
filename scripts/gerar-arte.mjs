// Gera as artes estáticas (animadas) do perfil em assets/.
// Uso: node scripts/gerar-arte.mjs
//
// Todas as animações são CSS/SMIL puros dentro do SVG — sem JavaScript e sem
// serviços externos — por isso funcionam no GitHub e nunca "caem".

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COR, FONTE, esc, moldura, svg } from './tema.mjs';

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

  const estrelas = Array.from({ length: 46 }, (_, i) => {
    const x = (rnd() * W).toFixed(1);
    const y = (rnd() * H).toFixed(1);
    const r = (0.6 + rnd() * 1.3).toFixed(2);
    const d = (rnd() * 5).toFixed(2);
    const t = (2.5 + rnd() * 3).toFixed(2);
    return `<circle class="estrela" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${d}s;animation-duration:${t}s"/>`;
  }).join('\n    ');

  const chips = ['React', 'Node.js', 'Flutter', 'Firebase', 'SaaS'];
  let cx = 64;
  const chipsSvg = chips
    .map((nome, i) => {
      const w = nome.length * 8.6 + 30;
      const g = `<g class="chip" style="animation-delay:${2.3 + i * 0.12}s">
      <rect x="${cx}" y="236" width="${w.toFixed(1)}" height="30" rx="15" fill="${COR.roxo}" fill-opacity="0.14" stroke="${i % 2 ? COR.ciano : COR.roxo}" stroke-opacity="0.65"/>
      <text x="${(cx + w / 2).toFixed(1)}" y="256" class="chip-txt">${esc(nome)}</text>
    </g>`;
      cx += w + 10;
      return g;
    })
    .join('\n    ');

  // Átomo/órbitas à direita: o "construtor" no centro e as tecnologias girando.
  const OX = 832;
  const OY = 160;
  const orbitas = [
    { rx: 138, ry: 46, rot: -24, cor: COR.ciano, dur: 7 },
    { rx: 138, ry: 46, rot: 36, cor: COR.violeta, dur: 9 },
    { rx: 138, ry: 46, rot: 96, cor: COR.rosa, dur: 11 },
  ]
    .map((o, i) => {
      const caminho = `M ${OX - o.rx} ${OY} a ${o.rx} ${o.ry} 0 1 0 ${2 * o.rx} 0 a ${o.rx} ${o.ry} 0 1 0 ${-2 * o.rx} 0`;
      return `<g transform="rotate(${o.rot} ${OX} ${OY})" class="orbita" style="animation-delay:${1 + i * 0.25}s">
      <path d="${caminho}" fill="none" stroke="${o.cor}" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="3 6"/>
      <circle r="9" fill="${o.cor}" fill-opacity="0.25">
        <animateMotion dur="${o.dur}s" repeatCount="indefinite" path="${caminho}"/>
      </circle>
      <circle r="4.5" fill="${o.cor}">
        <animateMotion dur="${o.dur}s" repeatCount="indefinite" path="${caminho}"/>
      </circle>
    </g>`;
    })
    .join('\n    ');

  const corpo = `
<defs>${m.defs}
  <linearGradient id="nome-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="520" y2="0" spreadMethod="reflect">
    <stop offset="0" stop-color="${COR.ciano}"/>
    <stop offset="0.5" stop-color="#B9B2FF"/>
    <stop offset="1" stop-color="${COR.violeta}"/>
    <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="1040 0" dur="8s" repeatCount="indefinite"/>
  </linearGradient>
  <radialGradient id="blob-roxo"><stop offset="0" stop-color="${COR.roxo}" stop-opacity="0.55"/><stop offset="1" stop-color="${COR.roxo}" stop-opacity="0"/></radialGradient>
  <radialGradient id="blob-ciano"><stop offset="0" stop-color="${COR.ciano}" stop-opacity="0.32"/><stop offset="1" stop-color="${COR.ciano}" stop-opacity="0"/></radialGradient>
  <radialGradient id="blob-rosa"><stop offset="0" stop-color="${COR.violeta}" stop-opacity="0.38"/><stop offset="1" stop-color="${COR.violeta}" stop-opacity="0"/></radialGradient>
  <radialGradient id="nucleo" cx="0.35" cy="0.3">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset="0.25" stop-color="${COR.ciano}"/>
    <stop offset="1" stop-color="${COR.roxo}"/>
  </radialGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="${COR.ciano}" stop-opacity="0.55"/><stop offset="1" stop-color="${COR.ciano}" stop-opacity="0"/></radialGradient>
  <pattern id="grade" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="#FFFFFF" stroke-opacity="0.06"/>
  </pattern>
  <radialGradient id="grade-fade" cx="0.5" cy="0.55" r="0.65">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset="1" stop-color="#000000"/>
  </radialGradient>
  <mask id="grade-mask"><rect width="${W}" height="${H}" fill="url(#grade-fade)"/></mask>
  <linearGradient id="meteoro" x1="0" x2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
    <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.9"/>
  </linearGradient>
  <clipPath id="tag-clip"><rect x="60" y="66" width="0" height="30"><animate attributeName="width" values="0;0;260" keyTimes="0;0.35;1" dur="1.6s" fill="freeze"/></rect></clipPath>
</defs>
<style>
  .estrela { fill: #FFFFFF; opacity: .15; animation: piscar 4s ease-in-out infinite; }
  @keyframes piscar { 0%,100% { opacity: .12 } 50% { opacity: .85 } }

  .blob { animation: flutuar 18s ease-in-out infinite; }
  .blob.b2 { animation-duration: 22s; animation-direction: reverse; }
  .blob.b3 { animation-duration: 26s; }
  @keyframes flutuar {
    0%,100% { transform: translate(0,0) }
    33% { transform: translate(90px,30px) }
    66% { transform: translate(-60px,-20px) }
  }

  .meteoro { animation: meteoro 9s linear infinite 3s; opacity: 0; }
  @keyframes meteoro {
    0% { transform: translate(-200px,-60px); opacity: 0 }
    2% { opacity: 1 }
    10% { transform: translate(700px,200px); opacity: 0 }
    100% { transform: translate(700px,200px); opacity: 0 }
  }

  .tag { font: 500 16px ${FONTE.mono}; fill: ${COR.ciano}; }
  .tag .sinal { fill: ${COR.apagado}; }

  .nome { font: 800 72px ${FONTE.sans}; letter-spacing: -1px; }
  .nome-traco { fill: none; stroke: url(#nome-grad); stroke-width: 1.6; stroke-dasharray: 900; stroke-dashoffset: 900;
    animation: desenhar 2.2s cubic-bezier(.6,0,.3,1) .4s forwards, sumir .8s ease 2.2s forwards; }
  .nome-cheio { fill: url(#nome-grad); opacity: 0; animation: aparecer 1s ease 1.6s forwards; }
  @keyframes desenhar { to { stroke-dashoffset: 0 } }
  @keyframes sumir { to { opacity: 0 } }
  @keyframes aparecer { to { opacity: 1 } }

  .sub { font: 400 22px ${FONTE.sans}; fill: ${COR.texto}; opacity: 0; animation: subir .9s ease 1.9s forwards; }
  .sub .ponto { fill: ${COR.ciano}; }
  .sub .forte { font-weight: 600; }
  @keyframes subir { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }

  .chip { opacity: 0; transform-box: fill-box; transform-origin: center; animation: pop .5s cubic-bezier(.3,1.6,.5,1) forwards; }
  .chip-txt { font: 600 13px ${FONTE.mono}; fill: ${COR.texto}; text-anchor: middle; }
  @keyframes pop { from { opacity: 0; transform: scale(.6) } to { opacity: 1; transform: scale(1) } }

  .orbita { opacity: 0; animation: aparecer 1.2s ease forwards; }
  .nucleo { transform-box: fill-box; transform-origin: center; animation: pulsar 3.2s ease-in-out infinite; }
  .halo { transform-box: fill-box; transform-origin: center; animation: halo 3.2s ease-out infinite; }
  @keyframes pulsar { 0%,100% { transform: scale(1) } 50% { transform: scale(1.06) } }
  @keyframes halo { 0% { transform: scale(.6); opacity: .9 } 100% { transform: scale(1.9); opacity: 0 } }
  .mono-ib { font: 800 26px ${FONTE.sans}; fill: #0B0A1F; text-anchor: middle; letter-spacing: -1px; }
</style>

<g clip-path="url(#cab-clip)">
  ${m.fundo}
  <rect width="${W}" height="${H}" fill="url(#grade)" mask="url(#grade-mask)"/>
  <circle class="blob" cx="180" cy="40" r="260" fill="url(#blob-roxo)"/>
  <circle class="blob b2" cx="840" cy="300" r="240" fill="url(#blob-ciano)"/>
  <circle class="blob b3" cx="560" cy="-20" r="200" fill="url(#blob-rosa)"/>
  <g>
    ${estrelas}
  </g>
  <line class="meteoro" x1="0" y1="0" x2="120" y2="34" stroke="url(#meteoro)" stroke-width="1.6" stroke-linecap="round"/>

  <text class="tag" x="64" y="88" clip-path="url(#tag-clip)"><tspan class="sinal">&lt;</tspan>olá, mundo<tspan class="sinal"> /&gt;</tspan></text>

  <text class="nome nome-traco" x="60" y="168">Iker Brandão</text>
  <text class="nome nome-cheio" x="60" y="168">Iker Brandão</text>

  <text class="sub" x="64" y="210"><tspan class="forte">Desenvolvedor Full-Stack</tspan><tspan class="ponto"> ◆ </tspan>Criador de Produtos</text>

  ${chipsSvg}

  <g>
    ${orbitas}
    <circle class="halo" cx="${OX}" cy="${OY}" r="40" fill="url(#halo)"/>
    <g class="nucleo">
      <circle cx="${OX}" cy="${OY}" r="36" fill="url(#nucleo)"/>
      <text class="mono-ib" x="${OX}" y="${OY + 9}">IB</text>
    </g>
  </g>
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
  const VEL = 0.055; // segundos por tecla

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
      cmd: 'ls ./foco',
      saida: [
        [
          { t: 'saas/', c: COR.ciano, b: 1 },
          { t: '      ' },
          { t: 'mobile/', c: COR.violeta, b: 1 },
          { t: '      ' },
          { t: 'web/', c: COR.verde, b: 1 },
          { t: '      ' },
          { t: 'automacao/', c: COR.rosa, b: 1 },
          { t: '      ' },
          { t: 'arquitetura/', c: '#FFC857', b: 1 },
        ],
      ],
    },
    { cmd: 'echo $LEMA', saida: [[{ t: '"Sempre entregando, sempre aprendendo."', c: COR.verde }]] },
  ];

  const linhas = roteiro.reduce((n, p) => n + 1 + p.saida.length, 1);
  const H = Y0 + (linhas - 1) * LH + 42;

  const PROMPT = [
    { t: 'iker', c: COR.ciano },
    { t: '@', c: COR.apagado },
    { t: 'brandao', c: COR.roxo },
    { t: ' ~ ', c: COR.apagado },
    { t: '$', c: COR.violeta },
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
        `<rect class="cursor-dig" x="${xCmd}" y="${y - 15}" width="${CW - 1}" height="20" fill="${COR.ciano}" style="animation:ativo ${(dur + 0.25).toFixed(2)}s linear ${(t + 0.35).toFixed(2)}s"/>` +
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
    <rect class="cursor" x="${xCur}" y="${y - 15}" width="${CW - 1}" height="20" fill="${COR.ciano}" style="animation-delay:${t.toFixed(2)}s"/></g>`);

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
<g clip-path="url(#ter-clip)">
  <rect width="${W}" height="${H}" fill="${COR.painel}"/>
  <rect width="${W}" height="44" fill="#FFFFFF" fill-opacity="0.03"/>
  <line x1="0" y1="44" x2="${W}" y2="44" stroke="${COR.borda}"/>
  <circle cx="26" cy="22" r="6.5" fill="#FF5F57"/>
  <circle cx="48" cy="22" r="6.5" fill="#FEBC2E"/>
  <circle cx="70" cy="22" r="6.5" fill="#28C840"/>
  <text class="titulo" x="${W / 2}" y="27">iker@brandao: ~/perfil — zsh</text>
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
  const H = 96;
  const FS = 30;
  const largura = [...nome].length * FS * 0.62;
  const meio = W / 2;
  const ini = largura / 2 + 34;
  const fim = 330;

  const corpo = `
<defs>
  <linearGradient id="tg" gradientUnits="userSpaceOnUse" x1="${meio - largura / 2}" x2="${meio + largura / 2}" spreadMethod="reflect">
    <stop offset="0" stop-color="${COR.ciano}"/>
    <stop offset="0.5" stop-color="#C9C3FF"/>
    <stop offset="1" stop-color="${COR.violeta}"/>
    <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="${(largura * 2).toFixed(0)} 0" dur="6s" repeatCount="indefinite"/>
  </linearGradient>
  <linearGradient id="le" gradientUnits="userSpaceOnUse" x1="${meio - ini}" x2="${meio - fim - ini}">
    <stop offset="0" stop-color="${COR.roxo}"/><stop offset="1" stop-color="${COR.roxo}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="ld" gradientUnits="userSpaceOnUse" x1="${meio + ini}" x2="${meio + fim + ini}">
    <stop offset="0" stop-color="${COR.ciano}"/><stop offset="1" stop-color="${COR.ciano}" stop-opacity="0"/>
  </linearGradient>
</defs>
<style>
  .num { font: 600 13px ${FONTE.mono}; fill: ${COR.ciano}; text-anchor: middle; letter-spacing: 3px; opacity: 0; animation: surgir .8s ease .1s forwards; }
  .tit { font: 800 ${FS}px ${FONTE.sans}; fill: url(#tg); text-anchor: middle; opacity: 0; animation: subir .8s ease .25s forwards; }
  .linha { transform-box: fill-box; animation: crescer 1.1s cubic-bezier(.6,0,.2,1) .4s both; }
  .linha.e { transform-origin: right center; }
  .linha.d { transform-origin: left center; }
  .gema { opacity: 0; animation: surgir .6s ease .9s forwards, brilho 2.4s ease-in-out 1.5s infinite; }
  .faisca { animation: correr 3.2s ease-in-out 1.4s infinite; opacity: 0; }
  @keyframes surgir { to { opacity: 1 } }
  @keyframes subir { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
  @keyframes crescer { from { transform: scaleX(0) } to { transform: scaleX(1) } }
  @keyframes brilho { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
  @keyframes correr {
    0% { transform: translateX(0); opacity: 0 }
    15% { opacity: 1 }
    70% { opacity: 0 }
    100% { transform: translateX(var(--dx)); opacity: 0 }
  }
</style>
<text class="num" x="${meio}" y="24">${esc(numero)}</text>
<text class="tit" x="${meio}" y="66" textLength="${largura.toFixed(1)}" lengthAdjust="spacing">${esc(nome)}</text>
<rect class="linha e" x="${meio - ini - fim}" y="54" width="${fim}" height="1.5" fill="url(#le)"/>
<rect class="linha d" x="${meio + ini}" y="54" width="${fim}" height="1.5" fill="url(#ld)"/>
<polygon class="gema" points="${meio - ini - 6},54.75 ${meio - ini},48.75 ${meio - ini + 6},54.75 ${meio - ini},60.75" fill="${COR.roxo}"/>
<polygon class="gema" points="${meio + ini - 6},54.75 ${meio + ini},48.75 ${meio + ini + 6},54.75 ${meio + ini},60.75" fill="${COR.ciano}"/>
<circle class="faisca" style="--dx:-${fim - 20}px" cx="${meio - ini - 10}" cy="54.75" r="2.5" fill="#FFFFFF"/>
<circle class="faisca" style="--dx:${fim - 20}px" cx="${meio + ini + 10}" cy="54.75" r="2.5" fill="#FFFFFF"/>`;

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
    { nome: 'Front-end', desc: 'Interfaces rápidas, responsivas e bonitas', cor: COR.ciano, icones: [['React-Dark', 'React'], ['JavaScript', 'JavaScript'], ['TailwindCSS-Dark', 'Tailwind'], ['Vite-Dark', 'Vite']] },
    { nome: 'Back-end', desc: 'APIs, autenticação e dados em tempo real', cor: COR.verde, icones: [['NodeJS-Dark', 'Node.js'], ['Firebase-Dark', 'Firebase']] },
    { nome: 'Mobile', desc: 'Apps multiplataforma com uma única base', cor: COR.violeta, icones: [['Flutter-Dark', 'Flutter'], ['Dart-Dark', 'Dart']] },
    { nome: 'Ferramentas', desc: 'Versionamento e trabalho em equipe', cor: COR.rosa, icones: [['Git', 'Git'], ['Github-Dark', 'GitHub']] },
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
  <linearGradient id="o1" x1="0" x2="1"><stop offset="0" stop-color="${COR.roxo}"/><stop offset="1" stop-color="${COR.ciano}"/></linearGradient>
  <linearGradient id="o2" x1="0" x2="1"><stop offset="0" stop-color="${COR.ciano}"/><stop offset="1" stop-color="${COR.violeta}"/></linearGradient>
  <linearGradient id="o3" x1="0" x2="1"><stop offset="0" stop-color="${COR.violeta}"/><stop offset="1" stop-color="${COR.roxo}"/></linearGradient>
</defs>
<style>
  .onda { animation: mar 14s linear infinite; }
  .onda.b { animation-duration: 10s; animation-direction: reverse; }
  .onda.c { animation-duration: 7s; }
  @keyframes mar { to { transform: translateX(-${W / 2}px) } }
  .fim { font: 500 15px ${FONTE.mono}; fill: ${COR.suave}; text-anchor: middle; opacity: 0; animation: surgir 1.2s ease .3s forwards; }
  .fim .c { fill: ${COR.ciano}; }
  @keyframes surgir { to { opacity: 1 } }
</style>
<text class="fim" x="${W / 2}" y="34"><tspan class="c">//</tspan> obrigado pela visita <tspan class="c">✦</tspan> volte sempre</text>
<path class="onda" d="${onda(92, 10, 500, 0)}" fill="url(#o1)" fill-opacity="0.35"/>
<path class="onda b" d="${onda(104, 12, 500, 160)}" fill="url(#o2)" fill-opacity="0.45"/>
<path class="onda c" d="${onda(118, 8, 250, 60)}" fill="url(#o3)" fill-opacity="0.85"/>`;

  return svg(W, H, corpo, 'Obrigado pela visita');
}

salvar('cabecalho.svg', cabecalho());
salvar('terminal.svg', terminal());
salvar('titulo-sobre.svg', titulo('01 / QUEM SOU', 'Sobre mim'));
salvar('titulo-tecnologias.svg', titulo('02 / FERRAMENTAS', 'Tecnologias'));
salvar('titulo-numeros.svg', titulo('03 / ATIVIDADE', 'Em números'));
salvar('titulo-contribuicoes.svg', titulo('04 / DIA A DIA', 'Contribuições'));
salvar('titulo-contato.svg', titulo('05 / BORA CONVERSAR', 'Contato'));
salvar('tecnologias.svg', tecnologias());
salvar('rodape.svg', rodape());
