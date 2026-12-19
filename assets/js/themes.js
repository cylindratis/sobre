/* To add a visual theme: define its CSS tokens, load its stylesheet in index.html,
   and add an entry here. The HTML and content do not need to be duplicated. */
window.PortfolioThemes = Object.freeze([
  { id: 'metro-dark', name: 'Metro escuro', mode: 'dark', swatch: '#23283b', browserColor: '#23283b' },
  { id: 'metro-light', name: 'Metro claro', mode: 'light', swatch: '#edf1fa', browserColor: '#edf1fa' }
]);

window.PortfolioAccents = Object.freeze([
  { id: 'blue', name: 'Azul', dark: '#7cb8ff', light: '#005da8' },
  { id: 'purple', name: 'Violeta', dark: '#c2a8ff', light: '#7040ad' },
  { id: 'teal', name: 'Turquesa', dark: '#75d6cd', light: '#006e65' },
  { id: 'orange', name: 'Laranja', dark: '#ffba8a', light: '#a94700' },
  { id: 'pink', name: 'Rosa', dark: '#f8a9d3', light: '#ab286b' },
  { id: 'green', name: 'Verde', dark: '#a9d995', light: '#3a701f' }
]);
