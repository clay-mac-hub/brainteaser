// show: the numbers the player sees. answer: the next one.
// hint: a nudge, not the full rule. rule: shown after solving.
// Add new levels at the end.
export default [
  { tier: "Easy", show: [2, 4, 6, 8, 10], answer: 12, hint: "How far apart are the numbers?", rule: "Add 2 each time." },
  { tier: "Easy", show: [5, 10, 15, 20, 25], answer: 30, hint: "Think of counting on your hands.", rule: "Add 5 each time." },
  { tier: "Easy", show: [30, 27, 24, 21, 18], answer: 15, hint: "It shrinks by the same amount each time.", rule: "Subtract 3 each time." },
  { tier: "Easy", show: [1, 2, 4, 8, 16], answer: 32, hint: "Adding the same amount won't work. Try multiplying.", rule: "Double each time." },
  { tier: "Easy", show: [4, 11, 18, 25, 32], answer: 39, hint: "Subtract each number from the one after it.", rule: "Add 7 each time." },
  { tier: "Easy", show: [1, 4, 9, 16, 25], answer: 36, hint: "Try multiplying a number by itself.", rule: "Square numbers: 1×1, 2×2, 3×3, and so on." },
  { tier: "Easy", show: [96, 48, 24, 12, 6], answer: 3, hint: "What fraction of each number is left?", rule: "Halve each time." },
  { tier: "Easy", show: [2, 3, 5, 8, 12], answer: 17, hint: "The gaps are changing. Write them down.", rule: "Add 1, then 2, then 3, and so on." },
  { tier: "Easy", show: [1, 1, 2, 3, 5, 8], answer: 13, hint: "Look at two neighbors together.", rule: "Each number is the sum of the two before it." },
  { tier: "Easy", show: [2, 6, 18, 54, 162], answer: 486, hint: "Divide each number by the one before it.", rule: "Multiply by 3 each time." },

  { tier: "Medium", show: [2, 6, 12, 20, 30, 42], answer: 56, hint: "The gaps follow their own simple pattern.", rule: "The gaps are 4, 6, 8, 10, 12, 14. It's also 1×2, 2×3, 3×4, and so on." },
  { tier: "Medium", show: [100, 99, 97, 94, 90, 85], answer: 79, hint: "It falls a little faster each time.", rule: "Subtract 1, then 2, then 3, and so on." },
  { tier: "Medium", show: [1, 10, 3, 20, 5, 30], answer: 7, hint: "Read every other number.", rule: "Two sequences take turns: 1, 3, 5, 7 and 10, 20, 30." },
  { tier: "Medium", show: [2, 5, 4, 7, 6, 9], answer: 8, hint: "Two different steps take turns.", rule: "Add 3, then subtract 1, and repeat." },
  { tier: "Medium", show: [3, 5, 9, 17, 33], answer: 65, hint: "Each number is almost twice the last.", rule: "Double, then subtract 1." },
  { tier: "Medium", show: [1, 8, 27, 64, 125], answer: 216, hint: "Like the square numbers, but one step further.", rule: "Cube numbers: 1×1×1, 2×2×2, 3×3×3, and so on." },
  { tier: "Medium", show: [3, 4, 7, 11, 18, 29], answer: 47, hint: "Look at two neighbors together.", rule: "Each number is the sum of the two before it." },
  { tier: "Medium", show: [1, 2, 6, 24, 120], answer: 720, hint: "What do you multiply by each time? It changes.", rule: "Multiply by 2, then 3, then 4, and so on." },
  { tier: "Medium", show: [2, 3, 5, 7, 11, 13], answer: 17, hint: "What can these numbers be divided by?", rule: "Prime numbers: only divisible by 1 and themselves." },
  { tier: "Medium", show: [1, 4, 13, 40, 121], answer: 364, hint: "Each number is a bit more than three times the last.", rule: "Multiply by 3, then add 1." },

  { tier: "Hard", show: [5, 6, 12, 13, 26, 27], answer: 54, hint: "Two different steps take turns, and one isn't adding.", rule: "Add 1, then double, and repeat." },
  { tier: "Hard", show: [1, 1, 2, 4, 7, 13, 24], answer: 44, hint: "Two neighbors aren't enough. Look at more.", rule: "Each number is the sum of the three before it." },
  { tier: "Hard", show: [2, 12, 4, 24, 8, 48], answer: 16, hint: "Up, down, up, down. What are the two steps?", rule: "Multiply by 6, then divide by 3, and repeat." },
  { tier: "Hard", show: [1, 5, 14, 30, 55], answer: 91, hint: "Write down the gaps. You've met those numbers before.", rule: "The gaps are square numbers: 4, 9, 16, 25, 36." },
  { tier: "Hard", show: [1, 2, 2, 4, 8, 32], answer: 256, hint: "Look at two neighbors together, but don't add.", rule: "Multiply the two numbers before it." },
  { tier: "Hard", show: [4, 9, 25, 49, 121], answer: 169, hint: "What was squared to make each one?", rule: "The squares of the prime numbers 2, 3, 5, 7, 11, 13." },
  { tier: "Hard", show: [2, 3, 10, 15, 26, 35], answer: 50, hint: "Each number sits right beside a square number.", rule: "Square numbers, plus 1 then minus 1: 1+1, 4−1, 9+1, 16−1, and so on." },
  { tier: "Hard", show: [16, 23, 28, 38, 49, 62], answer: 70, hint: "What you add comes from the number itself. Look at its digits.", rule: "Add the number's own digits: 62 + 6 + 2 = 70." },
  { tier: "Hard", show: [2, 3, 8, 27, 112], answer: 565, hint: "Each step multiplies and adds, using the same number for both.", rule: "×1 +1, then ×2 +2, then ×3 +3, and so on." },
  { tier: "Hard", show: [1, 11, 21, 1211, 111221], answer: 312211, hint: "Don't calculate. Read each number out loud, digit by digit.", rule: "Each number describes the last one: 21 is \"one 2, one 1\", so next is 1211." },
];
