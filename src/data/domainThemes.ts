export type EffectName =
  | "none"
  | "fire"
  | "web"
  | "toxic"
  | "magic"
  | "tech"
  | "storm"
  | "lights"
  | "dust"
  | "sparkle";

export const EFFECT_INDEX: Record<EffectName, number> = {
  none: 0,
  fire: 1,
  web: 2,
  toxic: 3,
  magic: 4,
  tech: 5,
  storm: 6,
  lights: 7,
  dust: 8,
  sparkle: 9,
};

export interface DomainTheme {
  effect: EffectName;
  tint?: [number, number, number]; // ground colour pushed toward this
  tintAmount?: number; // 0..1, default 0.25
}

const SCORCHED: [number, number, number] = [60, 30, 20];
const GREEN: [number, number, number] = [70, 110, 50];
const SAND: [number, number, number] = [190, 150, 90];
const SLATE: [number, number, number] = [70, 80, 95];
const SILK: [number, number, number] = [150, 150, 150];

// Edit this table to restyle any domain by its id.
export const domainThemes: Record<number, DomainTheme> = {
  1: { effect: "toxic", tint: GREEN, tintAmount: 0.35 },        // Greenland (gamma)
  2: { effect: "dust", tint: SLATE },                            // Dystopia
  3: { effect: "dust", tint: [150, 70, 50] },                    // Domain of Apocalypse
  4: { effect: "dust", tint: SAND, tintAmount: 0.35 },           // Egyptia
  5: { effect: "tech", tint: SLATE },                            // Technopolis
  6: { effect: "dust", tint: [140, 100, 60] },                   // Valley of Doom
  7: { effect: "web", tint: SILK },                              // Spider-Island
  8: { effect: "lights" },                                       // The Regency
  9: { effect: "magic" },                                        // King James' England
  10: { effect: "magic", tint: [90, 60, 130] },                  // Weirdworld
  11: { effect: "sparkle", tint: [150, 120, 70] },               // K'un-L'un
  12: { effect: "sparkle", tint: [170, 140, 70] },               // Utopolis
  13: { effect: "dust", tint: [150, 70, 50], tintAmount: 0.4 },  // New Mars
  14: { effect: "storm", tint: SLATE },                          // Doomgard
  15: { effect: "magic" },                                       // Higher Avalon
  16: { effect: "web", tint: SILK },                             // Arachnia
  17: { effect: "sparkle" },                                     // Marville
  18: { effect: "magic", tint: [80, 60, 120] },                  // Isle of Agamotto
  19: { effect: "storm", tint: GREEN, tintAmount: 0.2 },         // Doomstadt
  20: { effect: "lights" },                                      // Kingdom of Manhattan
  21: { effect: "lights" },                                      // City
  22: { effect: "fire", tint: SCORCHED, tintAmount: 0.4 },       // Warzone
  23: { effect: "lights" },                                      // New Quack City
  24: { effect: "dust", tint: [120, 130, 100] },                 // Far East
  25: { effect: "fire", tint: [120, 50, 20], tintAmount: 0.35 }, // Valley of Flame
  26: { effect: "toxic", tint: [40, 90, 60] },                   // Hydra Empire
  27: { effect: "tech", tint: [40, 70, 100] },                   // 2099
  28: { effect: "lights" },                                      // Hala Field
  29: { effect: "magic", tint: [120, 40, 60] },                  // Monarchy of M
  30: { effect: "tech", tint: [110, 50, 50] },                   // Sentinel Territories
  31: { effect: "dust", tint: SAND, tintAmount: 0.4 },           // Wastelands
  32: { effect: "sparkle" },                                     // Mutopia
  33: { effect: "lights" },                                      // Westchester
  34: { effect: "fire", tint: SCORCHED, tintAmount: 0.45 },      // Killville
  35: { effect: "sparkle" },                                     // Arcadia
  36: { effect: "toxic", tint: [110, 50, 110] },                 // Bar Sinister
  37: { effect: "fire", tint: [90, 20, 20], tintAmount: 0.5 },   // Limbo
  38: { effect: "toxic", tint: [50, 70, 50], tintAmount: 0.45 }, // Deadlands
  39: { effect: "tech", tint: [90, 40, 40], tintAmount: 0.35 },  // Perfection
  40: { effect: "toxic", tint: [90, 60, 120] },                  // New Xandar
  41: { effect: "storm", tint: SLATE },                          // Shield
};