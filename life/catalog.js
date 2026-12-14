// Every row is a habitat. Column order: aerial, grazer, producer, specialist,
// colony. A family is native to one world type. Systems inherit the same
// species; gravity, encounters and individual sizes vary.
const biomes = [
  {
    lineage: "Tideweavers",
    palette: ["113050", "20799b", "40ffe2", "ff9374"],
    families: [
      "Foilwing",
      "Stilt crab",
      "Tide harp",
      "Shell skater",
      "Crown squid",
    ],
    names: [
      "Pearl shearwing|Blue stilts|Sea lyre|Spindle nautilus|Torch squid",
      "Reef pennant|Amber fiddler|Chime rack|Gilded helix|Barrel crown",
      "Storm scissors|Lance crab|Tidal organ|Hook shell|Comet cuttle",
      "Vault skimmer|Chapel crab|Choir reeds|Window conch|Bell siphon",
    ],
    habits: [
      "Skims the crests on long pairs of fins.",
      "Picks its way across the water on high jointed legs.",
      "Its string-like blades bend together in the wind.",
      "A coiled shell rides above a ring of paddles.",
      "A muscular mantle tows a crown of waving arms.",
    ],
  },
  {
    lineage: "Dune carapaces",
    palette: ["431e29", "b55824", "ffbd43", "42e2cc"],
    families: [
      "Sun beetle",
      "Dune walker",
      "Cistern bloom",
      "Sand eel",
      "Sailback",
    ],
    names: [
      "Copper scarab|Gourd strider|Well flower|Sand stitch|Sun parasol",
      "Hooded jewel|Scissor feet|Honey cistern|Sickle eel|Dust cutter",
      "Banner beetle|Striped caravan|Mesa urn|Rust coil|Saffron sails",
      "Coal scarab|Grotto tick|Hollow lantern|Glass adder|Canyon crest",
    ],
    habits: [
      "Hard wing cases lift above buzzing flight membranes.",
      "Long legs hold its belly clear of hot sand.",
      "Fleshy water vessels split into a star of petals.",
      "A segmented spine rises and dips in traveling waves.",
      "Tall dorsal sails shade an armored body.",
    ],
  },
  {
    lineage: "Frostglass",
    palette: ["122867", "569fc7", "acffff", "f19aff"],
    families: [
      "Frost kite",
      "Snowshoe",
      "Ice rosette",
      "Prism spinner",
      "Frost tusk",
    ],
    names: [
      "Alabaster kite|Fjord runner|Hoarfrost star|Polar compass|Drift ivory",
      "Needle veil|Cathedral hare|Arc crystal|Rose spindle|Cobalt mammoth",
      "Glacial dart|Silver hoof|Ice sundew|Diamond lattice|Shelf bison",
      "Vault angel|Shard foot|Winter lantern|Sapphire wheel|Whiteback",
    ],
    habits: [
      "Glides on pleated crystalline planes.",
      "Broad foot pads spread its weight over ice.",
      "Layered blades trap glints of polar light.",
      "A faceted wheel turns around a luminous core.",
      "Twin curved tusks frame a thick winter coat.",
    ],
  },
  {
    lineage: "Pyroliths",
    palette: ["1c1122", "642036", "ff5c0a", "ffe478"],
    families: [
      "Cinder drake",
      "Kiln crawler",
      "Vent orchid",
      "Magma wyrm",
      "Ember wheel",
    ],
    names: [
      "Ash monarch|Anvil shell|Caldera torch|Furnace ribbon|Spark ring",
      "Coal wyvern|Smelter claw|Lava chalice|Arch serpent|Halo of slag",
      "Soot sail|Fissure runner|Cinder rose|Obsidian lash|Kindling eye",
      "Mantle drake|Flint centipede|Magma pipes|Red filament|Basalt corona",
    ],
    habits: [
      "Bat-like wings carry heat along branching spars.",
      "A cooled shell encloses a glowing underside.",
      "Fluted chimneys flare around a plume of stamens.",
      "Hot seams mark the joints of a flexible spine.",
      "A broken ring of ember pods rotates in the updraft.",
    ],
  },
  {
    lineage: "Canopy symbionts",
    palette: ["0b273e", "137857", "66ffb6", "ff559c"],
    families: [
      "Orchid glider",
      "Moss grazer",
      "Chalice tree",
      "Lantern vine",
      "Frondwing",
    ],
    names: [
      "Rosethroat|Fernback|Dew chalice|Honey lantern|Leaf falcon",
      "Emerald veil|Bridge hart|High goblet|Star pendulum|Bower swift",
      "Tiger orchid|Moss crown|Iridescent cup|Tower grapes|Rain singer",
      "Velvet petal|Root elk|Nectar font|Prayer lights|Echo lark",
    ],
    habits: [
      "Pairs of petal wings open around a nectar snout.",
      "Branching antlers cradle small luminous buds.",
      "Wide cups gather rain above a twisted trunk.",
      "Hanging fruit lights in a wave from stalk to tip.",
      "A fan of tail feathers steers between trees.",
    ],
  },
  {
    lineage: "Dreamspun",
    palette: ["241451", "834ab3", "ff76ea", "60f6ff"],
    families: [
      "Veilwing",
      "Moon hart",
      "Spiral lily",
      "Ghost loom",
      "Pearl floater",
    ],
    names: [
      "Amethyst lace|Star antler|Spire spiral|Rosy weaver|Pearl wisp",
      "Violet shroud|Wind courser|Whistle lily|Silk spindle|Hush pearl",
      "Fuchsia fan|Lichen fawn|Helix fern|Tenor loom|Glass droplet",
      "Prism velvet|Hollow stag|Moon flute|Whisper threads|Oracle cluster",
    ],
    habits: [
      "Long veils trail light from rippling wings.",
      "A luminous rack forks like a grown geode.",
      "Petals climb a double spiral around a silver stem.",
      "Paired hoops suspend a shifting curtain of silk.",
      "Small buoyant pearls orbit a larger seed.",
    ],
  },
  {
    lineage: "Aerophytes",
    palette: ["182b52", "347d94", "c9ff72", "ffab59"],
    families: [
      "Balloon fleet",
      "Sky shepherd",
      "Wind turbine",
      "Vault sail",
      "Cloud drake",
    ],
    names: [
      "Citrus flotilla|Garden keeper|Pinwheel palm|Arc sail|Cloud levi",
      "Squall pearls|Thunder crook|Storm spindle|Gale cutter|Tempest tail",
      "Atoll bladders|Golden tassel|Helix rotor|Air canoe|Drifting plume",
      "Rain lanterns|Gallery tender|Gust bloom|Silver parachute|Knot dragon",
    ],
    habits: [
      "Linked gas sacs carry a suspended seed basket.",
      "Bunched air bladders lift a skirt of feeding legs.",
      "Paddle leaves turn in the prevailing wind.",
      "A curved airfoil supports a narrow swinging hull.",
      "A string of fins passes a traveling wave down its body.",
    ],
  },
  {
    lineage: "Abyssal chorus",
    palette: ["081942", "185ba5", "2cfaff", "ff6095"],
    families: [
      "Wave petrel",
      "Reef dancer",
      "Reef pipe",
      "Fanfish",
      "Abyssal angler",
    ],
    names: [
      "Rose petrel|Pearl shrimp|Lucent siphon|Reef peacock|Blue lanternjaw",
      "Sounding wing|Skeleton prawn|Whalebone pipe|Trench banner|Midnight lure",
      "Coral dart|Anemone shrimp|Polyp organ|Cobalt disk|Fuchsia fang",
      "Grotto tern|Glass shrimp|Opal chimney|Cave fan|Pearl hunter",
    ],
    habits: [
      "Streamlined wings sweep just above the surface.",
      "An armored swimmer beats paired legs in sequence.",
      "An organ of hollow tubes holds a crown of tendrils.",
      "A tall, striped fin frames a narrow body.",
      "A curved lure glows just beyond the jaw.",
    ],
  },
  {
    lineage: "Salt mirages",
    palette: ["462843", "d27759", "ffe8ac", "8af7ed"],
    families: [
      "Mirror ibis",
      "Salt prong",
      "Gypsum fan",
      "Halo roller",
      "Glass heron",
    ],
    names: [
      "Sunmirror|Brine runner|Gypsum comb|Rose wheel|Crystal egret",
      "Ochre ibis|Sun ram|Amber fan|Dust orbit|Russet wader",
      "Pale scythe|Dune gazelle|Chalk plume|Ivory spindle|Veil heron",
      "Opal sickle|Echo hoof|Halite vane|Cathedral ring|Cloister crane",
    ],
    habits: [
      "A long curved bill hangs below silver wings.",
      "Paired horns sweep back over a narrow skull.",
      "A pleated fan catches dew above the salt.",
      "A spoked sail tumbles just clear of the crust.",
      "A high neck and narrow bill balance on stilt legs.",
    ],
  },
];

export const catalogue = biomes.map((biome, kind) =>
  biome.names.flatMap((line, zone) =>
    line.split("|").map((name, guild) => {
      const marine =
        (kind === 7 ? guild !== 0 : kind === 0 && guild === 4) && zone !== 3;
      const mode = marine
        ? guild === 2
          ? "reef"
          : "swim"
        : guild === 2
          ? "root"
          : guild === 0
            ? "fly"
            : kind === 6
              ? "float"
              : guild === 1 ||
                  (kind === 8 && guild === 4) ||
                  (kind === 1 && guild === 4)
                ? "walk"
                : kind === 4 && guild === 3
                  ? "root"
                  : kind === 0 && guild === 3
                    ? "skim"
                    : guild === 3 && [2, 5, 8].includes(kind)
                      ? "spin"
                      : kind === 1 || (kind === 3 && guild === 3)
                        ? "coil"
                        : guild === 4 && [4, 6].includes(kind)
                          ? "fly"
                          : "float";
      return {
        id: kind * 20 + zone * 5 + guild,
        kind,
        guild,
        zone,
        name,
        mode,
        marine,
        family: biome.families[guild],
        lineage: biome.lineage,
        habit: biome.habits[guild],
        palette: biome.palette,
      };
    }),
  ),
);
export const localSpecies = (kind, zone) =>
  catalogue[kind].slice(zone * 5, zone * 5 + 5);
