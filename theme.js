// PROTOTYPE - NOT FOR PRODUCTION
// Falier: every colour of the screens, by window. Change a value here and reload: the whole game
// follows. Colours are CSS strings (#RRGGBB, or rgba(r,g,b,a) for see-through ones).
//
// A window takes the keys of `base` and overrides the ones it names.
//   bg    the window's fill            line  its 1px border
//   band  the strip across its top     text  main text        soft  secondary text
window.THEME = {
  // shared by every window unless it says otherwise
  base: { bg: '#241E1A', line: '#4A3E33', band: '#B5442E', text: '#F1E6CC', soft: '#B9A88A' },

  // the screen behind everything (letterbox and fades)
  backdrop: '#241E1A',
  // the accent: switched-on buttons, the destination, warnings in the bands
  accent: '#B5442E', accentText: '#F7EEDA',
  gain: '#9CC98A', danger: '#E98A6E', spec: '#E3B98A',

  windows: {
    topbar: { bg: '#241E1A', line: '#B5442E' },          // date and money along the top
    rail:   { bg: '#241E1A' },                          // the port's four places, left
    sheet:  { rowSel: 'rgba(181,68,46,0.18)' },          // the market and the other places, right
    cargo:  { band: null },                             // hold bar, bottom left at port
    card:   {},                                         // the destination card on the chart
    plate:  {},                                         // the voyage plate, top left at sea
    gauge:  {},                                         // wind and supplies, top right at sea
    bar:    { bg: 'rgba(36,30,26,0.92)', band: null },  // the hint chip and the toast
    modal:  {},                                         // events, the ledger, the end card
    title:  {},                                         // the title screen's panel
  },

  // buttons
  button:   { bg: '#3A3029', line: '#4A3E33', text: '#F1E6CC' },
  buttonOn: { bg: '#B5442E', line: '#B5442E', text: '#F7EEDA' },

  // meters (supplies, fatigue, the hold)
  meter: { track: '#3A3029', fill: '#C9B48A', warn: '#E98A6E', goods: '#F1E6CC', food: '#C9B48A', water: '#7FA3B5' },

  // the chart: a portolan, ivory land on a pale sea with rhumb lines
  chart: {
    sea: '#C3D3C9', land: '#EADBB8', coast: '#6B4F33', grid: 'rgba(107,79,51,0.14)',
    rhumb: 'rgba(107,79,51,0.42)', rhumbHalf: 'rgba(181,68,46,0.28)', rhumbQuarter: 'rgba(107,79,51,0.16)',
    rose: '#F7EEDA', roseInk: '#3B2A1C', roseNorth: '#B5442E', roseHalf: '#C9B48A',
    route: '#B5442E', label: '#3B2A1C', labelHalo: '#EFE3C6', labelDest: '#B5442E', closed: '#9A8B73',
    dot: '#F7EEDA', dotHere: '#B5442E', ship: '#3B2A1C', sail: '#F7EEDA', wake: 'rgba(59,42,28,0.4)', streak: 'rgba(59,42,28,0.22)',
    // after play: painted like the port pictures, gouache on parchment
    seaDeep: 'rgba(64,104,98,0.20)', shoal1: 'rgba(228,234,214,0.20)', shoal2: 'rgba(234,237,216,0.28)', shoal3: 'rgba(242,240,220,0.45)',
    landEdge: 'rgba(150,108,58,0.16)', coastSoft: 'rgba(107,79,51,0.26)', vignette: 'rgba(92,62,32,0.30)', gilt: '#C9A24A', roof: '#B8735A',
  },
};
