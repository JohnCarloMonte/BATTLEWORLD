export interface BattleworldDomain {
  id: number;
  name: string;
  origin: string;
  overview: string;
  ruler: string;
  inhabitants: string[];
  events: string;
  subdomains: string[];
  canonNote?: string;
}

export const battleworldDomains: BattleworldDomain[] = [
  {
    id: 1,
    name: "Greenland",
    origin: "Planet Hulk (Earth-71612)",
    overview:
      "A desert-like wasteland built from the remnants of Earth-71612 and overrun by Hulks and other gamma-irradiated creatures.",
    ruler: "Ungoverned. Formerly ruled by the despot Red King.",
    inhabitants: ["Red King (deceased)", "Steve Rogers", "Tribal Hulks", "Gamma-irradiated creatures"],
    events:
      "The Red King's rule ended when Steve Rogers killed him, leaving the domain without a baron and at the mercy of rival Hulk tribes.",
    subdomains: [],
  },
  {
    id: 2,
    name: "Dystopia",
    origin: "Future Imperfect (Earth-69413)",
    overview:
      "A ruined future Earth formed from the remnants of Earth-69413, long crushed under a tyrant's rule.",
    ruler: "Ungoverned. Formerly ruled by the Maestro.",
    inhabitants: ["Maestro", "Thunderbolt Ross", "Rebel fighters"],
    events:
      "Maestro held the domain by force, opposed only by a band of rebels led by Thunderbolt Ross.",
    subdomains: [],
  },
  {
    id: 3,
    name: "Domain of Apocalypse",
    origin: "Age of Apocalypse (Earth-51518)",
    overview:
      "Once many kingdoms ruled by the Horsemen of Apocalypse, until they became servants of Apocalypse himself.",
    ruler: "Ungoverned. Apocalypse was baron until he died of the Legacy Virus.",
    inhabitants: ["Apocalypse (deceased)", "The Horsemen of Apocalypse", "Mutant survivors"],
    events:
      "Survival of the fittest was the law of the domain. Apocalypse's death from the Legacy Virus left it without a ruler.",
    subdomains: [],
  },
  {
    id: 4,
    name: "Egyptia",
    origin: "Forever Yesterday (Earth-51910)",
    overview:
      "An alliance between the Upper and Lower Kingdoms, ruled in the name of ancient Egyptian gods.",
    ruler: "Khonshu and Bast",
    inhabitants: ["Khonshu", "Bast", "Moon Knights", "Werewolf warriors", "Enslaved mutants"],
    events:
      "Khonshu and Bast keep order with the Moon Knights and werewolf warriors, while mutants are forced to build Khonshu's pyramids.",
    subdomains: [],
  },
  {
    id: 5,
    name: "Technopolis",
    origin: "Armor Wars (Earth-12311)",
    overview:
      "A futuristic city of advanced science and technology, where an airborne virus forces everyone to wear powered armor to survive.",
    ruler: "Baron Kiri Oshiro",
    inhabitants: ["Kiri Oshiro", "Armored citizens"],
    events:
      "The native virus makes powered armor a necessity of life, so armor technology defines the whole society.",
    subdomains: [],
  },
  {
    id: 6,
    name: "Valley of Doom",
    origin: "1872 (Earth-51920)",
    overview:
      "A Wild West domain of frontier towns, lawmen and outlaws, formed from the remnants of Earth-51920.",
    ruler: "Governor Roxxon",
    inhabitants: ["Governor Roxxon", "Red Wolf", "Frontier settlers"],
    events:
      "Law and power on the frontier are held by Governor Roxxon, while lawmen and outlaws fight over the valley.",
    subdomains: [],
  },
  {
    id: 7,
    name: "Spider-Island",
    origin: "Spider-Island (Earth-19919)",
    overview:
      "An island infested with an assortment of Man-Spiders, formed from the remnants of Earth-19919.",
    ruler: "Baron Peter Parker",
    inhabitants: ["Peter Parker", "Man-Spiders"],
    events:
      "Peter Parker governs a domain whose population has been transformed into spider-like creatures.",
    subdomains: [],
  },
  {
    id: 8,
    name: "The Regency",
    origin: "Amazing Spider-Man: Renew Your Vows (Earth-18119)",
    overview:
      "A variation of Manhattan where the Regent was behind the deaths and disappearances of many superheroes.",
    ruler: "Ungoverned. Formerly ruled by the Regent.",
    inhabitants: ["Peter Parker", "Mary Jane Watson", "Annie Parker", "The Regent (deposed)"],
    events:
      "Spider-Man had retired to protect his wife and daughter, but came out of retirement to defeat the Regent.",
    subdomains: [],
  },
  {
    id: 9,
    name: "King James' England",
    origin: "1602: Witch Hunter Angela (Earth-311)",
    overview:
      "A domain evoking Elizabethan-era England in the year 1602.",
    ruler: "Baron Carlos Javier",
    inhabitants: ["Carlos Javier", "Witch Hunter Angela", "King James (deceased)"],
    events:
      "King James governed England until he was revealed to be a Witchbreed and apparently killed.",
    subdomains: [],
  },
  {
    id: 10,
    name: "Weirdworld",
    origin: "Weirdworld",
    overview:
      "A floating island of sorcery and strange, perverted science, made from fragments of many alternate magical realms.",
    ruler: "Witch Queen Morgan le Fay",
    inhabitants: ["Morgan le Fay", "Arkon", "Sorcerers and strange beasts"],
    events:
      "The domain is a patchwork of magical realms held together by Morgan le Fay's rule.",
    subdomains: [],
    canonNote:
      "After Secret Wars, Weirdworld manifested on Earth-616 in the Bermuda Triangle.",
  },
  {
    id: 11,
    name: "K'un-L'un",
    origin: "Master of Kung Fu (Earth-15513)",
    overview:
      "A wuxia-inspired domain based on the mystical city of K'un-L'un, whose inhabitants are martial artists with mystical abilities.",
    ruler: "Emperor Shang-Chi",
    inhabitants: ["Shang-Chi", "Zheng Zu", "Martial arts masters"],
    events:
      "Every thirteen years the Emperor is chosen by trial by combat in the Thirteen Chambers. Zheng Zu reigned for a long time until his son Shang-Chi usurped him.",
    subdomains: ["The Thirteen Chambers"],
  },
  {
    id: 12,
    name: "Utopolis",
    origin: "Squadron Sinister (Earth-21195)",
    overview:
      "A domain that annexes its neighbours and kills their champions, leaving one person alive to be that area's puppet ruler.",
    ruler: "Hyperion",
    inhabitants: ["Hyperion", "Squadron Sinister"],
    events:
      "Annexed domains keep their autonomy as long as they pay 60% of their gross domestic product and 30% of their food storage every month. Showing weakness is a capital offense.",
    subdomains: [],
  },
  {
    id: 13,
    name: "New Mars",
    origin: "Earth-691",
    overview:
      "Almost nothing has been revealed about this domain except that it formed from the remnants of Earth-691.",
    ruler: "Not documented",
    inhabitants: [],
    events: "No major events have been documented.",
    subdomains: [],
  },
  {
    id: 14,
    name: "Doomgard",
    origin: "Thors",
    overview:
      "The home of the Thor Corps, Battleworld's police force.",
    ruler: "Not documented. The Thor Corps answers to God Emperor Doom.",
    inhabitants: ["The Thor Corps"],
    events:
      "Members of the Thor Corps are inducted based on their ability to lift Mjolnir. They enforce Doom's law across the domains.",
    subdomains: [],
  },
  {
    id: 15,
    name: "Higher Avalon",
    origin: "Secret Wars (Earth-81518)",
    overview:
      "A domain formed from the remnants of Earth-81518.",
    ruler: "Baron Brian Braddock",
    inhabitants: ["Brian Braddock", "Jamie Braddock (deceased)"],
    events:
      "The previous baron, Jamie Braddock, was exiled to the Shield and died in the Deadlands after taking the blame for Brian's actions toward God Emperor Doom.",
    subdomains: [],
  },
  {
    id: 16,
    name: "Arachnia",
    origin: "Spider-Verse (Earth-22191)",
    overview:
      "A variation of New York City where Gwen Stacy was killed, Spider-Man disappeared, and Norman Osborn resurfaced ten years later at the head of Oscorp.",
    ruler: "Ungoverned. Norman Osborn was deposed as baron.",
    inhabitants: ["Norman Osborn", "Spider-heroes"],
    events:
      "Osborn became mayor of Arachnia and its baron, until he was deposed by the Spider-heroes.",
    subdomains: [],
  },
  {
    id: 17,
    name: "Marville",
    origin: "Giant-Size Little Marvel: AvX (Earth-71912)",
    overview:
      "A domain inhabited by child versions of the Avengers and the X-Men.",
    ruler: "Not documented",
    inhabitants: ["Child versions of the Avengers", "Child versions of the X-Men"],
    events:
      "The domain plays out Avengers vs. X-Men as a playground-scale conflict.",
    subdomains: [],
  },
  {
    id: 18,
    name: "Isle of Agamotto",
    origin: "Secret Wars (2015)",
    overview:
      "A secret isle that was the home of Sheriff Strange, kept as a remembrance of Earth-616.",
    ruler: "Ungoverned",
    inhabitants: ["Doctor Strange (deceased)"],
    events:
      "Since Strange's death at the hands of God Emperor Doom, the island is considered abandoned.",
    subdomains: [],
  },
  {
    id: 19,
    name: "Doomstadt",
    origin: "Secret Wars (2015)",
    overview:
      "The capital of Battleworld and the base of God Emperor Doom and Sheriff Strange.",
    ruler: "God Emperor Doom",
    inhabitants: ["God Emperor Doom", "Doctor Strange", "Susan Storm", "Franklin Richards"],
    events:
      "From Doomstadt, Victor von Doom rules every domain of Battleworld and receives reports from his Sheriff.",
    subdomains: ["19A Norseheim"],
    canonNote:
      "Norseheim (19A) is a cavern system beneath Doomstadt, formed from the remnants of the Asgardian Ten Realms. It is inhabited by Ulik and the Rock Trolls, and by Rick Jones, who guards the Destroyer armor.",
  },
  {
    id: 20,
    name: "Kingdom of Manhattan",
    origin: "Ultimate End (Earth-616 and Earth-1610)",
    overview:
      "The incursion point where Earth-616 and Earth-1610 were destroyed, then fused by God Emperor Doom into two Manhattans coexisting side by side.",
    ruler: "Baron Blackagar Boltagon (Black Bolt)",
    inhabitants: ["Black Bolt", "Medusa", "Inhumans"],
    events:
      "Medusa was baroness until Black Bolt accidentally killed her. Doom resurrected her, but Black Bolt remained baron.",
    subdomains: [
      "20A New Attilan",
      "20B Earth-616 Manhattan",
      "20C Earth-1610 Manhattan",
      "20D Monster Metropolis",
    ],
    canonNote:
      "New Attilan hovers above both Manhattans and is the capital. Monster Metropolis lies beneath them; its governor Dracula was killed by Shiklah, and the Thor Corps later attacked and killed most of its inhabitants.",
  },
  {
    id: 21,
    name: "City",
    origin: "Multiple storylines",
    overview:
      "A city made up of an assortment of sub-domains.",
    ruler: "Not documented. Big Boss Hill rules Yinsen City and Mondo City.",
    inhabitants: ["Big Boss Hill"],
    events:
      "Holy Wood and Forest Hills (from the Korvac Saga) have been destroyed. Yinsen City and Mondo City remain.",
    subdomains: ["21A Holy Wood", "21B Forest Hills", "21C Yinsen City", "21D Mondo City"],
    canonNote:
      "Yinsen City is a futuristic utopian city north of the Warzone (Earth-25315). Mondo City (Earth-32134) is located near it. Both come from Captain Britain and the Mighty Defenders.",
  },
  {
    id: 22,
    name: "Warzone",
    origin: "Civil War (Earth-32323)",
    overview:
      "A domain split by the Divide, where Tony Stark's Iron and Steve Rogers' Blue are locked in a war.",
    ruler: "Jennifer Walters and Peter Parker",
    inhabitants: ["Jennifer Walters", "Peter Parker", "Tony Stark (deceased)", "Steve Rogers (General America, deceased)"],
    events:
      "Stark and Rogers sacrificed themselves to stop the Skrulls. Two months later Jennifer Walters took Stark's place and Peter Parker took Rogers' place.",
    subdomains: ["22A The Iron", "22B The Divide", "22C The Blue"],
  },
  {
    id: 23,
    name: "New Quack City",
    origin: "Howard the Human (Earth-82081)",
    overview:
      "A city inhabited by anthropomorphic animals.",
    ruler: "Not documented",
    inhabitants: ["Howard the Human", "Anthropomorphic animal citizens"],
    events:
      "The domain follows Howard, a human private investigator in a city of animal people.",
    subdomains: [],
  },
  {
    id: 24,
    name: "Far East",
    origin: "Where Monsters Dwell (Earth-200100)",
    overview:
      "An Asian-themed domain formed from the remnants of Earth-200100.",
    ruler: "Not documented",
    inhabitants: [],
    events: "No major events have been documented.",
    subdomains: [],
  },
  {
    id: 25,
    name: "Valley of Flame",
    origin: "Where Monsters Dwell (Earth-200111)",
    overview:
      "A prehistoric jungle domain resembling the Savage Land.",
    ruler: "Not documented",
    inhabitants: ["Dinosaurs and prehistoric beasts"],
    events: "No major events have been documented.",
    subdomains: [],
  },
  {
    id: 26,
    name: "Hydra Empire",
    origin: "Hail Hydra (Earth-85826)",
    overview:
      "A variation of New York City ruled by the United Confederacy of Hydra.",
    ruler: "United Confederacy of Hydra",
    inhabitants: ["Hydra agents and loyalists"],
    events:
      "Hydra rules the whole domain under its own banner.",
    subdomains: [],
  },
  {
    id: 27,
    name: "2099",
    origin: "Secret Wars 2099 (Earth-23291)",
    overview:
      "A futuristic domain formed from a variation of the Marvel 2099 universe, centred on Nueva City.",
    ruler: "Baron Miguel Stone",
    inhabitants: ["Miguel Stone", "The 2099 Avengers"],
    events:
      "The 2099 Avengers protect Nueva City and are overseen by Miguel Stone.",
    subdomains: ["Nueva City"],
  },
  {
    id: 28,
    name: "Hala Field",
    origin: "Captain Marvel and the Carol Corps (Earth-31333)",
    overview:
      "An air-base domain protected by the Banshee Squadron air force.",
    ruler: "Jacqueline Cochran",
    inhabitants: ["Jacqueline Cochran", "Carol Danvers", "Banshee Squadron"],
    events:
      "The domain is defended by its pilots, the Carol Corps, against threats to Battleworld.",
    subdomains: [],
  },
  {
    id: 29,
    name: "Monarchy of M",
    origin: "House of M (Earth-58163)",
    overview:
      "A world in which mutants rule over humans.",
    ruler: "King Erik Magnus",
    inhabitants: ["Erik Magnus (Magneto)", "Mutant nobility"],
    events:
      "Magneto's royal house governs a society where humans are the subjects of mutants.",
    subdomains: [],
  },
  {
    id: 30,
    name: "Sentinel Territories",
    origin: "Years of Future Past (Earth-25158)",
    overview:
      "An alternate United States called the United Doomstates, where mutants and superhumans are imprisoned, sterilized and experimented on.",
    ruler: "President Robert Kelly",
    inhabitants: ["Robert Kelly", "Sentinels", "Imprisoned mutants"],
    events:
      "Robert Kelly's rise to power led to the persecution of mutants and superhumans across the territories.",
    subdomains: [],
  },
  {
    id: 31,
    name: "Wastelands",
    origin: "Old Man Logan (Earth-21923)",
    overview:
      "A desert-like domain where an older version of Wolverine resides.",
    ruler: "Not documented",
    inhabitants: ["Old Man Logan"],
    events:
      "Old Man Logan lives and fights in the barren wasteland.",
    subdomains: [],
  },
  {
    id: 32,
    name: "Mutopia",
    origin: "E is for Extinction (Earth-55133)",
    overview:
      "A domain where mutants and humans achieved coexistence.",
    ruler: "Not documented",
    inhabitants: ["Magneto", "Magneto's X-Men"],
    events:
      "After Professor X's death, Magneto formed his own version of the X-Men.",
    subdomains: [],
  },
  {
    id: 33,
    name: "Westchester",
    origin: "X-Men '92 (Earth-92131)",
    overview:
      "A domain formed from the remnants of Earth-92131, home to the X-Men of the 1990s era.",
    ruler: "Not clearly documented",
    inhabitants: ["The X-Men '92 team"],
    events: "No major events have been documented.",
    subdomains: [],
    canonNote:
      "Some sources list President Robert Kelly as baron, which is also given for the Sentinel Territories. Treat it as unconfirmed.",
  },
  {
    id: 34,
    name: "Killville",
    origin: "M.O.D.O.K.: Assassin (Earth-11131)",
    overview:
      "A domain where every superhero was killed by M.O.D.O.K., and citizens are constantly exposed to the damage caused by killers and villains waging war among themselves.",
    ruler: "Baron M.O.D.O.K.",
    inhabitants: ["M.O.D.O.K.", "Karl Mordo (deceased)", "Killers and villains"],
    events:
      "The former baron, Karl Mordo, was killed by M.O.D.O.K.",
    subdomains: [],
  },
  {
    id: 35,
    name: "Arcadia",
    origin: "A-Force (Earth-16191)",
    overview:
      "An island nation filled with female superheroes.",
    ruler: "Baroness Jennifer Walters",
    inhabitants: ["Jennifer Walters", "A-Force"],
    events:
      "The heroes of A-Force protect the island and its people.",
    subdomains: [],
  },
  {
    id: 36,
    name: "Bar Sinister",
    origin: "Secret Wars (Earth-21919)",
    overview:
      "A domain dominated by an army of clones of Nathaniel Essex.",
    ruler: "Baron Mister Sinister",
    inhabitants: ["Mister Sinister", "Sinister clones"],
    events:
      "The Sinister clones fill the domain's population and army.",
    subdomains: [],
    canonNote:
      "After Secret Wars, Bar Sinister manifested in the South Pacific on Earth-616.",
  },
  {
    id: 37,
    name: "Limbo",
    origin: "Inferno (Earth-91240)",
    overview:
      "A variation of New York City where Manhattan became a Hell-like area infested with demons from Limbo, forcibly splintered from the rest of the domain by a forcefield.",
    ruler: "Baroness Madelyne Pryor",
    inhabitants: ["Madelyne Pryor", "Demons"],
    events:
      "The demonic invasion forced the rest of the domain to seal Manhattan behind a barrier.",
    subdomains: [],
  },
  {
    id: 38,
    name: "Deadlands",
    origin: "Marvel Zombies (Earth-2149)",
    overview:
      "An area infested with zombie versions of Marvel characters, evoking a zombie apocalypse.",
    ruler: "Outside God Emperor Doom's jurisdiction",
    inhabitants: ["Zombie versions of Marvel characters"],
    events:
      "Behind the Shield, the Deadlands is a domain whose threats would destroy the other domains if loosed.",
    subdomains: [],
  },
  {
    id: 39,
    name: "Perfection",
    origin: "Age of Ultron (Earth-21261)",
    overview:
      "An area filled with Ultron Sentinels, formed from the remains of an Earth Ultron conquered.",
    ruler: "Outside God Emperor Doom's jurisdiction",
    inhabitants: ["Ultron", "Ultron Sentinels"],
    events:
      "Perfection is held back from the rest of Battleworld by the Shield.",
    subdomains: [],
    canonNote:
      "The hidden refuge of Salvation lies between the borders of the Deadlands and Perfection. It was created by Human Torch, Vision and Wonder Man, three of Ultron's former pawns who escaped.",
  },
  {
    id: 40,
    name: "New Xandar",
    origin: "The Infinity Gauntlet (Earth-94241)",
    overview:
      "An area filled with insectoid creatures that make up the Annihilation Wave, which decimated an Earth after overpowering the Nova Corps.",
    ruler: "Outside God Emperor Doom's jurisdiction",
    inhabitants: ["The Annihilation Wave", "Insectoid creatures"],
    events:
      "New Xandar is held behind the Shield together with the Deadlands and Perfection.",
    subdomains: [],
  },
  {
    id: 41,
    name: "Shield",
    origin: "Siege",
    overview:
      "Originally called the Wall, a massive structure that separates the Deadlands, Perfection and New Xandar from the rest of Battleworld.",
    ruler: "Collapsed",
    inhabitants: ["Mole Man (Subterranea)"],
    events:
      "The Shield collapsed after the Thing left to confront God Emperor Doom.",
    subdomains: ["41A Subterranea"],
    canonNote:
      "Subterranea is an underground kingdom built by Mole Man near the Shield, which lets him maintain it without submitting to God Emperor Doom.",
  },
];