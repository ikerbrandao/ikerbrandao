// Gera os cartões de estatísticas a partir da API do GitHub.
// Roda no GitHub Actions (ver .github/workflows/perfil.yml) e publica na branch `output`.
//
// Uso:  GITHUB_TOKEN=... node scripts/gerar-estatisticas.mjs <pasta-de-saída>
//       node scripts/gerar-estatisticas.mjs <pasta-de-saída> --exemplo   (dados fictícios, para testar o visual)

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { COR, FONTE, esc, moldura, svg } from './tema.mjs';

const args = process.argv.slice(2);
const SAIDA = args.find((a) => !a.startsWith('--')) ?? 'dist';
const EXEMPLO = args.includes('--exemplo');
const USUARIO = process.env.USUARIO || process.env.GITHUB_REPOSITORY_OWNER || 'ikerbrandao';

// Valores mínimos informados manualmente: a API, com o token do Actions, só enxerga
// dados públicos. O cartão mostra sempre o maior entre a API e estes valores.
const MINIMOS = { estrelas: 4, issues: 22 };

const CONSULTA = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

async function buscar() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Defina GITHUB_TOKEN (ou use --exemplo).');
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'gerador-perfil' },
    body: JSON.stringify({ query: CONSULTA, variables: { login: USUARIO } }),
  });
  const json = await r.json();
  if (!r.ok || json.errors) throw new Error(`Falha na API do GitHub: ${JSON.stringify(json.errors ?? json)}`);
  return json.data.user;
}

function exemplo() {
  const dias = [];
  const hoje = new Date();
  let s = 7;
  for (let i = 364; i >= 0; i--) {
    const d = new Date(hoje);
    d.setUTCDate(d.getUTCDate() - i);
    s = (s * 16807) % 2147483647;
    const c = s % 10 < 3 ? 0 : s % 9;
    dias.push({ date: d.toISOString().slice(0, 10), contributionCount: i < 12 ? 2 + (i % 4) : c });
  }
  const weeks = [];
  for (let i = 0; i < dias.length; i += 7) weeks.push({ contributionDays: dias.slice(i, i + 7) });
  const langs = [['JavaScript', '#f1e05a', 52], ['Dart', '#00B4AB', 21], ['TypeScript', '#3178c6', 11], ['CSS', '#563d7c', 8], ['HTML', '#e34c26', 5], ['Kotlin', '#A97BFF', 3]];
  return {
    followers: { totalCount: 42 },
    repositories: {
      totalCount: 18,
      nodes: [{ stargazerCount: 37, languages: { edges: langs.map(([name, color, size]) => ({ size: size * 1000, node: { name, color } })) } }],
    },
    contributionsCollection: {
      totalCommitContributions: 812,
      totalPullRequestContributions: 64,
      totalIssueContributions: 23,
      totalPullRequestReviewContributions: 15,
      restrictedContributionsCount: 120,
      contributionCalendar: { totalContributions: dias.reduce((n, d) => n + d.contributionCount, 0), weeks },
    },
  };
}

/* ------------------------------------------------------------------ */
/* Cálculos                                                            */
/* ------------------------------------------------------------------ */
function sequencias(dias) {
  let maior = 0;
  let corrida = 0;
  for (const d of dias) {
    corrida = d.contributionCount > 0 ? corrida + 1 : 0;
    maior = Math.max(maior, corrida);
  }
  // A sequência atual não "quebra" só porque hoje ainda não houve contribuição.
  let atual = 0;
  let i = dias.length - 1;
  if (i >= 0 && dias[i].contributionCount === 0) i--;
  for (; i >= 0 && dias[i].contributionCount > 0; i--) atual++;
  return { atual, maior };
}

function linguagens(repos) {
  const soma = new Map();
  for (const r of repos.nodes) {
    for (const e of r.languages.edges) {
      const atual = soma.get(e.node.name) ?? { nome: e.node.name, cor: e.node.color || COR.ferrugem, bytes: 0 };
      atual.bytes += e.size;
      soma.set(e.node.name, atual);
    }
  }
  const lista = [...soma.values()].sort((a, b) => b.bytes - a.bytes);
  const total = lista.reduce((n, l) => n + l.bytes, 0) || 1;
  const top = lista.slice(0, 6).map((l) => ({ ...l, pct: (l.bytes / total) * 100 }));
  const resto = 100 - top.reduce((n, l) => n + l.pct, 0);
  if (lista.length > 6 && resto > 0.05) top.push({ nome: 'Outras', cor: COR.apagado, pct: resto });
  return top;
}

const num = (n) => new Intl.NumberFormat('pt-BR').format(n);

/* ------------------------------------------------------------------ */
/* Cartão: atividade                                                   */
/* ------------------------------------------------------------------ */
function cartaoAtividade(u) {
  const W = 1000;
  const H = 400;
  const m = moldura(W, H, 'est');
  const cc = u.contributionsCollection;
  const dias = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const { atual, maior } = sequencias(dias);
  const estrelas = u.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0);

  const metricas = [
    { rot: 'Contribuições', val: cc.contributionCalendar.totalContributions, cor: COR.mapa },
    { rot: 'Commits', val: cc.totalCommitContributions, cor: COR.camisa },
    { rot: 'Pull requests', val: cc.totalPullRequestContributions, cor: COR.oliva },
    { rot: 'Issues', val: Math.max(cc.totalIssueContributions, MINIMOS.issues), cor: COR.sabao },
    { rot: 'Estrelas recebidas', val: Math.max(estrelas, MINIMOS.estrelas), cor: COR.areia },
    { rot: 'Repositórios públicos', val: u.repositories.totalCount, cor: COR.ferrugem },
  ];

  const TW = 184;
  const TH = 82;
  const GX = 14;
  const GY = 14;
  const X0 = 32;
  const Y0 = 64;
  const blocos = metricas
    .map((mt, i) => {
      const x = X0 + (i % 3) * (TW + GX);
      const y = Y0 + Math.floor(i / 3) * (TH + GY);
      return `<g class="bloco" style="animation-delay:${(0.15 + i * 0.1).toFixed(2)}s">
    <rect x="${x}" y="${y}" width="${TW}" height="${TH}" rx="12" fill="${COR.painel}" stroke="${COR.borda}" stroke-width="1.5"/>
    <rect x="${x}" y="${y + 18}" width="3" height="${TH - 36}" rx="1.5" fill="${mt.cor}"/>
    <text class="valor" x="${x + 20}" y="${y + 42}">${num(mt.val)}</text>
    <text class="rotulo" x="${x + 20}" y="${y + 64}">${esc(mt.rot)}</text>
  </g>`;
    })
    .join('\n  ');

  // Anéis de sequência.
  const anel = (cx, valor, ref, titulo, cor, atraso) => {
    const r = 52;
    const circ = 2 * Math.PI * r;
    const frac = ref > 0 ? Math.min(1, valor / ref) : 0;
    const alvo = circ * (1 - Math.max(frac, valor > 0 ? 0.04 : 0));
    return `<g class="bloco" style="animation-delay:${atraso}s">
    <circle cx="${cx}" cy="140" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="9"/>
    <circle class="arco" cx="${cx}" cy="140" r="${r}" fill="none" stroke="${cor}" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${circ.toFixed(1)}" transform="rotate(-90 ${cx} 140)"
      style="--alvo:${alvo.toFixed(1)}px;animation-delay:${atraso + 0.2}s"/>
    <text class="dias" x="${cx}" y="150">${num(valor)}</text>
    <text class="rotulo meio" x="${cx}" y="216">${esc(titulo)}</text>
    <text class="mini meio" x="${cx}" y="234">${valor === 1 ? 'dia' : 'dias'} seguidos</text>
  </g>`;
  };

  // Gráfico de área das contribuições por semana.
  const semanas = cc.contributionCalendar.weeks.map((w) => w.contributionDays.reduce((n, d) => n + d.contributionCount, 0));
  const GX0 = 32;
  const GX1 = W - 32;
  const GY0 = 292;
  const GY1 = 372;
  const maxS = Math.max(1, ...semanas);
  const pontos = semanas.map((v, i) => [
    GX0 + (i / Math.max(1, semanas.length - 1)) * (GX1 - GX0),
    GY1 - (v / maxS) * (GY1 - GY0),
  ]);
  // Curva suave (Catmull-Rom → Bézier).
  let linha = `M${pontos[0][0].toFixed(1)},${pontos[0][1].toFixed(1)}`;
  for (let i = 0; i < pontos.length - 1; i++) {
    const p0 = pontos[i - 1] ?? pontos[i];
    const p1 = pontos[i];
    const p2 = pontos[i + 1];
    const p3 = pontos[i + 2] ?? p2;
    const lim = (v) => Math.min(GY1, Math.max(GY0, v)); // a curva nunca passa da base nem do topo
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, lim(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, lim(p2[1] - (p3[1] - p1[1]) / 6)];
    linha += ` C${c1.map((v) => v.toFixed(1)).join(',')} ${c2.map((v) => v.toFixed(1)).join(',')} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  const area = `${linha} L${GX1},${GY1} L${GX0},${GY1} Z`;
  const ultimo = pontos[pontos.length - 1];

  const corpo = `
<defs>${m.defs}
  <pattern id="area" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <circle cx="4" cy="4" r="1.6" fill="${COR.mapa}" fill-opacity="0.55"/>
  </pattern>
  <clipPath id="revelar"><rect x="0" y="0" width="0" height="${H}"><animate attributeName="width" from="0" to="${W}" begin="0.8s" dur="2.2s" fill="freeze" calcMode="spline" keySplines=".6 0 .2 1" keyTimes="0;1"/></rect></clipPath>
</defs>
<style>
  .cab { font: 600 13px ${FONTE.mono}; fill: ${COR.suave}; letter-spacing: 1px; }
  .cab .c { fill: ${COR.mapa}; }
  .valor { font: 800 28px ${FONTE.sans}; fill: ${COR.texto}; }
  .rotulo { font: 500 13px ${FONTE.sans}; fill: ${COR.suave}; }
  .mini { font: 400 12px ${FONTE.sans}; fill: ${COR.apagado}; }
  .meio { text-anchor: middle; }
  .dias { font: 800 34px ${FONTE.sans}; fill: ${COR.texto}; text-anchor: middle; }
  .bloco { opacity: 0; animation: subir .7s ease forwards; }
  .arco { animation: encher 1.6s cubic-bezier(.6,0,.2,1) forwards; }
  .ponto { transform-box: fill-box; transform-origin: center; animation: pulso 2s ease-out 3s infinite; opacity: 0; }
  @keyframes subir { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
  @keyframes encher { to { stroke-dashoffset: var(--alvo) } }
  @keyframes pulso { 0% { transform: scale(1); opacity: .9 } 100% { transform: scale(3.2); opacity: 0 } }
</style>
${m.sombra}
<g clip-path="url(#est-clip)">
  ${m.fundo}
  <text class="cab" x="32" y="42"><tspan class="c">//</tspan> RELATÓRIO DO PROJETO MAYHEM · ÚLTIMOS 12 MESES</text>
  ${blocos}
  <line x1="636" y1="64" x2="636" y2="242" stroke="${COR.borda}"/>
  ${anel(730, atual, maior, 'Sequência atual', COR.mapa, 0.5)}
  ${anel(884, maior, maior, 'Maior sequência', COR.camisa, 0.65)}
  <text class="cab" x="32" y="278"><tspan class="c">//</tspan> CONTRIBUIÇÕES POR SEMANA</text>
  <line x1="${GX0}" y1="${GY1}" x2="${GX1}" y2="${GY1}" stroke="${COR.borda}"/>
  <g clip-path="url(#revelar)">
    <path d="${area}" fill="url(#area)"/>
    <path d="${linha}" fill="none" stroke="${COR.ferrugem}" stroke-width="3" stroke-linejoin="round"/>
  </g>
  <circle class="ponto" cx="${ultimo[0].toFixed(1)}" cy="${ultimo[1].toFixed(1)}" r="4" fill="${COR.ferrugem}"/>
  <circle cx="${ultimo[0].toFixed(1)}" cy="${ultimo[1].toFixed(1)}" r="5" fill="${COR.texto}" stroke="${COR.tinta}" stroke-width="2" opacity="0"><animate attributeName="opacity" to="1" begin="2.8s" dur=".3s" fill="freeze"/></circle>
</g>
${m.borda}`;

  return svg(W, H, corpo, `Estatísticas de ${USUARIO} no GitHub`);
}

/* ------------------------------------------------------------------ */
/* Cartão: linguagens                                                  */
/* ------------------------------------------------------------------ */
function cartaoLinguagens(u) {
  const langs = linguagens(u.repositories);
  const W = 1000;
  const linhasLegenda = Math.ceil(langs.length / 2);
  const H = 118 + Math.max(1, linhasLegenda) * 44;
  const m = moldura(W, H, 'lin');

  const BX = 32;
  const BW = W - 64;
  let acc = 0;
  const segmentos = langs
    .map((l, i) => {
      const x = BX + (acc / 100) * BW;
      const w = (l.pct / 100) * BW;
      acc += l.pct;
      return `<rect class="seg" x="${x.toFixed(1)}" y="62" width="${Math.max(w - 2, 1).toFixed(1)}" height="14" fill="${l.cor}" style="animation-delay:${(0.3 + i * 0.12).toFixed(2)}s"/>`;
    })
    .join('\n    ');

  const CW = (W - 64 - 40) / 2;
  const legenda = langs
    .map((l, i) => {
      const x = 32 + (i % 2) * (CW + 40);
      const y = 118 + Math.floor(i / 2) * 44;
      const larg = 200;
      return `<g class="item" style="animation-delay:${(0.6 + i * 0.1).toFixed(2)}s">
    <circle cx="${x + 6}" cy="${y - 5}" r="6" fill="${l.cor}"/>
    <text class="nome" x="${x + 22}" y="${y}">${esc(l.nome)}</text>
    <rect x="${x + CW - larg - 70}" y="${y - 9}" width="${larg}" height="6" rx="3" fill="#FFFFFF" fill-opacity="0.07"/>
    <rect class="barra" x="${x + CW - larg - 70}" y="${y - 9}" width="${Math.max(3, (l.pct / langs[0].pct) * larg).toFixed(1)}" height="6" rx="3" fill="${l.cor}" style="animation-delay:${(0.8 + i * 0.1).toFixed(2)}s"/>
    <text class="pct" x="${x + CW}" y="${y}">${l.pct.toFixed(1).replace('.', ',')}%</text>
  </g>`;
    })
    .join('\n  ');

  const corpo = `
<defs>${m.defs}
  <clipPath id="barra-clip"><rect x="${BX}" y="62" width="${BW}" height="14" rx="7"/></clipPath>
</defs>
<style>
  .cab { font: 600 13px ${FONTE.mono}; fill: ${COR.suave}; letter-spacing: 1px; }
  .cab .c { fill: ${COR.mapa}; }
  .nome { font: 600 15px ${FONTE.sans}; fill: ${COR.texto}; }
  .pct { font: 600 14px ${FONTE.mono}; fill: ${COR.suave}; text-anchor: end; }
  .seg { transform-box: fill-box; transform-origin: left center; animation: crescer .8s cubic-bezier(.6,0,.2,1) both; }
  .barra { transform-box: fill-box; transform-origin: left center; animation: crescer 1s cubic-bezier(.6,0,.2,1) both; }
  .item { opacity: 0; animation: subir .6s ease forwards; }
  @keyframes crescer { from { transform: scaleX(0) } to { transform: scaleX(1) } }
  @keyframes subir { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
</style>
${m.sombra}
<g clip-path="url(#lin-clip)">
  ${m.fundo}
  <text class="cab" x="32" y="42"><tspan class="c">//</tspan> LINGUAGENS MAIS USADAS NOS MEUS REPOSITÓRIOS</text>
  <g clip-path="url(#barra-clip)">
    <rect x="${BX}" y="62" width="${BW}" height="14" fill="#FFFFFF" fill-opacity="0.06"/>
    ${segmentos}
  </g>
  ${langs.length ? legenda : `<text class="nome" x="32" y="118">Nenhum código público ainda.</text>`}
</g>
${m.borda}`;

  return svg(W, H, corpo, `Linguagens mais usadas por ${USUARIO}`);
}

const dados = EXEMPLO ? exemplo() : await buscar();
mkdirSync(SAIDA, { recursive: true });
writeFileSync(join(SAIDA, 'estatisticas.svg'), cartaoAtividade(dados));
writeFileSync(join(SAIDA, 'linguagens.svg'), cartaoLinguagens(dados));
console.log(`✔ Estatísticas de ${USUARIO} geradas em ${SAIDA}/`);
