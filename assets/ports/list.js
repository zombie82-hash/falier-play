// PROTOTYPE - NOT FOR PRODUCTION
// Port paintings for the port screen. Put the picture in this folder, add a line here, and give it
// an entry in assets/provenance.yaml. Size 1920 x 824 JPG (21:9): big enough for a
// phone or laptop screen, small enough that one decoded picture is ~6 MB. Keep larger originals elsewhere.
//   a port's own painting:     venice: 'venice.jpg',
//   one painting for a region: 'style:north': 'region-north.jpg',   (every port of that style in ports.js)
// A port's own painting wins over its region's; a port with neither is drawn in code.
// Prompts for each picture: art-prompts.md in the game's folder.
window.PORT_ART = {
  // the Mediterranean: Higgsfield, 1920 x 824 (21:9), all in the style of venice.jpg
  venice: 'venice.jpg',
  ragusa: 'ragusa.jpg',
  genoa: 'genoa.jpg',
  ancona: 'ancona.jpg',
  corfu: 'corfu.jpg',
  marseille: 'marseille.jpg',
  tunis: 'tunis.jpg',
  naples: 'naples.jpg',
  palermo: 'palermo.jpg',
  candia: 'candia.jpg',
  istanbul: 'istanbul.jpg',
  alexandria: 'alexandria.jpg',
  izmir: 'izmir.jpg',
  thessaloniki: 'thessaloniki.jpg',
  hormuz: 'hormuz.jpg',             // the only port of style 'ottoman' left without its own
  // one painting for each region, the same size and style (each region's own buildings and boats, 1502)
  'style:iberia': 'region-iberia.jpg',
  'style:north': 'region-north.jpg',
  'style:africa': 'region-africa.jpg',
  'style:swahili': 'region-swahili.jpg',
  'style:india': 'region-india.jpg',
  'style:seasia': 'region-seasia.jpg',
  'style:china': 'region-china.jpg',
  'style:japan': 'region-japan.jpg',
  'style:korea': 'region-korea.jpg',
  'style:america': 'region-america.jpg',
};
