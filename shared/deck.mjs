// Genre Game question bank and deck builder.
// Used by the server (join-code games) and by the board page (/present),
// so both modes share one bank and one way of avoiding repeats.
//
// Each item is [text, clue]. The clue says what gives the genre away.
// Ids are the genre code plus the item's place in its list, so keep the
// order of existing items and add new ones at the end of a list.

export const GENRES = [
  "Realistic Fiction", "Historical Fiction", "Fantasy", "Science Fiction", "Mystery", "Traditional Tale",
  "Informational Text", "Biography", "Autobiography", "Narrative Nonfiction", "Opinion", "How-To",
];
export const FICTION = new Set(GENRES.slice(0, 6));
const CODE = {
  "Realistic Fiction": "rf", "Historical Fiction": "hf", "Fantasy": "fa", "Science Fiction": "sf", "Mystery": "my", "Traditional Tale": "tt",
  "Informational Text": "in", "Biography": "bi", "Autobiography": "au", "Narrative Nonfiction": "nn", "Opinion": "op", "How-To": "ht",
};
// Genres that could honestly fit the same text, so never offer them as wrong answers for each other.
const CLOSE = {
  "Mystery": ["Realistic Fiction"], "Realistic Fiction": ["Mystery"],
  "Traditional Tale": ["Fantasy"], "Fantasy": ["Traditional Tale"],
  "Biography": ["Narrative Nonfiction"], "Narrative Nonfiction": ["Biography"],
};

export const BANK = {
  "Realistic Fiction": [
    ["Max looks all over his neighborhood for his lost puppy, Biscuit.", "Max is a made-up character with a problem that could happen today."],
    ["Jada can’t find her sneaker. She finds it in her little brother’s toy box.", "Made-up characters and a problem that could happen today."],
    ["Luis is nervous about his first day at a new school, until a girl named Priya asks him to sit with her at lunch.", "Made-up kids with a real-life problem."],
    ["Keisha practices her jump shot every day after school so she can make the basketball team.", "A made-up girl with a goal that could happen in real life."],
    ["When his grandma gets sick, Marco learns to cook her favorite soup to cheer her up.", "Made-up characters, and nothing magic happens."],
    ["Two best friends argue about their science fair project, then work it out the night before the fair.", "A made-up story about a problem kids really have."],
    ["Ana saves her allowance for three months so she can buy a new bike.", "A made-up character doing something that could really happen today."],
    ["Devon’s little sister follows him everywhere, even to his soccer practice.", "Made-up characters in an everyday situation."],
    ["Sofia is scared to read her poem out loud at the school talent show.", "A made-up girl with a real feeling and a real-life problem."],
    ["Jamal and his dad build a birdhouse together on a rainy Saturday.", "Made-up characters doing something that could happen today."],
  ],
  "Historical Fiction": [
    ["In 1943, a girl named Rosa writes letters to her papa, who is far away fighting in World War II.", "World War II was real, but Rosa is made up."],
    ["Made-up kids try to get home through the real Great Blizzard of 1888.", "Made-up characters in a real time in the past."],
    ["Sonny lives in New Orleans long ago. He and his neighbors throw a rent party to help his mama pay the rent.", "Made-up characters in a real place long ago, like Rent Party Jazz."],
    ["In 1849, a girl named Hannah travels west in a covered wagon with her family to look for gold in California.", "The Gold Rush was real, but Hannah is made up."],
    ["Eli lives in New York City in the 1920s. He sells newspapers on the corner to help his family pay the rent.", "A made-up boy in a real time and place in the past."],
    ["It is 1969. Maya and her family crowd around their small TV to watch astronauts land on the Moon.", "The Moon landing was real, but Maya’s family is made up."],
    ["In 1910, a girl named Lily sails to America on a crowded ship and sees the Statue of Liberty for the first time.", "A made-up girl in a real time in the past."],
    ["During the Great Depression in the 1930s, Henry’s family loses their farm, and he helps them start over.", "The Great Depression was real, but Henry is made up."],
    ["In 1776, a boy named Tom carries secret messages for soldiers in the American Revolution.", "The American Revolution was real, but Tom is made up."],
    ["In 1955, a girl named Grace and her neighbors walk to work and school instead of riding the buses in Montgomery, Alabama.", "The Montgomery Bus Boycott was real, but Grace is made up."],
  ],
  "Fantasy": [
    ["A young dragon wants to breathe fire, but every time he tries, he sneezes bubbles!", "Dragons are not real, so this could never happen."],
    ["A girl finds a magic paintbrush. Everything she paints comes to life!", "Magic could never happen in real life."],
    ["A talking star grants a little mouse’s wish for wings.", "A talking star and magic wings could never happen."],
    ["A squirrel gets superpowers after an accident with a vacuum cleaner.", "A squirrel with superpowers could never happen, like Flora & Ulysses."],
    ["A girl opens her closet door and steps into a land where the trees can talk.", "A magic land with talking trees could never happen."],
    ["A wizard’s cat waves its tail and turns the whole school into candy.", "Wizards and magic spells are not real."],
    ["A boy finds a pair of sneakers that let him run faster than a cheetah.", "Magic sneakers could never happen in real life."],
    ["A tiny dragon lives in Ava’s backpack and helps her with her math homework.", "A pet dragon is not real."],
    ["The toys in Marcus’s room come alive at night and plan a party.", "Toys that come alive could never happen."],
    ["A unicorn and a troll become best friends and save their kingdom from a storm.", "Unicorns and trolls are made-up creatures."],
  ],
  "Science Fiction": [
    ["The year is 2150. Zoe and her robot dog live in a city on Mars.", "It is set in the future, with robots and life on another planet."],
    ["In the year 3000, robots teach every class and kids ride flying buses.", "The future and new inventions."],
    ["In the year 2095, a robot named Robo-Helper cleans Kai’s room and makes his breakfast.", "It is set in the future, with a helpful robot."],
    ["Captain Lee flies her spaceship to a planet with three suns to meet friendly aliens.", "Spaceships and aliens on another planet."],
    ["A boy steps into a time machine and travels to the future, where cars fly.", "A time machine and future inventions."],
    ["In the future, kids go to school on a space station that circles Earth.", "It is set in the future, in space."],
    ["A girl invents a ray that shrinks anything, and she accidentally shrinks her dog.", "A made-up invention that science can’t do yet."],
    ["Aliens land their spaceship in a farm field and ask the cows for directions.", "Aliens and a spaceship."],
    ["In 2300, people live in cities under the ocean and ride submarine buses to work.", "It is set in the future, with new inventions."],
    ["A robot learns to feel happy after a girl teaches it how to paint.", "A robot with feelings, a made-up future invention."],
  ],
  "Mystery": [
    ["Detective Dev finds cookie crumbs that lead him straight to the cupcake thief.", "A made-up detective follows clues to solve a puzzle."],
    ["Someone took the class hamster! The only clues are a muddy footprint and a missing key.", "A puzzle to solve, with clues."],
    ["Someone keeps leaving notes in Mia’s locker. She follows the clues to find out who.", "Mia follows clues to solve a puzzle."],
    ["The museum’s golden statue is missing! Detective Kim looks for fingerprints and a missing key.", "A detective, a missing object and clues."],
    ["Strange noises come from the attic every night, so Jake and his sister set out to solve the case.", "A strange event and kids who solve the case."],
    ["The last slice of pie is gone. Muddy paw prints lead from the kitchen to the dog’s bed.", "Clues that solve a puzzle: who ate the pie?"],
    ["Who took the teacher’s red pen? Three students were in the room, and each one has a clue.", "A puzzle with suspects and clues."],
    ["Detective Ruiz studies a torn map and a muddy boot to find the missing necklace.", "A detective uses clues to find something missing."],
    ["The class trophy vanished from its glass case. The only clue is a trail of glitter.", "Something vanished, and there is a clue to follow."],
    ["Nina’s bike is gone. She asks questions, collects clues, and figures out who borrowed it.", "Nina gathers clues to solve a puzzle."],
  ],
  "Traditional Tale": [
    ["A slow tortoise races a fast hare, and the tortoise wins. Slow and steady wins the race!", "An old story with a lesson, a fable."],
    ["Paul Bunyan was a giant who dug the Grand Canyon by dragging his huge ax behind him.", "An old tall tale that stretches the truth."],
    ["A very old story: a clever spider tricks the other animals and learns a lesson.", "An old story told for many years, with a lesson."],
    ["A fox can’t reach some grapes, so he says they were probably sour anyway.", "A short old story with a lesson, a fable."],
    ["Once upon a time, a kind girl went to the royal ball with help from her fairy godmother.", "“Once upon a time” and a fairy tale told for many years."],
    ["A greedy king wishes that everything he touches will turn to gold, even his food.", "A very old myth with a lesson about greed."],
    ["Pecos Bill was a cowboy so strong that he rode a tornado like a wild horse.", "An old tall tale that stretches the truth."],
    ["A very old story tells how the sun and the moon came to live in the sky.", "An old tale that explains why something in nature happens."],
    ["Three little pigs build houses of straw, sticks and bricks to keep out the big bad wolf.", "A fairy tale told for many years."],
    ["A lion lets a tiny mouse go free. Later, the mouse chews through a net and saves the lion.", "An old fable with a lesson: kindness pays off."],
  ],
  "Informational Text": [
    ["Honeybees visit flowers to collect nectar. They use the nectar to make honey.", "Real facts about a real animal."],
    ["Your heart is a muscle. It pumps blood all through your body.", "Real facts about the body."],
    ["Snowflakes form high up in cold clouds when tiny drops of water freeze onto bits of dust.", "Real science facts."],
    ["Volcanoes form where hot, melted rock called magma rises up. Look at the diagram on page 5.", "Facts that teach, and a diagram."],
    ["Frogs start life as tadpoles. Tadpoles live in water and breathe with gills until they grow legs.", "Real facts about how an animal grows."],
    ["The Sun is a star. It is so big that more than a million Earths could fit inside it.", "Real facts about space."],
    ["Plants make their own food from sunlight, water and air. This is called photosynthesis.", "Real science facts and a bold vocabulary word."],
    ["An octopus has eight arms and three hearts.", "Real facts about a real animal."],
    ["Recycling turns old paper, cans and bottles into new things. The chart shows which bin each one goes in.", "Facts that teach, and a chart."],
    ["Bats are the only mammals that can truly fly. Most bats come out at night to eat insects.", "Real facts about a real animal."],
  ],
  "Biography": [
    ["Mae Jemison was born in 1956. In 1992, she flew into space on the space shuttle Endeavour.", "A real person’s life, with real dates, written by someone else."],
    ["Jackie Robinson was born in 1919. In 1947, he became the first Black player in modern Major League Baseball.", "The true story of a real person’s life, written by someone else."],
    ["Harriet Tubman was born into slavery in Maryland. She escaped and then led many others to freedom.", "A real person’s life, told by someone else: she, her."],
    ["Martin Luther King Jr. was born in 1929 in Atlanta, Georgia. He worked for fair laws for Black Americans.", "A real person’s life, with real dates and places."],
    ["Roberto Clemente was born in Puerto Rico in 1934. He became a baseball star and helped people in need.", "A real person’s life, written by someone else: he, his."],
    ["In 1960, six-year-old Ruby Bridges became the first Black student at her elementary school in New Orleans.", "A real person, a real date and a real place, told by someone else."],
    ["Sonia Sotomayor grew up in the Bronx, New York. In 2009, she became a judge on the U.S. Supreme Court.", "A real person’s life, written by someone else."],
    ["Thomas Edison was born in 1847. He invented the phonograph and made a light bulb that lasted a long time.", "A real person’s life and work, told by someone else."],
    ["Amelia Earhart was born in 1897. In 1932, she became the first woman to fly alone across the Atlantic Ocean.", "A real person’s life, with real dates, told by someone else."],
    ["Neil Armstrong was born in Ohio in 1930. In 1969, he became the first person to walk on the Moon.", "A real person’s life, with real dates, told by someone else."],
  ],
  "Autobiography": [
    ["“I was the first person in my family to go to college,” the author writes about her own life.", "A real person tells about her own life: I, me, my."],
    ["“When I was eight, I moved from Haiti to Brooklyn. In this book, I tell the story of my life.”", "The author tells their own life story: I, my."],
    ["“My name is Carlos. I wrote this book about my own life as a firefighter, from my first fire until today.”", "A real person writes about his own life."],
    ["“I grew up on a farm in Iowa. In my book, I share my real memories of milking cows every morning.”", "The author tells about their own real life: I, my."],
    ["“In my own words, I tell how I became a doctor after growing up in a small town.”", "A real person tells their own life story."],
    ["“I was born in 1950, and I became a teacher. This is the true story of my life.”", "The author tells the true story of their own life."],
    ["“I am a chef. In this book about my life, I tell how I learned to cook from my grandmother.”", "A real person writes about their own life: I, my."],
    ["“I played in the WNBA for ten years. This book tells my life story, from my first basketball to my last game.”", "A real athlete tells her own life story."],
    ["“I wrote this book about my life, growing up in Puerto Rico and then moving to New York.”", "The author writes about their own life: I, my."],
    ["“My life story starts in Texas, where I was born. I tell about my family, my school and my dream to be an artist.”", "A real person tells their own life story."],
  ],
  "Narrative Nonfiction": [
    ["The true story of firefighters who jump out of planes to fight forest fires, told like an adventure.", "A true event told like a story."],
    ["A true story, told like an adventure, about the Great Blizzard of 1888 in New York City.", "A real event told like a story."],
    ["The true story of how people in Alaska worked together in 1988 to free three whales trapped in the ice.", "A real event told like a story."],
    ["This true story follows real emperor penguins through one long, cold winter in Antarctica.", "Real animals and real events, told like a story."],
    ["The true story of the night the Titanic hit an iceberg in 1912, told minute by minute.", "A real event told like a story."],
    ["The true story of the Wright brothers’ first airplane flight in 1903, told with exciting details.", "A real event told like a story."],
    ["The real story of the Apollo 13 astronauts, who had to fix their spaceship to get home safely in 1970.", "A real event told like an adventure."],
    ["A true adventure about sled dog teams racing medicine to Nome, Alaska, in 1925.", "A real event told like a story."],
    ["The true story of Hachiko, a real dog who waited for his owner at a train station in Japan every day for years.", "A real event told like a story."],
    ["The real story of one hurricane, told hour by hour through the eyes of the people who lived through it.", "A real event told like a story."],
  ],
  "Opinion": [
    ["Kids should get recess every day, because recess helps them focus and stay healthy.", "The author gives an opinion and a reason."],
    ["Schools should serve more fruits and vegetables at lunch. Here are three reasons why.", "The author gives an opinion and reasons."],
    ["Dogs make the best pets because they are loyal, playful and fun to walk.", "The author tells what they think and why."],
    ["I believe summer is the best season of the year. Here are my reasons.", "“I believe” tells you this is an opinion."],
    ["Every student should learn to swim, because swimming can keep you safe.", "The author gives an opinion and a reason."],
    ["Our town should build a new park, so kids have a safe place to play.", "“Should” plus a reason tells you this is an opinion."],
    ["In my opinion, reading before bed is better than watching TV.", "“In my opinion” tells you the author’s view."],
    ["Homework should be shorter, so kids have time to play outside and rest.", "The author gives an opinion and a reason."],
    ["Pizza is the best lunch food. It is tasty, warm and easy to share.", "The author tells what they think and why."],
    ["Every classroom should have a class pet, because pets teach kids to be responsible.", "The author gives an opinion and a reason."],
  ],
  "How-To": [
    ["Step 1: Fill a cup with soil. Step 2: Push a seed into the soil. Step 3: Water it.", "Steps that teach you how to do something."],
    ["You will need: paper and scissors. Step 1: Fold the paper in half. Step 2: Cut out half of a heart.", "Materials and steps that teach you how to make something."],
    ["How to Brush Your Teeth: First, wet your brush. Next, add a little toothpaste. Then brush for two minutes.", "Steps in order that teach you how to do something."],
    ["How to Make a Fruit Salad: Wash the fruit. Ask an adult to cut it up. Mix it all in a bowl.", "Steps that teach you how to make something."],
    ["How to Plant a Tree: 1. Dig a hole. 2. Set the tree in the hole. 3. Fill the hole with soil and water it.", "Numbered steps that teach you how to do something."],
    ["How to Make a Paper Airplane: Fold the paper in half the long way. Fold the top corners down. Fold down the wings.", "Steps that teach you how to make something."],
    ["How to Wash Your Hands: Wet your hands. Add soap. Scrub for 20 seconds. Rinse and dry.", "Steps in order that teach you how to do something."],
    ["Materials: a cup, water, food coloring and a stalk of celery. Step 1: Pour water into the cup.", "A materials list and steps."],
    ["How to Tie Your Shoes: Make a loop with one lace. Wrap the other lace around it. Pull it through.", "Steps that teach you how to do something."],
    ["Game directions: First, roll the die. Then move your piece that many spaces. The first player to reach the end wins.", "Directions in order that teach you how to play."],
  ],
};

export const ITEMS = [];
for (const g of GENRES) BANK[g].forEach(([t, clue], i) => ITEMS.push({ id: CODE[g] + i, g, t, clue }));
const BY_ID = new Map(ITEMS.map((x) => [x.id, x]));
export const validId = (id) => BY_ID.has(id);

function shuffle(a, rnd) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Pick n items. Items not in `recent` come first, spread across genres.
// If there are not enough, the items used longest ago fill in.
// `recent` lists ids oldest first.
function pick(n, pool, recent, rnd) {
  const age = new Map(recent.map((id, i) => [id, i]));
  const fresh = shuffle(pool.filter((x) => !age.has(x.id)), rnd);
  const byGenre = new Map();
  for (const x of fresh) { if (!byGenre.has(x.g)) byGenre.set(x.g, []); byGenre.get(x.g).push(x); }
  const groups = shuffle([...byGenre.values()], rnd);
  const out = [];
  while (out.length < n && groups.some((g) => g.length)) {
    for (const g of groups) if (g.length && out.length < n) out.push(g.shift());
  }
  if (out.length < n) {
    const old = pool.filter((x) => age.has(x.id)).sort((a, b) => age.get(a.id) - age.get(b.id));
    out.push(...old.slice(0, n - out.length));
  }
  return shuffle(out, rnd);
}

function why(x, round) {
  const name = x.g.toLowerCase().replace("how-to", "how-to text");
  if (round === 1) return `${x.clue} It is ${FICTION.has(x.g) ? "fiction" : "nonfiction"}: ${name}.`;
  return `${x.clue} This is ${name}.`;
}

function choicesFor(x, rnd) {
  const fic = FICTION.has(x.g);
  const ok = GENRES.filter((g) => g !== x.g && !(CLOSE[x.g] || []).includes(g));
  const same = shuffle(ok.filter((g) => FICTION.has(g) === fic), rnd);
  const rest = shuffle(ok.filter((g) => g !== same[0]), rnd);
  return shuffle([x.g, same[0], rest[0], rest[1]], rnd);
}

// mode: "both", "r1" or "r2". per: questions per round. recent: ids used lately, oldest first.
export function buildDeck(mode, per, recent = [], rnd = Math.random) {
  per = Math.max(3, Math.min(16, Number(per) || 8));
  recent = (Array.isArray(recent) ? recent : []).filter(validId);
  const deck = [];
  let used = new Set();
  if (mode !== "r2") {
    for (const x of pick(per, ITEMS, recent, rnd)) {
      used.add(x.id);
      deck.push({ id: x.id, r: 1, t: x.t, ch: ["Fiction", "Nonfiction"], a: FICTION.has(x.g) ? 0 : 1, why: why(x, 1) });
    }
  }
  if (mode !== "r1") {
    for (const x of pick(per, ITEMS.filter((y) => !used.has(y.id)), recent, rnd)) {
      const ch = choicesFor(x, rnd);
      deck.push({ id: x.id, r: 2, t: x.t, ch, a: ch.indexOf(x.g), why: why(x, 2) });
    }
  }
  return deck;
}

// Add a game's ids to a recent list (oldest first), keeping it short enough
// that the bank never runs dry.
export function remember(recent, ids) {
  const keep = (Array.isArray(recent) ? recent : []).filter((id) => validId(id) && !ids.includes(id));
  return keep.concat(ids.filter(validId)).slice(-(ITEMS.length - 32));
}
