# QA record: Grace's Cinderella Story, version 7 (chapters 3 to 5)

November 27 to 28, 2026. This is the five-year-old gameplay QA that the project requires before every release, plus a code review. Two independent reviewers looked at the build before the fixes below: one played the map and chapters 3 to 5 as a five-year-old would (careful taps, random mashing, silent play, going home mid-chapter) at 1180x714 and 1024x768; one read the code for bugs. Both ran in a test browser (Chromium with touch). Neither could hear sound, and neither used a real iPad or Safari.

Every finding is listed with what was done. "Fixed" means changed in the build and checked again by me (automated check, measurement or screenshot, as noted). "Waived" means left as it is, with the reason.

## Play-through findings (five-year-old's point of view)

| # | Where | Finding | Outcome |
|---|---|---|---|
| K1 | Map | The badge for the next chapter did not pulse (two animations shared one name). | Fixed. New check: the ring animation runs and its opacity moves. |
| K2 | Map | Finishing chapter 5 alone made the narrator say she had helped with the whole story. | Fixed. The line after a chapter now points at the next unfinished chapter; the whole-story line plays only when all five are done. Checked both cases. |
| K3 | Map | After chapter 3 or 4 the words named the palace or clock while the sparkle landed elsewhere if chapter 1 was unplayed. | Fixed with K2: words and sparkle now use the same next chapter. |
| K4 | Chapter 3 | After a good ride, tapping Murphy only barked; no hand pointed at the arrow. | Fixed (the coach was still marked as driving). |
| K5 | Chapter 3 | Faint vertical lines in the grass where the wide-screen background joins. | Waived. I sampled the pixels on both sides of the join and the colours are identical; it is a one-pixel edge at some zoom levels. |
| K6 | Chapter 3 | The default coach rides away on the first try, so she may never see the silly wheels or the bonk. | Waived. Both are there to find, and nothing depends on them. Worth watching with Grace. |
| K7 | Chapter 4 | The bell game was slow and hard for a child who is not listening: each wrong bell cost about four seconds, and the lit-up help came only after three misses and started over each round. | Fixed. The help (bells light and bob one at a time and wait for her) now starts after two misses and stays on for the rest of the game. |
| K8 | Chapter 4 | Without sound there was no sign of whose turn it was. | Fixed. The bells are dimmed while they show the tune and brighten when it is her turn. Screenshots `screens/fix/c4-listen.png`, `screens/fix/c4-guided.png`. |
| K9 | Chapter 4 | The glow on the bell to tap was faint. | Fixed. That bell now also bobs up and down. |
| K10 | Chapter 4 | Murphy's pointing hand stayed over the gold button during the dance. | Fixed. |
| K11 | Chapter 4 | The three dance buttons are not explained. | Waived. Tapping one shows the dancers doing that step straight away. Worth watching with Grace. |
| K12 | Chapter 4 | Side walls changed colour at the wide-screen edges. | Fixed (the wall colours were stretched over the wrong height). Same fix for the parlour in chapter 5. |
| K13 | Chapter 4 | The tune strip overlaps the Prince's shoes. | Waived. It appears only while she is making her tune and the dancers stay readable. |
| K14 | Chapter 4 | The dance moves are small. | Partly fixed: the hop is higher and the sway is wider. The twirl is unchanged. |
| K15 | Chapter 4 | The story says the ballroom is dark; it is drawn bright. | Fixed. The line now says the ballroom is far too quiet. |
| K16 | Chapter 4 | Going home in the middle replays the story card and the chandeliers go dark again. | Waived. Chapters 1 and 2 behave the same way until a chapter has been finished once. |
| K17 | Chapter 5 | Gus under the rug popped out below the bottom of the screen. | Fixed. New check at four screen sizes: he is fully on screen. Screenshot `screens/1180x714-c5-rug-gus.png`. |
| K18 | Chapter 5 | Without sound, nothing showed that the urns, bushes and rug can be tapped. | Fixed. If she waits 20 seconds the hiding places wiggle one after another. It does not show which one is right. |
| K19 | Chapter 5 | The gold arrow covered Murphy in the parlour. | Fixed. Murphy sits on the left now. New check that the two do not overlap. |
| K20 | Chapter 5 | The silly lines for the wrong feet waited behind the instruction and arrived late. | Fixed for the three wrong-foot lines; they now speak at once. Waived for the frog, Gus and dust lines on the stairs, which are shared with chapter 1 and wait so that she hears the whole instruction first. |
| K21 | Chapter 5 | "Much too big for Gus! He could sleep in it" while Gus is drawn larger than the slipper. | Fixed. New words: "It does not fit Gus. He just wants his cheese!" |
| K22 | Chapter 5 | Cinderella is the obvious choice, so most rounds end in one tap. | Waived. Easy is fine here; the wrong feet are there for fun. |
| K23 | Chapter 5 | Going home from the parlour sends her back to the stairs. | Waived, as K16. |
| K24 | Chapters 3 to 5 | The on-screen words cover part of the picture. | Waived. Words show only for a line with no recording, or when a grown-up turns them on. |

Reviewer's verdict before the fixes: playable alone with narration in every chapter; without sound, not the map, the bell game or the stairs. K1, K7 to K9 and K18 were the reasons for the silent verdicts.

## Code review findings

| # | Finding | Outcome |
|---|---|---|
| C1 | Duplicate animation name stopped the next-badge pulse. | Fixed (same as K1). |
| C2 | A piece of praise that was waiting its turn could play after a later hint. | Fixed. A new instruction or hint clears waiting praise. |
| C3 | "Off they go!" and "They are dancing to your music" waited behind long instructions. | Fixed. Both now speak at once. |
| C4 | Wrong line on the map when chapters are played out of order. | Fixed (same as K2). |
| C5 | A double tap on a correct bell counted as a mistake. | Fixed. A repeat of the bell just accepted, within 0.45 seconds, is ignored. |
| C6 | The coach stayed "driving" after a good ride. | Fixed (same as K4). |
| C7 | The pumpkin drifted sideways as it grew, and the coach lifted off the road when the tall star was chosen. | Fixed. Measured before and after: the wheels now sit at the same height with all three tops, and the pumpkin grows in place. |
| C8 | The lids of the hiding places moved with a browser feature that older iPads may lack. | Fixed. They now use the same kind of movement as the rest of the game. |
| C9 | Bells and sound effects could be silent when the iPad's ring switch is off. | Fixed in code by asking Safari for playback sound. Not verifiable without a real iPad. |
| C10 | If the iPad puts the game in the background while the narrator is speaking, the game could wait forever. | Fixed. Coming back carries on. Not verifiable without a real iPad. |
| C11 | A hint ring could be cleared early by an older timer. | Fixed. |
| C12 | The narration script still listed two lines the game no longer uses ("still asleep", "pumpkin getting ready"). | Fixed. Removed from the script; the two recordings stay in `audio/`. |
| C13 | Chapter 2's ending said "We'll find out next time", which is no longer true. | Fixed. It ends "Let's go and see." and is recorded again. |
| C14 | A chapter is marked finished before she taps the arrow. | Waived. Chapters 1 and 2 do the same, and it protects her progress if she taps home instead. |
| C15 | The home button's distance from the notch does not scale with the stage. | Waived. It only moves the button a few points. |

## Round 2: the fixed build, with the real narrator recordings

A second independent reviewer played the fixed build as a five-year-old at 1180x714 (with the narrator and with sound off) and 1024x768, with about 230 screenshots. Headline: nothing blocking, she cannot get stuck anywhere, no script errors, and every recording played. All round 1 fixes were confirmed working except K8, which was only half working (R1).

| # | Where | Finding | Outcome |
|---|---|---|---|
| R1 | Chapter 4 | The bells were dimmed only for the first tune; after that, bells that had rung stayed bright, so the "wait, now your turn" cue was lost. | Fixed. New checks: bells dim during the instruction, during praise and during the round 2 tune, and are bright on her turn. |
| R2 | Chapter 4 | Bells looked bright but did nothing while the narrator was speaking. | Fixed with R1: the bells are dimmed whenever taps are not being taken. |
| R3 | Chapter 4 | Tapping Murphy on her turn replayed the tune with a hand but did not turn on the bell-by-bell help. | Fixed. Asking Murphy now turns it on. Checked. |
| R4 | Chapter 4 | With sound off and purely random tapping she did not finish in four minutes; following the glowing bell she finished in about 30 seconds. | Waived after R1 to R3. The glow, the bob and the dimming are the silent path. Worth watching with Grace. |
| R5 | Chapter 4 | A slow double tap (more than 0.45 seconds apart) on a right bell still counts as a miss. | Waived. A longer window would swallow real notes. |
| R6 | Chapters 3 to 5 | Pressing home in the middle means starting that chapter again (her coach and tune are kept). | Waived, as K16. |
| R7 | Chapter 5 | On the stairs the frog, Gus and dust lines still waited behind the instruction and arrived after the surprise had gone. | Fixed. On the stairs they now speak at once (in chapter 1 they still wait, as designed there). Checked. |
| R8 | Chapter 5 | The rug was the same red as the carpet and did not look like a hiding place. | Fixed. The rug is purple. Screenshot `screens/fix/r2-rug.png`. |
| R9 | Chapter 5 | After a wrong foot the seats ignore taps for about 2.7 seconds while the slipper flies back. | Waived. The slipper is visibly on its way back. |
| R10 | Chapter 3 | At 1024x768 Murphy's feet were 3 to 6 points from the bottom edge. | Fixed. Moved up; 11 points clear now. Checked. |
| R11 | Chapter 3 | Five fast taps on the pumpkin count as two. | Waived. It grows on each counted tap and needs only three. |
| R12 | Map | The pulsing ring was pale against the night sky. | Fixed. Brighter ring. Screenshot `screens/fix/r2-map-ring.png`. |
| R13 | Map | The pumpkin's glow is more eye-catching than the ring and stays on after chapter 3 is done. | Waived. Every chapter is open, so starting with the pumpkin is harmless. |
| R14 | Chapter 4 | After the dance two gold buttons show (play again, go on). | Waived. Either is safe. |

Reviewer's verdict for round 2, before the R fixes: alone with narration, yes everywhere; silent, yes for the map and chapters 3 and 5, "probably" for chapter 4.

The R fixes were checked by me with automated checks (`tests/r2fix.js`, 9 checks) and screenshots. They were not put through a third reviewer round.

## Automated checks after the fixes

See the release notes for the counts. Result files are in `results-final/` (the finished file with the real recordings) and `results/` (the source before the round 2 fixes, four sizes); the scripts are in `tests/`.

## Not covered by this QA

A real iPad, Safari, anyone listening to the sound, and Grace herself.
