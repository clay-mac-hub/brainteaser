// The categories a Logic Grid level can use, and how to turn clues into sentences.
// subject: how to refer to someone by this item. verb / not: "owns" / "doesn't own".
// ordered categories also say how to compare two people.
const color = ["red", "blue", "green", "yellow", "white"];

export const CATEGORIES = {
  names1: { label: "Names", people: true, items: ["Maya", "Leo", "Nina", "Omar", "Ruby"] },
  names2: { label: "Names", people: true, items: ["Ava", "Ben", "Cleo", "Dev", "Emi"] },
  names3: { label: "Names", people: true, items: ["Iris", "Jack", "Kofi", "Lena", "Theo"] },
  names4: { label: "Names", people: true, items: ["Zoe", "Sam", "Priya", "Hugo", "Mei"] },

  pets: { label: "Pets", items: ["cat", "dog", "parrot", "rabbit", "turtle"], subject: (x) => `the ${x}'s owner`, verb: "owns", not: "doesn't own", object: (x) => `the ${x}` },
  houses: { label: "Houses", items: color, subject: (x) => `the person in the ${x} house`, verb: "lives", not: "doesn't live", object: (x) => `in the ${x} house` },
  drinks: { label: "Drinks", items: ["coffee", "tea", "juice", "milk", "water"], subject: (x) => `the ${x} drinker`, verb: "drinks", not: "doesn't drink", object: (x) => x },

  places: { label: "Places", items: ["1st", "2nd", "3rd", "4th", "5th"], subject: (x) => `whoever finished ${x}`, verb: "finished", not: "didn't finish", object: (x) => x, before: "finished ahead of", next: "finished exactly one place ahead of" },
  shirts: { label: "Shirts", items: color, subject: (x) => `the runner in ${x}`, verb: "wore", not: "didn't wear", object: (x) => x },
  breakfasts: { label: "Breakfasts", items: ["toast", "eggs", "oatmeal", "yogurt", "cereal"], subject: (x) => `whoever ate ${x}`, verb: "ate", not: "didn't eat", object: (x) => x },

  months: { label: "Months", items: ["March", "April", "May", "June", "July"], subject: (x) => `whoever left in ${x}`, verb: "left", not: "didn't leave", object: (x) => `in ${x}`, before: "left earlier than", next: "left exactly one month before" },
  cities: { label: "Cities", items: ["Paris", "Tokyo", "Cairo", "Lima", "Oslo"], subject: (x) => `whoever went to ${x}`, verb: "went", not: "didn't go", object: (x) => `to ${x}` },
  transport: { label: "Transport", items: ["train", "plane", "boat", "bus", "car"], subject: (x) => `whoever traveled by ${x}`, verb: "traveled", not: "didn't travel", object: (x) => `by ${x}` },

  prices: { label: "Prices", items: ["$2", "$3", "$4", "$5", "$6"], subject: (x) => `whoever charged ${x}`, verb: "charged", not: "didn't charge", object: (x) => x, before: "charged less than", next: "charged exactly $1 less than" },
  desserts: { label: "Desserts", items: ["pie", "cake", "fudge", "cookies", "brownies"], subject: (x) => `whoever made the ${x}`, verb: "made", not: "didn't make", object: (x) => `the ${x}` },
  aprons: { label: "Aprons", items: color, subject: (x) => `the baker in the ${x} apron`, verb: "wore", not: "didn't wear", object: (x) => `the ${x} apron` },

  days: { label: "Days", items: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], subject: (x) => `whoever performs on ${x}`, verb: "performs", not: "doesn't perform", object: (x) => `on ${x}`, before: "performs earlier in the week than", next: "performs exactly one day before" },
  instruments: { label: "Instruments", items: ["piano", "guitar", "violin", "flute", "cello"], subject: (x) => `the ${x} player`, verb: "plays", not: "doesn't play", object: (x) => `the ${x}` },
  hats: { label: "Hats", items: color, subject: (x) => `the musician in the ${x} hat`, verb: "wears", not: "doesn't wear", object: (x) => `the ${x} hat` },
};

// Clue kinds, using item names from the level:
//   ["is", a, b]            a goes with b
//   ["not", a, b]           a doesn't go with b
//   ["neither", a, x, y]    a goes with neither x nor y
//   ["either", a, x, y]     a goes with x or y
//   ["pair", a, b, x, y]    one of a and b goes with x, the other with y
//   ["before", cat, a, b]   a comes earlier than b in an ordered category
//   ["next", cat, a, b]     a comes exactly one step before b
export function sentence(clue, categoryOf) {
  const [kind, ...rest] = clue;
  const subject = (x) => (categoryOf(x).people ? x : categoryOf(x).subject(x));
  const does = (x) => `${categoryOf(x).verb} ${categoryOf(x).object(x)}`;
  let text;
  if (kind === "before" || kind === "next") {
    const [cat, a, b] = rest;
    text = `${subject(a)} ${CATEGORIES[cat][kind]} ${subject(b)}`;
  } else if (kind === "pair") {
    const [a, b, x, y] = rest;
    text = `Of ${subject(a)} and ${subject(b)}, one ${does(x)} and the other ${does(y)}`;
  } else {
    const [a, x, y] = rest;
    const cat = categoryOf(x);
    if (kind === "is") text = `${subject(a)} ${does(x)}`;
    if (kind === "not") text = `${subject(a)} ${cat.not} ${cat.object(x)}`;
    if (kind === "neither") text = `${subject(a)} ${cat.verb} neither ${cat.object(x)} nor ${cat.object(y)}`;
    if (kind === "either") text = `${subject(a)} ${cat.verb} either ${cat.object(x)} or ${cat.object(y)}`;
  }
  return text[0].toUpperCase() + text.slice(1) + ".";
}
