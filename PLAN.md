# Brainteaser: the plan

A web app of puzzles that get progressively harder. Free, no accounts, progress saved on the player's device.
It may be packaged for the iPhone App Store later.

## Games
1. Lights Out (spatial): built
2. Number Sequences (numerical): built
3. Code Breaker (deduction): built. The secret code is random every time
4. Water Sort (planning): built. Needs close to the shortest solution for 3 stars.
   Levels are chosen to punish obvious pours, and add color-only, locked and pour-out-only tubes
5. Logic Grid (reasoning from clues): built. Every puzzle has one answer and never needs guessing
6. Memory Patterns (memory): built. The pattern is random every time. Twists: reversed, mirrored, turned, decoys
7. Treasure Heist (was Sliding Blocks; planning ahead): built. Levels are chosen for detours, not length, and some have fixed walls
8. Domino Regions (math): built. Every level has one solution. Harder levels need more looking ahead, not more dominoes.
   Tabs are rules for a whole region. Some levels also have totals for two neighboring squares
9. Truth and Lies (logic): built. Names and seats change every time. Hard levels add a joker who can say anything
10. Safe Path (logic): built. Never needs a guess. Harder boards hide numbers and say whether mines are side by side
11. Rule Machine (codes): built. The rule is random every time. Prove it by predicting 3 answers.
   Later machines have conditions, two inputs, or a memory
12. Safe Cracker (codes): built. One try at a combination from fixed clues. Ten safes per level.
    Later safes use keypad clues, either/or clues, and one false clue

When all 12 are built, group the home screen under headings.

Ideas for later: Balance Scales, Crowns, Make the Number, Cage Math, Picture Grid, Letter Math, Secret Message, Word Ladder, Group the Words, Mini Sudoku, Matchstick Math.

## Rules shared by every game
- 30 levels each: 10 Easy, 10 Medium, 10 Hard. Finishing a level unlocks the next.
- 3 stars for the fewest possible moves (or a first try), 2 for close, 1 for finishing. Using a hint limits you to 2.
- Up to 3 levels per game can be skipped at a time. Solving a skipped level gives that skip back.

## Mixed Bag
Picks a random game, never the same one twice in a row, at the player's current level in that game.
Wins count toward that game's normal progress. Moving on to a different game is free.
Once a game is finished, it offers skipped levels first, then levels without 3 stars, then any level.

## Steps
- [x] Choose games and platform
- [x] App shell: home, level picker, saved progress
- [x] Lights Out
- [x] Number Sequences
- [x] Code Breaker
- [x] Water Sort
- [x] Logic Grid
- [x] Memory Patterns
- [x] Sliding Blocks
- [x] Domino Regions
- [x] Truth and Lies
- [x] Safe Path
- [x] Rule Machine
- [x] Safe Cracker
- [x] Number Sequences and Rule Machine combined into Crack the Pattern: pick Easy, Medium or Hard
- [x] Crack the Pattern: added Scrambled Keypad and Find the Mistake
- [x] Sliding Blocks became Treasure Heist, with a temple look cut from the player's sample picture (tools/make_treasure_heist_art.html makes img/heist)
- [x] Code Breaker got a safe look cut from the player's sample picture: colors became metal symbol tiles and combination dials (tools/make_code_breaker_art.html makes img/safe)
- [x] Every level is open from the level page; the marked level is the one after the hardest level passed, and "Next level" still goes up one
- [ ] Group the home screen
- [x] Mixed Bag (replaces the daily puzzle and streaks)
- [ ] Polish: home screen icon, sound, animation
- [ ] Test with friends and adjust difficulty
- [ ] Release

## Adding a level
Open the game's levels file, such as `js/games/lights-out-levels.js`, and add a line at the END of the list.
Saved stars are stored by level number, so inserting in the middle would shift players' progress.

## Adding a game
1. Create `js/games/your-game.js`, using `lights-out.js` as the example.
2. Add it to the list in `js/games/index.js`.
The app supplies the menus, saving, hint button and skips. The game reports its status text and stars earned.
