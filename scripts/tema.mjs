// Identidade visual compartilhada por todas as artes do perfil.

// Paleta tirada da foto de perfil: o verde-água do mapa antigo, o azul da camisa,
// a ferrugem/sangue do corte, o pergaminho e o camelo do papel de parede
// e o rosa do sabonete da Paper Street.
export const COR = {
  fundo1: '#100E0B',
  fundo2: '#0B1615',
  painel: '#12110E',
  borda: '#3A342A',
  ferrugem: '#C9472F',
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

// Moldura padrão dos cartões: fundo escuro, borda em degradê e brilho suave.
export function moldura(w, h, id = 'm') {
  return {
    defs: `
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${COR.fundo1}"/>
      <stop offset="1" stop-color="${COR.fundo2}"/>
    </linearGradient>
    <linearGradient id="${id}-borda" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}">
      <stop offset="0" stop-color="${COR.ferrugem}"/>
      <stop offset="0.5" stop-color="${COR.mapa}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${COR.camisa}"/>
    </linearGradient>
    <radialGradient id="${id}-luz" cx="0.15" cy="0" r="0.9">
      <stop offset="0" stop-color="${COR.ferrugem}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${COR.ferrugem}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="18"/></clipPath>`,
    fundo: `
  <rect width="${w}" height="${h}" rx="18" fill="url(#${id}-bg)"/>
  <rect width="${w}" height="${h}" rx="18" fill="url(#${id}-luz)"/>`,
    borda: `
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="17.25" fill="none" stroke="url(#${id}-borda)" stroke-width="1.5" stroke-opacity="0.8"/>`,
  };
}

export function svg(w, h, corpo, titulo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titulo)}">
<title>${esc(titulo)}</title>
${corpo.trim()}
</svg>
`;
}
