// The only place where colors are defined. CSS, Monaco and xterm.js all read from here.
// Measured in the reference image. The written palette fills the gaps, the image wins where they differ.
export const color = {
  bg: '#202124', editor: '#1d1f23', panel: '#27292d', top: '#292b2f', tabs: '#25272b', terminal: '#1b1c1f', status: '#2a2c30',
  activeLine: '#3a3c42', hover: '#34363a', selected: '#41454c', line: '#5a5d63', thin: '#42444a', chip: '#383b42',

  text: '#fafafa', body: '#f6f6f7', soft: '#cfd0d3', note: '#aeb1b8', passive: '#8b8f97', lineNumber: '#c6c8cc',

  accent: '#afd9f8', tab: '#a1d2fa', button: '#b3d1f4', onButton: '#202832', play: '#a9f5b9',
  ok: '#adeaab', bad: '#ef8b8b', warn: '#f0cc78', hint: '#f7d15a', info: '#9ccaf2'
} as const

export const code = {
  // measured in the reference image, which is brighter than the written palette
  type: '#67baf6', keyword: '#e6bff5', header: '#f8b894', function: '#faea9c', namespace: '#80f0ea', object: '#aed4f4',
  number: '#c1ed9f', string: '#f4b394', comment: '#bbee97', variable: '#fafafa', operator: '#fafafa'
} as const

export function applyTheme(): void {
  const s = document.documentElement.style
  for (const [k, v] of Object.entries(color)) s.setProperty('--' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), v)
  for (const [k, v] of Object.entries(code)) s.setProperty('--code-' + k, v)
}
