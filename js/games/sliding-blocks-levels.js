// Each level is a drawing: "." is empty, "#" is a fixed wall, and each letter is a block.
// Block A must slide out of the right side, so keep it in the third row.
// Add new levels at the end. The app works out the fewest moves by itself.
export default [
  { tier: "Easy", rows: ["..FF..", "C.HH..", "C.AAB.", "G...BE", "G..DBE", "...D.E"] }, // shortest 2, detours 0, direct play wins 100%
  { tier: "Easy", rows: ["..III.", ".EEEC.", "D.AAC.", "D...CH", "...FFH", "GGBB.H"] }, // shortest 3, detours 0, direct play wins 71%
  { tier: "Easy", rows: ["J.....", "J.FCEE", "AAFC..", "D.F.II", "DHHH..", "BB.GGG"] }, // shortest 4, detours 0, direct play wins 45%
  { tier: "Easy", rows: ["..EEE.", "BBB.CF", "AAD.CF", "..D.H.", "....H.", "..GGG."] }, // shortest 5, detours 0, direct play wins 81%
  { tier: "Easy", rows: ["BB....", "...DDE", "...AAE", "...F.E", "CC.F..", "...FGG"] }, // shortest 6, detours 2, direct play wins 0%
  { tier: "Easy", rows: ["EEE...", ".DDDCB", "..AACB", "H..FC.", "H..F..", "...FGG"] }, // shortest 7, detours 2, direct play wins 0%
  { tier: "Easy", rows: ["IIIBCC", "..EB..", "AAE...", "......", "FHHH.G", "FDD..G"] }, // shortest 8, detours 4, direct play wins 0%
  { tier: "Easy", rows: [".EFF..", ".EG...", "AAGC..", "..GC.D", ".....D", "BBB..D"] }, // shortest 9, detours 4, direct play wins 0%
  { tier: "Easy", rows: ["..BDHH", "..BD.E", "AA.DFE", ".G..FE", ".G..II", "CCC..."] }, // shortest 10, detours 4, direct play wins 0%
  { tier: "Easy", rows: [".GDD..", ".GBIC.", "AABIC.", "H.BFFF", "H..EE.", "......"] }, // shortest 11, detours 5, direct play wins 0%
  { tier: "Medium", rows: ["FFF...", "GG...E", "AABI.E", "#.BIJJ", "CHH.DD", "C....."] }, // shortest 8, detours 3, direct play wins 0%
  { tier: "Medium", rows: ["..HE#I", "..HEDI", ".AA.D.", ".JJ...", ".CFGGB", ".CF..B"] }, // shortest 10, detours 4, direct play wins 0%
  { tier: "Medium", rows: ["F.....", "F.BBH.", "AAE.H.", ".GE..C", ".GD##C", "..D..C"] }, // shortest 11, detours 6, direct play wins 0%
  { tier: "Medium", rows: [".E.BBJ", ".E..DJ", ".AAGDI", "F..GCI", "F..HC.", "...HC."] }, // shortest 13, detours 6, direct play wins 0%
  { tier: "Medium", rows: ["..B...", "..B...", "AAB...", "FDD.G#", "FCC.GE", "....GE"] }, // shortest 13, detours 7, direct play wins 0%
  { tier: "Medium", rows: [".H.BBI", ".HCF#I", "AACF..", "J.E..K", "J.EDDK", "J.GG.#"] }, // shortest 14, detours 8, direct play wins 0%
  { tier: "Medium", rows: ["..D.GG", "..D.I.", "AAD.IF", ".HEE.F", ".H.C.F", "BBBC.."] }, // shortest 15, detours 7, direct play wins 0%
  { tier: "Medium", rows: ["..HFBB", ".#HF..", "AAH.C.", "I...CD", "IEE.GD", "....GD"] }, // shortest 16, detours 8, direct play wins 0%
  { tier: "Medium", rows: [".BGGFK", "#BI.FK", "AAID..", "JCCDH.", "JEE.H.", ".#.LLL"] }, // shortest 17, detours 8, direct play wins 0%
  { tier: "Medium", rows: ["FF.G..", "IIIGCH", "AAB.CH", "L.B.C.", "LDDE.K", ".JJE.K"] }, // shortest 18, detours 9, direct play wins 0%
  { tier: "Hard", rows: ["...CCF", "I....F", "I.EAAK", "DDEH.K", "B.EHGG", "BJJ.#."] }, // shortest 18, detours 8, direct play wins 0%
  { tier: "Hard", rows: ["HHHDCE", "..JDCE", "AAJ.CE", ".B.II.", ".BFF..", "....GG"] }, // shortest 19, detours 9, direct play wins 0%
  { tier: "Hard", rows: ["..H#JJ", "..HEEE", "AABF..", "IDBFK.", "IDGGKC", "....#C"] }, // shortest 17, detours 9, direct play wins 0%
  { tier: "Hard", rows: ["..EEEH", "JJGB.H", "AAGB.H", "F.IIC.", "FDD#C.", "..KKC."] }, // shortest 20, detours 11, direct play wins 0%
  { tier: "Hard", rows: [".....D", "....JD", ".AABJ.", "EEIBJ.", "GKIFCC", "GKIFHH"] }, // shortest 19, detours 9, direct play wins 0%
  { tier: "Hard", rows: [".CBB#.", "#CH.F.", "AAH.F.", ".EE.FG", "..DDDG", "II...G"] }, // shortest 20, detours 11, direct play wins 0%
  { tier: "Hard", rows: ["E.H...", "E.HJFF", "AADJ..", "GGD.CI", ".BBBCI", "...#.I"] }, // shortest 21, detours 11, direct play wins 0%
  { tier: "Hard", rows: ["DDDCL.", "..GCLF", "AAGI.F", "BB.IH.", "K.EEH.", "KJJ.H."] }, // shortest 20, detours 10, direct play wins 0%
  { tier: "Hard", rows: ["DF.BII", "DF.BC#", ".FAAC.", "EEK.CH", "..KJJH", ".GGG.H"] }, // shortest 21, detours 10, direct play wins 0%
  { tier: "Hard", rows: ["...F..", "DDDFJ.", "AA.GJ.", ".HHGJB", "E.ICCB", "E.I..B"] }, // shortest 21, detours 12, direct play wins 0%
];
