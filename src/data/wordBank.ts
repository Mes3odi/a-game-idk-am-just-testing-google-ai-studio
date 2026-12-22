export interface WordPuzzle {
  word: string;
  theme: 'animals' | 'space' | 'travel' | 'kitchen';
  hint: string;
}

export const WORD_BANK: WordPuzzle[] = [
  // Animals
  { word: 'DOLPHIN', theme: 'animals', hint: 'Friendly, clever marine mammal known for leaps' },
  { word: 'PENGUIN', theme: 'animals', hint: 'Tuxedo-wearing flightless seabird' },
  { word: 'GIRAFFE', theme: 'animals', hint: 'Tallest land animal on the savanna' },
  { word: 'OTTER', theme: 'animals', hint: 'Playful river swimmer that holds hands' },
  { word: 'FALCON', theme: 'animals', hint: 'Swift bird of prey known for fast dives' },
  { word: 'KOALA', theme: 'animals', hint: 'Sleepy Australian marsupial in gum trees' },
  { word: 'PANTHER', theme: 'animals', hint: 'Sleek big cat that loves forest shadows' },
  { word: 'TURTLE', theme: 'animals', hint: 'Quiet swimmer carrying its protective shell' },
  { word: 'BADGER', theme: 'animals', hint: 'Striped burrowing woodland creature' },
  { word: 'SALMON', theme: 'animals', hint: 'Silver fish that swims upstream' },
  { word: 'PARROT', theme: 'animals', hint: 'Colorful bird famous for mimicking speech' },
  { word: 'RABBIT', theme: 'animals', hint: 'Long-eared hopper fond of clover' },

  // Space
  { word: 'COMET', theme: 'space', hint: 'Icy traveler with a glowing bright tail' },
  { word: 'GALAXY', theme: 'space', hint: 'Vast spiral island of billions of stars' },
  { word: 'NEBULA', theme: 'space', hint: 'Glowing cloud of cosmic dust and gas' },
  { word: 'SATURN', theme: 'space', hint: 'Gas giant adorned with bright ice rings' },
  { word: 'ORBIT', theme: 'space', hint: 'Curved path a planet follows around a star' },
  { word: 'METEOR', theme: 'space', hint: 'Streak of light flashing through night skies' },
  { word: 'ECLIPSE', theme: 'space', hint: 'When Moon or Earth briefly casts a shadow' },
  { word: 'PULSAR', theme: 'space', hint: 'Spinning neutron star beaming steady pulses' },
  { word: 'CRATER', theme: 'space', hint: 'Round bowl carved into a lunar surface' },
  { word: 'QUASAR', theme: 'space', hint: 'Distant beacon powered by a giant core' },
  { word: 'ROCKET', theme: 'space', hint: 'Launch vehicle climbing past the sky' },
  { word: 'PLANET', theme: 'space', hint: 'Large world circling its home star' },

  // Travel
  { word: 'HARBOR', theme: 'travel', hint: 'Sheltered water where boats rest safely' },
  { word: 'COMPASS', theme: 'travel', hint: 'Pocket needle pointing steadily north' },
  { word: 'BRIDGE', theme: 'travel', hint: 'Graceful span crossing over a river' },
  { word: 'ISLAND', theme: 'travel', hint: 'Patch of land encircled by open water' },
  { word: 'CANYON', theme: 'travel', hint: 'Deep valley sculpted by flowing water' },
  { word: 'STATION', theme: 'travel', hint: 'Busy platform where trains greet travelers' },
  { word: 'LUGGAGE', theme: 'travel', hint: 'Suitcases packed neatly for a trip' },
  { word: 'PASSPORT', theme: 'travel', hint: 'Stamped booklet opening distant borders' },
  { word: 'GLACIER', theme: 'travel', hint: 'Slow-moving river of crisp mountain ice' },
  { word: 'MEADOW', theme: 'travel', hint: 'Open field carpeted with wildflowers' },
  { word: 'VOYAGE', theme: 'travel', hint: 'Long, memorable journey across the sea' },
  { word: 'LANTERN', theme: 'travel', hint: 'Warm glowing lamp carried after sunset' },

  // Kitchen
  { word: 'WAFFLE', theme: 'kitchen', hint: 'Grid-patterned golden breakfast treat' },
  { word: 'TEAPOT', theme: 'kitchen', hint: 'Ceramic vessel for pouring warm brews' },
  { word: 'BLENDER', theme: 'kitchen', hint: 'Countertop appliance for smooth fruit drinks' },
  { word: 'NOODLE', theme: 'kitchen', hint: 'Ribbon-shaped strand cooked in warm broth' },
  { word: 'APRICOT', theme: 'kitchen', hint: 'Velvety golden stone fruit from summer' },
  { word: 'CINNAMON', theme: 'kitchen', hint: 'Fragrant rolled bark spice for baking' },
  { word: 'PRETZEL', theme: 'kitchen', hint: 'Twisted knot dusted with coarse sea salt' },
  { word: 'SPATULA', theme: 'kitchen', hint: 'Flat handheld tool for flipping pancakes' },
  { word: 'MUFFIN', theme: 'kitchen', hint: 'Fluffy baked cup cake for morning coffee' },
  { word: 'CITRUS', theme: 'kitchen', hint: 'Bright family of oranges and lemons' },
  { word: 'GINGER', theme: 'kitchen', hint: 'Zesty root used in soothing teas' },
  { word: 'CARAMEL', theme: 'kitchen', hint: 'Silky golden glaze from toasted sugar' },
];
