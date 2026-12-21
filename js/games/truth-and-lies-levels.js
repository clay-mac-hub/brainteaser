// The format is explained in truth-and-lies-rules.js. Every level has exactly one answer.
// Add new levels at the end.
export default [
  { tier: "Easy", says: [["both",1,0,"L"],["either",0,1,"L"]] }, // work 2
  { tier: "Easy", says: [["same",1,0],["differ",0,1]] }, // work 2
  { tier: "Easy", says: [["both",2,0,"T"],["is",0,"T"],["is",0,"L"]] }, // work 5
  { tier: "Easy", says: [["both",1,2,"L"],["is",2,"L"],["either",1,0,"L"]] }, // work 5
  { tier: "Easy", says: [["same",2,1],["is",0,"L"],["either",1,2,"T"]] }, // work 5
  { tier: "Easy", says: [["exactly",2,"L"],["is",0,"L"],["either",1,0,"T"]] }, // work 5
  { tier: "Easy", says: [["exactly",1,"L"],["is",0,"T"],["same",1,0]] }, // work 5
  { tier: "Easy", says: [["differ",1,2],["odd","L"],["least",2,"T"]] }, // work 5
  { tier: "Easy", says: [["both",3,0,"T"],["either",3,1,"T"],["differ",1,0],["same",1,2]] }, // work 9
  { tier: "Easy", says: [["same",3,2],["both",0,3,"T"],["least",2,"T"],["is",2,"L"]] }, // work 10
  { tier: "Medium", says: [["is",2,"L"],["would",0,2,"L"],["is",1,"L"]] }, // work 5
  { tier: "Medium", says: [["is",1,"L"],["would",0,2,"L"],["is",1,"T"]] }, // work 5
  { tier: "Medium", says: [["either",3,0,"T"],["odd","T"],["same",3,1],["either",1,0,"L"]] }, // work 9
  { tier: "Medium", says: [["would",3,1,"L"],["both",2,1,"T"],["would",0,1,"L"],["same",0,2]] }, // work 9
  { tier: "Medium", says: [["least",3,"T"],["would",3,2,"T"],["both",1,3,"T"],["exactly",3,"T"]] }, // work 10
  { tier: "Medium", says: [["would",2,3,"L"],["either",2,0,"T"],["least",3,"T"],["is",2,"L"]] }, // work 10
  { tier: "Medium", says: [["either",3,1,"L"],["exactly",4,"T"],["is",1,"T"],["least",2,"L"],["both",2,1,"L"]] }, // work 12
  { tier: "Medium", says: [["would",2,3,"L"],["odd","T"],["either",1,3,"L"],["exactly",1,"L"],["exactly",2,"L"]] }, // work 13
  { tier: "Medium", says: [["differ",1,2],["same",0,4],["differ",1,4],["both",4,2,"L"],["would",0,2,"T"]] }, // work 14
  { tier: "Medium", says: [["least",3,"T"],["both",4,1,"T"],["least",3,"L"],["exactly",2,"L"],["would",3,0,"L"]] }, // work 15
  { tier: "Hard", joker: true, says: [["both",1,0,"L"],["is",2,"L"],["both",0,2,"L"]] }, // work 9
  { tier: "Hard", joker: true, says: [["both",2,0,"L"],["either",0,1,"L"],["is",1,"T"]] }, // work 9
  { tier: "Hard", joker: true, says: [["not",1,"J"],["both",2,1,"L"],["either",3,1,"T"],["both",2,0,"L"]] }, // work 14
  { tier: "Hard", joker: true, says: [["exactly",3,"L"],["is",0,"J"],["both",0,2,"L"],["not",2,"J"]] }, // work 18
  { tier: "Hard", joker: true, says: [["not",2,"J"],["not",1,"J"],["exactly",2,"T"],["either",0,1,"T"]] }, // work 21
  { tier: "Hard", joker: true, says: [["both",1,3,"T"],["either",2,3,"T"],["least",3,"L"],["least",2,"L"]] }, // work 22
  { tier: "Hard", joker: true, says: [["either",3,0,"L"],["is",2,"T"],["both",4,3,"T"],["not",2,"J"],["both",1,2,"L"]] }, // work 26
  { tier: "Hard", joker: true, says: [["not",4,"J"],["odd","L"],["exactly",4,"L"],["least",2,"L"],["either",2,3,"T"]] }, // work 29
  { tier: "Hard", joker: true, says: [["both",2,4,"L"],["exactly",1,"L"],["least",3,"L"],["least",2,"L"],["odd","L"]] }, // work 38
  { tier: "Hard", joker: true, says: [["least",3,"L"],["exactly",4,"T"],["either",1,3,"L"],["odd","L"],["exactly",1,"L"]] }, // work 38
];
