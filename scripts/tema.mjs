// Identidade visual compartilhada por todas as artes do perfil.

// Paleta de pôster serigrafado (vermelho, creme e tinta preta), com os
// acentos da foto de perfil: o verde-água do mapa, o azul da camisa e o rosa do sabonete.
export const COR = {
  fundo1: '#1A1714',
  fundo2: '#1A1714',
  painel: '#171411',
  tinta: '#0C0B0A',
  borda: '#3A342A',
  ferrugem: '#C8301F',
  ferrugemEscuro: '#9E2418',
  mapa: '#6FB3A5',
  camisa: '#4BA8DA',
  areia: '#D9C08A',
  sabao: '#E99AA3',
  oliva: '#9DB36C',
  texto: '#EFE6D2',
  suave: '#B5AA93',
  apagado: '#7D7262',
};

export const FONTE = {
  sans: "'Segoe UI', Ubuntu, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace",
};

export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Retícula (meio-tom) de verdade: pontos que diminuem conforme se afastam de um centro,
// como na impressão de pôster — sem degradê.
export function meioTom({ cx, cy, raio, passo = 11, rmax = 4.2, cor = COR.texto, opacidade = 1, area = null }) {
  const [x0, y0, x1, y1] = area ?? [cx - raio, cy - raio, cx + raio, cy + raio];
  const pontos = [];
  for (let j = 0, y = y0; y <= y1; y += passo * 0.5, j++) {
    for (let x = x0 + (j % 2 ? passo / 2 : 0); x <= x1; x += passo) {
      const d = Math.hypot(x - cx, y - cy) / raio;
      const r = rmax * (1 - d);
      if (r > 0.45) pontos.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`);
    }
  }
  return `<g fill="${cor}" fill-opacity="${opacidade}">${pontos.join('')}</g>`;
}

// Moldura padrão dos cartões, estilo quadrinho: cor chapada, contorno de tinta,
// sombra dura deslocada em vermelho e retícula no canto.
export function moldura(w, h, id = 'm') {
  const iw = w - 6;
  const ih = h - 6;
  return {
    defs: `
    <clipPath id="${id}-clip"><rect width="${iw}" height="${ih}" rx="14"/></clipPath>`,
    sombra: `
  <rect x="6" y="6" width="${iw}" height="${ih}" rx="14" fill="${COR.ferrugem}"/>`,
    fundo: `
  <rect width="${iw}" height="${ih}" fill="${COR.fundo1}"/>
  ${meioTom({ cx: iw, cy: 0, raio: 230, passo: 10, rmax: 3.4, cor: COR.texto, opacidade: 0.09, area: [iw - 240, 0, iw, 200] })}`,
    borda: `
  <rect x="1.25" y="1.25" width="${iw - 2.5}" height="${ih - 2.5}" rx="13" fill="none" stroke="${COR.tinta}" stroke-width="2.5"/>`,
  };
}

export function svg(w, h, corpo, titulo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titulo)}">
<title>${esc(titulo)}</title>
${corpo.trim()}
</svg>
`;
}
