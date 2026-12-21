// Each string is a tube from bottom to top, and each letter is a color. "" is an empty tube.
// Every color must appear exactly 4 times. Letters go from a to h.
// Add new levels at the end. The app works out the shortest solution by itself.
export default [
  { tier: "Easy", tubes: ["baba", "bbaa", ""] }, // shortest 5, random play wins 100%
  { tier: "Easy", tubes: ["baba", "cccb", "baac", "", ""] }, // shortest 7, random play wins 100%
  { tier: "Easy", tubes: ["bbca", "cbcb", "acaa", "", ""] }, // shortest 8, random play wins 100%
  { tier: "Easy", tubes: ["accb", "bcba", "acab", "", ""] }, // shortest 10, random play wins 100%
  { tier: "Easy", tubes: ["cbba", "dbba", "dccd", "caad", "", ""] }, // shortest 10, random play wins 100%
  { tier: "Easy", tubes: ["baca", "abdc", "dbdd", "ccba", "", ""] }, // shortest 12, random play wins 100%
  { tier: "Easy", tubes: ["dacb", "bcca", "dcad", "badb", "", ""] }, // shortest 13, random play wins 85%
  { tier: "Easy", tubes: ["bcab", "addc", "cabb", "dead", "ecee", "", ""] }, // shortest 13, random play wins 100%
  { tier: "Easy", tubes: ["bcae", "eabd", "bddc", "eeac", "acdb", "", ""] }, // shortest 15, random play wins 91.25%
  { tier: "Easy", tubes: ["ebeb", "dbab", "cacd", "cade", "eadc", "", ""] }, // shortest 17, random play wins 77.25%
  { tier: "Medium", tubes: ["eead", "bccf", "fdda", "beba", "cffe", "cdba", "", ""] }, // shortest 16, random play wins 79%
  { tier: "Medium", tubes: ["eafe", "cbed", "dbca", "dabf", "efca", "fcbd", "", ""] }, // shortest 20, random play wins 61%
  { tier: "Medium", tubes: ["aagc", "bfde", "bccg", "aefd", "dgbg", "eafb", "fced", "", ""] }, // shortest 21, random play wins 65.75%
  { tier: "Medium", tubes: ["gcfc", "dacb", "gecd", "ebda", "baaf", "fgee", "bdgf", "", ""] }, // shortest 21, random play wins 57.5%
  { tier: "Medium", tubes: ["badc", "cadd", "bcad", "abcb", ""] }, // shortest 12, random play wins 39%
  { tier: "Medium", tubes: ["abcd", "cdbd", "bcac", "adab", ""] }, // shortest 13, random play wins 27.5%
  { tier: "Medium", tubes: ["befh", "cgad", "adhh", "bacg", "ffdb", "dagb", "feeg", "cech", "", ""] }, // shortest 24, random play wins 38.25%
  { tier: "Medium", tubes: ["eheg", "bbac", "fcfc", "daae", "bgbg", "hfce", "ahdd", "hfdg", "", ""] }, // shortest 25, random play wins 28.5%
  { tier: "Medium", tubes: ["eaca", "babe", "abce", "cdbc", "dedd", ""] }, // shortest 15, random play wins 24.25%
  { tier: "Medium", tubes: ["babd", "adbc", "dade", "ceae", "ccbe", ""] }, // shortest 16, random play wins 11%
  { tier: "Hard", tubes: ["bccd", "dgbb", "ecae", "fdgf", "degc", "feba", "agaf", "", ""] }, // shortest 23, random play wins 19.25%
  { tier: "Hard", tubes: ["gbbc", "chga", "ehbd", "gfab", "hfde", "dhaf", "dece", "gafc", "", ""] }, // shortest 27, random play wins 11.75%
  { tier: "Hard", tubes: ["ebca", "ccbf", "cafb", "ebef", "ddfa", "aded", ""] }, // shortest 18, random play wins 7.5%
  { tier: "Hard", tubes: ["adcc", "abfb", "fcbe", "efed", "bcfd", "aead", ""] }, // shortest 19, random play wins 5.25%
  { tier: "Hard", tubes: ["eaed", "fdga", "efgb", "bfhc", "cfdh", "ebda", "bchg", "hgac", "", ""] }, // shortest 27, random play wins 4.25%
  { tier: "Hard", tubes: ["eggf", "gdda", "ebec", "bdeg", "cfcf", "abab", "cafd", ""] }, // shortest 21, random play wins 2%
  { tier: "Hard", tubes: ["cgdb", "bbce", "fcac", "ebda", "aged", "fgfg", "aedf", ""] }, // shortest 22, random play wins 1.75%
  { tier: "Hard", tubes: ["fedc", "ghgb", "hfgf", "ecea", "hefd", "cghd", "cbaa", "bdba", ""] }, // shortest 25, random play wins 1.75%
  { tier: "Hard", tubes: ["debc", "ahed", "bcbd", "agah", "ffah", "gbde", "efcf", "ghgc", ""] }, // shortest 26, random play wins 0%
  { tier: "Hard", tubes: ["gcea", "cfgh", "fcgh", "egdh", "bcda", "adbh", "ebdb", "efaf", ""] }, // shortest 26, random play wins 0.25%
];
