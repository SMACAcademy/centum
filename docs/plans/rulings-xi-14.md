# Rulings: examiner, XI-14 Waves (`phy11-14`)

Examined 2026-12-23. This is the chapter's one examiner reading, done under `docs/briefs/examiner-brief.md`, with the XI-12
and XI-13 rulings as precedent. Sources: `docs/content-plan.md` §3.1 row 14, `docs/research/` (CBSE, JEE and NEET lines),
`content/src/phy11-14/`, and the models `wave` and `sound`. The text of the 2026-27 reprint was not read through; a script
compared numbers with it (below).

A throwaway script outside the repo worked out the answer and every named mistake of the 38 generators again from the
printed prompt, with formulas written separately, for every distinct question that it drew: 3,061 from seeds 1 to 4000 before
the fixes, 3,062 from seeds 1 to 6000 after them. It found no wrong answer, no named mistake whose number is not that mistake,
none within 1.5% of the answer, and no repeated option. The distinct reasons and explanations of these questions were then
read, one sample of each wording: one was untrue for a part of the questions (Fixed 2). Worked by hand: the 38 hand-written
questions with the case study, the cards, the quick sheet, the lesson sums, the 12 checks, the three storyboards and the exam
forms of the nine lab modes. The predictions, challenges and watch steps were worked out with the models and compared with
the numbers in their texts. All these numbers are right. The assertion–reason and statement keys, hw 2 A, 9 A, 10 D, 12 B,
14 C, 16 A and 29 C, match, and no item has a false assertion with a true reason.

A second script compared all questions with every state that the labs' defaults, presets, predictions, challenges and watch
steps reach (1,849 states, worked out by the models) and with 127 pieces of text from labs, lessons, checks, cards, quick sheet
and hand-written questions: the answer with nearly all the givens, in any order, by quantity and unit. It left 112 matches of
17 kinds, and the list was read by kind. All are chance: one of the givens differs, or the same number means something else
(a wavelength for a length of string, for example), or the answer equals the given. The ratios of the sonometer, string and
air temperature questions were listed against the ratios that two lab states show. A script cannot see a ratio written in
words; the one real give-away was found by reading (Fixed 1).

A third script compared the numbers of all prompts, hand-written questions, checks and lesson examples with the reprint. It
found 13 pairs of common numbers near each other there, such as 5 and 12, and no question with its set of numbers.

## The author's eight points

1. **Ruling:** `wave-speed-string`, `reflection` and `string-two-changes` stay without `jee-adv`. — **Why:** JEE Advanced names
   the speed of sound in gases and the vibration of strings, not √(T/μ) and not reflection. JEE Main, NEET and CBSE name the
   speed of a travelling wave. — **Cost if wrong:** one tag on two concepts and one generator.
2. **Ruling:** the resonance tube keeps all four tags. — **Why:** it is a listed experiment of each. — **Cost if wrong:** one tag
   on `tube-speed` and hw 35.
3. **Ruling:** `speaker-silence` and hw 33 stay without `cbse11`. — **Why:** a path difference between two loudspeakers is an
   entrance form. — **Cost if wrong:** one tag each.
4. **Ruling:** the sign of the reflected wave stays taught by the test at x = 0. — **Why:** it holds for every form of the
   equation. The exam form of the lab, the generator and the lesson agree. — **Cost if wrong:** a few lines.
5. **Ruling:** both ways to count the harmonics of a closed pipe stay. — **Why:** both are in use, and each place says that only
   odd harmonics exist. — **Cost if wrong:** one line.
6. **Ruling:** marks 5, 3 and 3 for the derivations stay. — **Why:** hw 15, 21 and 24 practise them for the same marks, so the
   board level has each derivation. — **Cost if wrong:** three numbers.
7. **Ruling:** hw 32 stays. — **Why:** in the lab the source comes and the listener goes away; hw 32 has it the other way round
   and asks for a third person as well. — **Cost if wrong:** one item.
8. **Ruling:** hw 34 with 20 beats in a second stays. — **Why:** the explanation says that the ear hears a rough sound, which
   agrees with "about ten" in the lesson and hw 25. — **Cost if wrong:** one item.

## The controller's points

- **`pipe-harmonics` opens `standing`**, not `tube` (Fixed 4). — **Why:** the lesson, its derivation and most of its questions
  are about the harmonics of open and closed pipes, and the mode `tube` cannot show a missing harmonic. The tube as a second lab
  in the lesson was tried: it makes one block more than `content:check` allows. — **Cost if wrong:** "See it in the lab" after a
  `tube-speed` question opens `standing`, and the learner has to change the mode there.
- **General statements** were read one by one: medium and source, particle speed and its sign, the phase change at both kinds of
  end for displacement and pressure, nodes, harmonics and overtones, energy, beats, pressure and temperature, end correction,
  wax and filing, moving source against moving listener. Right, but for the phase in the lab (Fixed 3).
- **Tags and wording:** the Doppler effect carries `jee-adv` only and says "JEE Advanced" in lesson, card, quick sheet, lab and
  questions. No conflict was found.
- **Labs and lessons** use the same signs: a wave towards +x has unlike signs before x and t, a point on a falling slope of it
  rises (hw and model agree), and the speeds of source and listener are positive towards each other.

## Other rulings

- **Ruling:** `string-change` may ask for half the diameter (answer 2), though the lab shows that four times the mass per length
  halves the speed. — **Why:** the step from the diameter to the mass per length is the question. — **Cost if wrong:** one case.
- **Ruling:** the `beat-tune` cases with a fork of 256 Hz stay, though a learner can set 256 and 250 Hz in the lab. — **Why:** the
  lab does not say on which side the second note lies; that is the question. — **Cost if wrong:** a few rows.

## Fixed

- **Fixed 1:** The lesson on the speed on a string said that three times the diameter makes the wave three times slower. This is
  a case of `string-change`. It now has six times the diameter. — `lessons.ts`
- **Fixed 2:** `beat-count` explained "after this time one string has done exactly one oscillation more", also where the time
  given was several seconds with many beats. It now speaks of the time from one loud moment to the next. — `templates/heard.ts`
- **Fixed 3:** In the lab mode with two waves the phase φ is added to kx − ωt. For φ > 0 the second wave then runs behind the
  first, but the lab said "ahead", at the slider, at the phase of the sum and in the drawing. — `lab.ts`,
  `packages/lab-render/src/wave/renderer.ts`
- **Fixed 4:** The lesson on pipes opened the resonance tube, while it teaches open and closed pipes first. It opens `standing`,
  tells the learner to choose a pipe, and points to the tube where it is worked out. — `lessons.ts`
- **Fixed 5:** `speaker-silence` raised a pitch "from zero". It is now "from a very low note". — `templates/standing.ts`
- **Fixed 6:** `beat-pipes` needed two long divisions to three decimals. A hint now gives the form with one division. —
  `templates/heard.ts`
- **Fixed 7:** The quick sheet gave the amplitude formula without saying that both waves must run the same way. —
  `quick-sheet.ts`
- Three generators are v2 and re-pinned: `beat-count`, `beat-pipes`, `speaker-silence`. The chapter map follows. —
  `content/content-hash.json`, `docs/chapters/physics-11-14.md`

## Checks

The scripts were run again after the fixes. Typecheck, lint, `content:check`, the four test projects and the originality audit
are run on the commit itself; their results are in the examiner's report. The drawings were checked only by reading the code of
the renderers. No lesson or lab was looked at in a browser, and the end-to-end tests were not run.

## Verdict

**READY:** move `phy11-14` to the registry, once the checks on the commit pass. Nothing is blocking.
