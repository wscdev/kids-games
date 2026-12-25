# Puzzle Box design specification

As of 2026-12-25. This is agreed design. Unless marked otherwise it is not built yet.

## Status

| Item | State |
| --- | --- |
| Live site (GitHub Pages, `gh-pages` branch) | Version 2 |
| `main` branch | Version 4 work in progress plus this design folder |
| 30 profession avatars (`assets/avatars`) | Cut and ready |
| 56 icons (`assets/icons`) | Cut and ready |
| Splash animation (`design/splash-prototype.html`) | Working prototype |
| Day and night look | Mock-ups in `design/mockups` |
| Rules, levels and new games | Specified here, not built |

## Players and setup

- Setup takes one player or several. Name, age and avatar are typed on the device and stored only there. No names or ages belong in this repository.
- With one player the "Who's playing?" screen is skipped.
- In two-player games the second seat is a Guest: plain avatar, no profile, no coins. The device's player pays.
- Each device is independent. Nothing syncs.
- Avatars are chosen from swipeable pages.

### Age bands

A child sees only the games and levels of their band. Parent mode can move a child between bands.

| Band | Sees |
| --- | --- |
| 5 to 6 | Counting, Adding, Thinking, Word hunt, Secret code, Add Triangles. All open. No algebra, no clock. |
| 7 to 8 | Algebra first, then everything behind the unlock chain |
| 9 and up | The same games, starting higher on the dial |

The first time a game is opened, a placement round of about ten fast-climbing questions sets the starting difficulty. Algebra has a placement check that lets a child test out of chapters.

## Look and feel

- Readability comes first. iPad landscape is designed first, then portrait and phone.
- Two themes of one design. Day: cream background, pastel tiles, ink outlines. Night: navy background, saturated tiles, glowing gold.
- The theme follows the device setting; a sun/moon button overrides it per device.
- Puzzle boards are always dark ink on a light card. At night the card dims to grey-cream.
- One heavy rounded typeface. Four tile colours. Gold coins top right on every screen.
- Avatars and icons are die-cut stickers with white borders and navy outlines.

### Splash

- A closed cardboard box shakes, its four flaps open, and about 90 tiles burst out and float down like confetti, landing in a pile.
- Tiles carry only digits, letters, the signs + - x / = < > % and fractions, and an italic x.
- The name, the installed version number and Start sit on a solid card.
- Nothing is said when the app is up to date. When a newer version is reachable: "Version N is ready", an Update now button, and "Not now, just play".
- Updating shows progress, then reloads the splash with the new number.

## Rules for every game

### Difficulty dial

- Each child has a hidden skill number per game, 1.0 to 5.9. Whole numbers are the levels in the tables below.
- Every board is generated at that number. At 2.6, about 60% of items come from level 3 and 40% from level 2.
- After each board: clean and quick +0.3, clean but slow +0.1, several wrong tries or quitting -0.2. "Quick" is relative to that child's own pace.
- Target: about four in five answers right first try.
- The level shown to the child only goes up.
- Children cannot choose a level. Only parent mode can pin, cap or nudge the dial.
- A per-fact tally brings back individual facts that keep going wrong.

### Revision

- About one answer in four on every board comes from below the dial.
- Priority: facts once missed, then facts not seen for longest. Gaps stretch after each success (days, then weeks, then about a month) and collapse after a miss.
- Revision never crosses games. A Times board revisits only times facts.
- Revision answers pay at their own lower rate and do not move the dial up. A missed one is noted.

### Coins

- Each right answer pays by its own difficulty; roughly the level number.
- Finishing a board pays a bonus of twice the level number.
- Wrong answers never cost anything.
- Level 1 pays the same in every age band.
- Fun games cost 10 coins for the first game of the day and 20 for each one after. Battleships costs double.
- Choosing to play below the dial is impossible for children, so there is no coasting penalty beyond the dial itself.
- No cash values anywhere in the app.

### Quitting

- Leaving a board, or tapping New puzzle, after the first right answer and before 80% done costs 1 coin, after a confirmation.
- Past 80% leaving is free, but the finish bonus is lost.
- Coins never go below zero. Parent mode is exempt.
- Closing the app saves the board. It resumes next time, so closing is not a free exit.

### Beat the clock

- Ages 7 and up only. Opt-in on any game at any level, offered once the child is doing the level well.
- The first clock is just under the child's own usual time. Each win shortens the next by about 10%. Two misses in a row ease it one step.
- It stops at a floor for that game, level and age. Reaching the floor marks the level as mastered.
- Older children start with a shorter clock and have a lower floor.
- Bonus coins rise from 25% on the first clock to 100% at the floor. A missed clock still pays the normal coins.
- The clock is a second ladder at each level; the dial still moves on untimed play.

## Algebra and the unlock chain

Ages 7 and up. Algebra is the first, full-width tile. Add Triangles and Times Triangles are open from the start. Everything else is visible but locked, with the next unlock shown and the rest as closed mystery boxes.

- A chapter counts as done when its check is passed, about 8 of 10 right first try.
- After repeated failures a chapter re-teaches with easier examples.
- Nothing is ever re-locked. Parent mode ignores all locks.
- Practice inside a chapter uses the dial and includes earlier ideas. Every third chapter ends with a lightning round.

| Chapter | Idea | Opens when passed |
| --- | --- | --- |
| 1 | The mystery box | Every existing game, plus Hexagons, Cryptogram and the pattern games |
| 2 | The balance | Number pyramids |
| 3 | A letter is a box | Sum square, leading to Sudoku |
| 4 | Undo it | Code breaker |
| 5 | Boxes that match | Picture sums |
| 6 | The secret rule | Doubling tiles (coins) |
| 7 | A number next to a letter means times: 3x = 12 | Cage sums |
| 8 | Two steps: 2x + 3 = 11 | Make the target; Battleships (coins, double price) |
| 9 | Letters on both sides: x + 6 = 2x | Cross sums |
| 10 | More than and less than | Bigger-or-smaller squares |
| 11 | Two letters and grid points (x, y) | Picture grid |
| 12 | Stories into equations | Four in a row (coins) |

Chapters 1 to 6 exist. Chapters 7 to 12 are to be written. Three algebra games open with the lesson that teaches them: Balance, Secret rule, Mystery number.

## Games for ages 7 and up

### Add Triangles and Times Triangles

Two separate games. One board, one operation. Find three numbers where two make the third.

| Level | Add, ages 5 to 6 | Add, ages 7 to 8 | Times, ages 7 to 8 | Times, ages 9 and up |
| --- | --- | --- | --- | --- |
| 1 | Sums to 10 | Sums to 50, no carrying | 2 to 6 | 3 to 12 |
| 2 | Sums to 20 | Sums to 99, with carrying | 2 to 9 | 2 to 20 |
| 3 | Sums to 20, bigger board | Sums to 200 | 3 to 12 | Missing corner, to 12 |
| 4 | Sums to 50, no carrying | Missing corner, to 99 | 2 to 20 | Missing corner, to 200 |
| 5 | Doubles | Missing corner, to 200 | Missing corner, to 12 | |

Missing corner: two numbers are shown and the child writes the third. Board size, number of triangles and near-miss decoys grow with the level. A one-table practice mode drills the table a child misses most.

### Equation Search

Ages 7 and up. Mixed signs on one board; the child writes the sign and the equals.

| Level | Ages 7 to 8 | Ages 9 and up |
| --- | --- | --- |
| 1 | + and -, to 20, 6 x 6, 6 to find | + - x, tables to 9, 7 x 7, 10 to find |
| 2 | + - to 99, x tables 2 to 6, 7 x 7, 9 to find | + - x, tables to 12, 8 x 8, 12 to find |
| 3 | + - x, tables to 9, 7 x 7, 10 to find | Adds division |
| 4 | Tables to 12, sums to 200, 8 x 8, 12 to find | Two-step: 4 x 3 + 5 = 17 |
| 5 | Missing number: signs given, one number blank | |

### Fractions

Seven separate games behind one Fractions tile: Name it, Shade it, Compare, Make a whole, Fraction triangles, Find equals, Path. Not offered below age 6.

| Level | Ages 7 to 8 | Ages 9 and up |
| --- | --- | --- |
| 1 | Halves to eighths, any shape | Equal fractions, compare unlike |
| 2 | Up to twelfths; compare with same bottom or same top | Add and take away, same bottom |
| 3 | Equal fractions | Add and take away, different bottoms |
| 4 | Make a whole from mixed pieces | Simplify; mixed numbers |
| 5 | Bigger than one; number line | Fraction of a number |
| 6 | Fraction of a group, with pictures | |

### Boggle, English and Spanish

Separate games with separate dials. Ages 7 to 8: 4 x 4 growing to 5 x 5, words of three letters or more. Ages 9 and up: 5 x 5, four letters or more. Longer words pay more. A board is done at a target number of words that rises with the dial.

### Cryptogram, English and Spanish

Each letter is a symbol. Tap a symbol, pick a letter, and every copy fills in. Messages are original riddles, punchlines and facts.

| Level | Message | Letters given |
| --- | --- | --- |
| 1 | 3 to 4 short words | About half, including all vowels |
| 2 | 4 to 6 words | Vowels only |
| 3 | A sentence | Three common letters |
| 4 | A sentence | One letter |
| 5 | Two sentences | None |

### Hexagons

A hexagon has a hidden number in the middle that links each pair of opposite sides, each pair by its own operation (add, take away, times, and divide for ages 9 and up). The child finds the middle. Operations are mixed from level 1.

| Level | Hexagons | Middle | Missing sides per hexagon |
| --- | --- | --- | --- |
| 1 | 1 | One digit | None |
| 2 | 1 | Two digits | None |
| 3 | 1 | Either | One |
| 4 | 1 | Either | Two |
| 5 | 2 | Either | Up to two |
| 6 | 3 | Either | Up to two |
| 7 | 4 to 7 | Either | Up to two |

- A spoke with a blank side prints its sign. Complete pairs show no sign.
- Neighbouring hexagons share a side, so one answer feeds the next. A shared blank counts for both.
- Every board is verified at generation: exactly one solution, reachable without guessing.

### Sum square and Sudoku

A 3 x 3 grid holds the digits 1 to 9 once each. Row totals are printed on the right, column totals underneath. Missing digits are shown as x, y, z.

| Step | Missing |
| --- | --- |
| 1 | One |
| 2 | Two, in different rows and columns |
| 3 | Three, scattered |
| 4 | Two in the same row |
| 5 | Four or five, clustered |
| 6 | Some totals hidden as well |

After step 6 the totals go and the grid grows: 4 x 4, 6 x 6, 9 x 9 Sudoku.

### Other unlocked puzzles

All follow the common rules and scale by grid size or number of unknowns.

| Game | What it is |
| --- | --- |
| Number pyramids | Each brick is the sum of the two below; some are blank |
| Code breaker | Deduce a hidden colour code from clues; starts at three pegs, four colours |
| Picture sums | Each picture hides a number; row totals given |
| Cage sums | Small grid where outlined groups must add or multiply to a target |
| Make the target | Combine four numbers with + - x to hit a target |
| Cross sums | A crossword of sums |
| Bigger-or-smaller squares | Number grid with > and < between squares |
| Picture grid | Row and column clues reveal a picture; starts at 5 x 5 |

## Pattern games and coin-priced games

### Pattern games, ages 8 and up, gentle at level 1 for age 7

| Game | What the child does |
| --- | --- |
| Number patterns | Find the rule in a sequence. Levels: one operation; a growing step; two operations per step; two operations taking turns; woven or Fibonacci-style. Answer by next number, by a gap, then by building the rule from tiles |
| One line | Trace every line once without lifting. Stages: play; predict possible or not; discover the rule (zero or two dots with an odd number of lines); then "where must you start" and "add one line to make it possible" |
| Secret sorter | The app sorts by a hidden rule; the child tests examples and names the rule |
| Missing tile | Complete a 3 x 3 grid of shapes that change by row and column |
| Growing shapes | Dot patterns at stages 1 to 3; predict stage 4, then stage 10, then write the rule |
| Colour the map | Colour regions so neighbours differ, using as few colours as possible |
| Matchsticks | Move one stick to fix a sum or change a shape |
| Mirror | Draw the line of symmetry; count lines of symmetry; complete the other half across one, then two, lines |

### Coin-priced games

Dots and Boxes (up to 9 x 12, with chaos boards), Labyrinth, Doubling tiles, Battleships, Four in a row. They cost coins and do not earn them. The device opponent adapts with the dial.

## Games for ages 5 to 6

Spoken instructions throughout. All on the dial. No clock.

| Game | Steps |
| --- | --- |
| Counting | To 5, to 10, to 20, counting on and back, in 2s and 10s |
| Adding | To 5, to 10, to 18, missing number, taking away |
| Thinking | Patterns, odd one out, picture sudoku 3 x 3 and 4 x 4 |
| Word hunt | Three-letter words with words shown, then pictures only, then four-letter words |
| Secret code | The code key is on screen; look up each symbol to spell a word |
| Add Triangles | The 5 to 6 column above |

## Parent mode

- Entered by unscrambling a six-letter word drawn from about 400. Three misses lock it for a minute.
- Shows per child: coins, the real dial for each game with its history, what is due for revision, what has slipped, algebra progress.
- Controls: pin, cap or nudge any dial; move a child between bands; unlock a chapter; adjust coin rates and fun-game prices; add or remove coins.
- Ignores locks and coin prices, so two-player games are always available.
- App section: version, check for update, reload, edit players, clear learned handwriting.

## Build plan

| Stage | Contents |
| --- | --- |
| 1 | Shell: setup for one or more players, avatar picker, day and night, splash, coins, age bands, dial, revision, quit rule, parent mode |
| 2 | Existing games moved onto the new rules; triangles split in two; clock |
| 3 | Algebra unlock chain and placement; Hexagons; Sum square; Number pyramids; Code breaker; Picture sums |
| 4 | Pattern games; Cryptogram; Secret code |
| 5 | Algebra chapters 7 to 12 and their unlocks |

## Open points

- Creature avatars and a younger-children avatar set are not made yet.
- Voice for ages 5 to 6 uses the device's built-in voice; recorded clips are undecided.
- Handwriting recognition was improved in version 4 but has not been tested on a real device.
- Nothing here has been tried on a real iPad or Android phone.
