/** 100 Witnesses. Slots 097, 099, 100 remain unobserved. */

export const NAMES = [
  "Signature", "Candi", "3D", "DeathStar", "Forest", "Devil", "Blessed", "8ball", "Virtual", "Galaxy",
  "Terraria", "Ktulu", "Cursed", "LostDream", "Cybotron", "Fisherman", "Sneikh", "UFO", "Joker", "Bitmap",
  "Circo", "Cow", "Basketball", "24K", "Bauhaus", "Fairy", "Scroll", "Witch", "Medieval", "Acid",
  "Halloween", "Flash", "Ice", "Bass", "Torture", "Pirate", "HalfAmerican", "Retro", "Slime", "Illuminati",
  "Monet", "Eyeball", "Vaporwave", "VHS", "Aztek", "Tree", "TokyoNeon", "Skull", "Candy", "Oil painting",
  "Manga", "Electronic", "Cordyceps", "Graffiti", "Yin & Yang", "Future", "Egypt", "Planet", "Crystal", "Pearl",
  "Bubble", "Stone", "Water", "Cheese", "Sauron", "Donut", "Comics", "Anatomy", "Doodle", "King",
  "Cloud", "Elemental", "Fossil", "Steampunk", "Musketeer", "Lithography", "Comet", "Explosion", "PlasmaGlobe", "T-800",
  "Amber", "Dragon", "Cinder", "HachiNichi", "Diavlo", "Zombie", "Mutant", "Punk", "IceCream", "Fluff",
  "Lab", "Molecular", "Copper", "Dublin", "Illusion", "Ragdoll", "?", "98", "?", "?",
];

export const ROLES = [
  "Mark", "Confection", "Depth", "Gravity", "Canopy", "Inversion", "Grace", "Oracle", "Overlay", "Drift",
  "Terrain", "Deep", "Hex", "Reverie", "Circuit", "Cast", "Veil", "Signal", "Wild", "Raster",
  "Ring", "Pasture", "Arc", "Gilt", "Form", "Glint", "Record", "Brew", "Heraldry", "Dissolve",
  "Harvest", "Burst", "Freeze", "Pulse", "Strain", "Plunder", "Split", "Recall", "Viscera", "Seal",
  "Impression", "Gaze", "Fade", "Tracking", "Stone", "Root", "Night", "Relic", "Sugar", "Impasto",
  "Panel", "Voltage", "Host", "Tag", "Balance", "Horizon", "Afterlife", "World", "Facet", "Luster",
  "Film", "Mass", "Flow", "Culture", "Watch", "Hole", "Ink", "Study", "Sketch", "Crown",
  "Vapor", "Force", "Trace", "Gear", "Guard", "Plate", "Trail", "Bloom", "Discharge", "Machine",
  "Resin", "Hoard", "Ember", "Cycle", "Flame", "Return", "Shift", "Noise", "Melt", "Soft",
  "Assay", "Bond", "Conduct", "Street", "Fold", "Slack", "—", "Remainder", "—", "—",
];

export const UNREVEALED = new Set([97, 99, 100]);
export const HUB_SLOT = 4;
export const FEATURED = 6; // Devil — locked popover still

export const WITNESSES = NAMES.map((name, i) => {
  const slot = i + 1;
  const revealed = !UNREVEALED.has(slot);
  return {
    slot,
    name: revealed ? name : "?",
    role: revealed ? ROLES[i] : "—",
    revealed,
    src: `eyes/${String(slot).padStart(3, "0")}.png`,
  };
});

/**
 * Hero net. Coordinates are % of the stage.
 * s is relative size (hub is special-cased in render).
 * Asymmetric graph — not an orbit, not a lattice.
 */
export const NET_NODES = [
  { slot: 4, x: 50.0, y: 32.2, s: 1.0, hub: true },

  { slot: 6, x: 67.4, y: 32.0, s: 0.42 },
  { slot: 7, x: 33.2, y: 29.4, s: 0.40 },
  { slot: 1, x: 26.8, y: 18.6, s: 0.34 },
  { slot: 8, x: 22.0, y: 36.8, s: 0.32 },
  { slot: 5, x: 32.2, y: 46.6, s: 0.30 },
  { slot: 9, x: 74.4, y: 26.8, s: 0.31 },
  { slot: 3, x: 41.6, y: 22.8, s: 0.28 },
  { slot: 10, x: 71.0, y: 45.4, s: 0.28 },
  { slot: 19, x: 17.4, y: 24.6, s: 0.26 },
  { slot: 31, x: 80.6, y: 37.2, s: 0.27 },
  { slot: 70, x: 61.4, y: 21.0, s: 0.24 },
  { slot: 59, x: 58.8, y: 47.8, s: 0.26 },
  { slot: 42, x: 40.2, y: 43.6, s: 0.24 },

  { slot: 2, x: 12.2, y: 16.8, s: 0.22 },
  { slot: 24, x: 48.6, y: 17.4, s: 0.22 },
  { slot: 40, x: 88.0, y: 47.0, s: 0.22 },
  { slot: 11, x: 8.4, y: 41.6, s: 0.20 },
  { slot: 32, x: 85.6, y: 21.6, s: 0.20 },
  { slot: 47, x: 92.4, y: 31.4, s: 0.20 },
  { slot: 65, x: 10.6, y: 30.4, s: 0.20 },
  { slot: 82, x: 38.4, y: 11.6, s: 0.20 },
  { slot: 16, x: 47.6, y: 46.8, s: 0.18 },
  { slot: 66, x: 41.2, y: 48.6, s: 0.16 },
  { slot: 12, x: 14.2, y: 52.0, s: 0.16 },
  { slot: 13, x: 21.2, y: 49.0, s: 0.18 },
  { slot: 25, x: 55.6, y: 14.2, s: 0.18 },
  { slot: 43, x: 78.2, y: 56.8, s: 0.18 },
  { slot: 55, x: 24.8, y: 11.4, s: 0.18 },
  { slot: 79, x: 68.4, y: 15.2, s: 0.18 },
  { slot: 22, x: 60.4, y: 51.2, s: 0.14 },
  { slot: 88, x: 84.2, y: 12.0, s: 0.16 },
  { slot: 58, x: 93.6, y: 56.6, s: 0.16 },

  { slot: 20, x: 47.2, y: 12.8, s: 0.13 },
  { slot: 61, x: 78.8, y: 9.4, s: 0.13 },
  { slot: 71, x: 22.4, y: 9.2, s: 0.12 },
  { slot: 14, x: 4.8, y: 10.4, s: 0.12 },
  { slot: 80, x: 2.6, y: 26.8, s: 0.12 },
  { slot: 18, x: 3.8, y: 54.2, s: 0.12 },
  { slot: 27, x: 96.4, y: 17.6, s: 0.12 },
  { slot: 33, x: 97.2, y: 41.8, s: 0.12 },
  { slot: 77, x: 86.8, y: 62.4, s: 0.12 },
  { slot: 51, x: 91.0, y: 68.8, s: 0.12 },
  { slot: 44, x: 34.6, y: 60.8, s: 0.12 },
  { slot: 91, x: 42.4, y: 66.4, s: 0.12 },
  { slot: 38, x: 6.6, y: 66.8, s: 0.12 },
  { slot: 54, x: 14.8, y: 70.2, s: 0.11 },
  { slot: 48, x: 72.6, y: 64.8, s: 0.11 },
  { slot: 85, x: 98.2, y: 8.8, s: 0.10 },
  { slot: 97, x: 75.4, y: 71.6, s: 0.14 },
];

/** Authored spine + hub spokes. Extra nearest-neighbor edges are added at runtime. */
export const NET_EDGES = [
  [80, 11], [11, 8], [8, 7], [7, 4], [4, 6], [6, 31], [31, 47], [47, 33],
  [4, 1], [4, 3], [4, 5], [4, 9], [4, 10], [4, 16], [4, 24], [4, 42],
  [4, 59], [4, 66], [4, 70], [7, 1], [7, 8], [7, 5], [1, 19], [1, 2],
  [6, 9], [6, 10], [9, 31], [9, 70], [5, 13], [5, 42], [10, 40], [10, 43],
  [3, 24], [3, 82], [24, 25], [16, 59], [16, 66], [59, 22], [32, 47],
  [32, 88], [40, 58], [12, 13], [12, 18], [65, 11], [2, 55], [55, 71],
  [79, 70], [79, 61], [22, 91], [43, 48], [43, 77],
];

export const PRIMARY_EDGES = new Set([
  "4-6", "7-4", "8-7", "11-8", "4-9", "6-31", "4-3", "4-5",
]);

export function padSlot(n) {
  return String(n).padStart(3, "0");
}

export function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}
