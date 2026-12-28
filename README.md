<p align="center">
  <img src="assets/branding/logo.png" width="180" alt="ChakuChaku">
</p>

<h1 align="center">ChakuChaku · JLPT N5</h1>

<p align="center"><strong>Build Japanese step by step with focused, adaptive JLPT N5 practice.</strong></p>

<p align="center">
  <a href="https://kivutar.github.io/chakuchaku/"><strong>Try the web app →</strong></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://apps.apple.com/app/id6803144387"><strong>Download for iOS ↗</strong></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://play.google.com/store/apps/details?id=com.kivutar.chakuchaku"><strong>Download for Android ↗</strong></a>
</p>

ChakuChaku brings Hiragana, Katakana, Kanji, vocabulary, grammar, and
conjugation into one calm daily practice loop. Adaptive FSRS reviews focus on
what is due, progress stays on your device, and the app works in English or
French with optional audio and offline access. No account is required.

The web homepage introduces the learning method and curriculum, with a small
interactive exercise preview and English, French, Filipino, and Vietnamese copy.
Filipino and Vietnamese are available through the FIL and VI buttons or
`?lang=fil` and `?lang=vi`, respectively; the study
app and its learning content remain available in English and French. Its source is
`landing.html`, `landing.css`, and `landing.js`. Study routes such as `/grammar`
and `/hiragana` open directly on an exercise selected for the learner’s level,
pace and review history. `npm start` serves the landing page at `/`.
`npm run build:static` includes it as the published homepage.
`npm run build:native` (also used by `native:sync` and iOS releases) keeps the
study app as the native launch screen. The existing `index.html` remains the
shared source for study routes and native launches.

The `/review` route gathers every previously encountered card due that day
across all six study sections. Its progress bar counts individual SRS knowledge
units, so one word or sentence can clear several units; failed units are mixed
back into the same session until answered successfully.

### Numbers & counters

Open **Vocabulary → Numbers & counters** for unlimited practice, or
**Vocabulaire → Nombres et compteurs** in French. After the introductory
vocabulary card, ordinary reviews also generate fresh quantities for each
of the 22 N5 and 2 N4 counters that take a single quantity. Ages use 歳.
Age groups (～代) stay in regular vocabulary. The generator runs offline without AI or audio.

- Translate a quantity into its full kana reading, or translate kana into
  digits and a unit in English or French. Calendar months accept names.
- Choose a counter and a range, or leave both on automatic. The range grows
  as you get numbers right. The largest band includes 億 and 兆. Clock times,
  dates and ages stay within realistic limits.
- Tap either part of the correction to change its grade. Number accuracy
  guides the range. The counter grade updates the original vocabulary card.
  Extra drills on cards scheduled for later or beyond the daily new-card
  allowance stay in history without changing their schedule.

The reading tests include examples from the Japan Foundation’s
[Irodori materials](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_L01.pdf)
and cover pronunciation changes such as those in the guides to
[匹](https://www.tofugu.com/japanese/japanese-counter-hiki/),
[本](https://www.tofugu.com/japanese/japanese-counter-hon/),
[分](https://www.tofugu.com/japanese/japanese-counter-fun/) and
[日](https://www.tofugu.com/japanese/japanese-counter-ka-nichi/).

### Daily course

The `/course` route introduces new knowledge units deliberately, using the
selected study level and daily learning pace. Its overview shows today's
actual introductions per category and an approximate remaining goal; contextual
extras receive the same normal grades. Starting the course targets unseen
units directly in the existing contextual exercises. Each first graded attempt
introduces its unit into the normal FSRS schedule, including failed answers.
Introductions in other sections consume the same allowance, so reopening the
course resumes today's progress without another quota or separate saved state.
The daily kana allowance is shared between Hiragana and Katakana (3 for Gentle,
5 for Balanced, 10 for Intensive); grading and mastery thresholds are unchanged.
Reviews-only pauses the course; Unlimited makes all remaining eligible units
available. Course exercises stay at or below the selected level, while existing
higher-level cards remain available in Reviews. The review completion screen links directly to the daily course,
while Keep practicing retains its mixed study behavior.

<p align="center">
  <img src="assets/store/google-play/phone/store-phone-1.jpg" width="31%" alt="ChakuChaku grammar lesson">
  <img src="assets/store/google-play/phone/store-phone-2.jpg" width="31%" alt="ChakuChaku Hiragana exercise">
  <img src="assets/store/google-play/phone/store-phone-3.jpg" width="31%" alt="ChakuChaku Katakana exercise">
</p>

## Learning coverage

Grammar lessons reveal prompts character by character, display
furigana and token details, and accept translations in either direction.
Hiragana lessons use complete N5 vocabulary words in both Hiragana-to-rōmaji
and rōmaji-to-Hiragana directions, then grade every kana mechanically. Katakana
uses a curated beginner vocabulary pool, reversible IME spellings for long
vowels and foreign sounds, and a concealed meaning hint. Its recognition-heavy
seven-exercise cadence shows five Katakana-to-rōmaji prompts—four full words
and one standalone item—plus one
Hiragana-to-Katakana prompt, and one rōmaji-to-Katakana prompt. Paired prompts
review every valid Hiragana and Katakana unit in the word. Statistics retain
every graded position; SRS folds repeated units into one conservative update.
Vocabulary alternates Japanese-to-English and English-to-Japanese prompts,
grades curated answer forms locally, and schedules one shared card per word.
Kanji exercises use complete beginner words in alternating word-to-reading and
reading-to-missing-character directions. All 288 characters in the cumulative
N5–N4 curriculum are active, have their own FSRS cards, and reveal original visual
meaning and reading mnemonics in English or French. Kanji-only example words
fill the few gaps in the N5 vocabulary inventory without entering its SRS.
Conjugation exercises reuse 48 beginner verbs and 80 adjectives across 88
independently scheduled rules: polite and plain forms, the `～ば` conditional,
polite and plain volitional verbs, potential and passive forms, beginner
て-forms, adjective adverbial forms, and the `行く` and `いい` exceptions.
Answers accept Japanese writing, hiragana, or rōmaji and are graded locally.
A single top menu switches study sections and provides settings, SRS progress
statistics, exercise history, and a project link.

The Reading section offers a searchable, level-filtered library, with eight
stories per page and shareable links such as `/reading/?story=my-first-library-card`.
Each story has furigana, dictionary helpers, sentence audio, and bilingual
comprehension questions with evidence-based corrections. Reading and its quiz
never update learner SRS, exercise history, or learning statistics.
Every current story sentence also appears in Grammar in both recognition and
production directions, with English/French translations and production hints.
These grammar exercises update the existing grammar cards normally and reuse
the story's Japanese text, furigana, and audio; no new knowledge units are added.

Author stories in `data/source/readings.json`: aim for around twenty sentences,
not an exact count. Review the narrative, level-appropriate vocabulary, furigana,
questions, and each sentence's explicit `grammarPointIds` before generating its
audio with `npm run voices -- --target reading --limit COUNT`. Existing audio
and sentences marked `skipVoiceGeneration` are retained/skipped. Grammar cards
may borrow a `readingSentenceId`; their tags must match the canonical sentence
and their voice is shared, never generated a second time.

Ordinary grammar cards with identical Japanese and narration text can declare
`audioSourceId` to share a recording. For example, a production card can use its
recognition counterpart's audio while keeping its own exercise ID and SRS
history. Content preparation validates the reference and text; voice generation
processes only the owner. The first 95 references restore playback after
answering production exercises, using existing recordings.

`npm run content` also generates `data/reading-coverage.md` and
`data/reading-coverage.json`. These internal editorial reports count sentences
and stories per grammar point, include zero-count gaps at each level, and keep
coverage separate from learner mastery. Explicit tags record selected usages
actually present, not an exhaustive automatic analysis of every construction.

## Architecture

The deployed app is fully static. By default the browser only loads HTML, CSS,
JavaScript, JSON, and M4A files. It does not tokenize text, read a project API
key, run Node.js, or require a backend. Learners may optionally provide their
own OpenAI key in Settings for grammar autocorrection or
[AI sentences](docs/ai-grammar.md). The two features are independent.
AI sentences use GPT-6.2 Sol with low reasoning effort for composition and
review. The app selects practice goals locally and checks generated tokens,
readings, grammar spans and dictionary links. Each generation makes at most
two paid requests and adds no audio.

The web release is also an installable Progressive Web App. Its versioned
service worker caches the application shell and lesson data for offline study.
Voice files are cached only after playback, avoiding an unnecessary download of
the complete narration collection. Capacitor builds disable service-worker
registration because their reviewed `dist/` assets are bundled locally.
The native apps persist SRS, history, and settings through Capacitor Preferences
and expose versioned progress backup/import controls. On mobile, exports use the
system share sheet; the learner chooses the destination.

Development-time generation is split from the browser runtime:

| Path | Purpose | Git status |
| --- | --- | --- |
| `data/source/exercises.json` | Authored exercises, solutions, grammar references, and optional ambiguity overrides | Committed |
| `data/jlpt-n5-grammar.json` | Canonical flat grammar inventory, retaining its legacy filename | Committed |
| `data/jlpt-n5-conjugation.json` | Curated verbs/adjectives and their inflection classes | Committed |
| `data/grammar-coverage.md` | Generated checklist of grammar points covered by exercises | Committed |
| `data/source/n4-grammar-inventory.json` | Audited N4 grammar families, integration state, and non-exhaustive source evidence | Committed |
| `data/source/locales/fr/n4-grammar-inventory.json` | French names and objectives for every planned N4 grammar point | Committed |
| `data/jlpt-n5-vocabulary.json` | Multi-level synthetic vocabulary inventory (legacy filename) | Committed |
| `data/source/open-anki-jlpt-n4.csv` | Pinned upstream N4 vocabulary snapshot used by the importer | Committed |
| `data/source/kanji-curricula.json` | Per-level kanji curriculum and mnemonic source manifest | Committed |
| `data/source/rikkyo-n5-kanji.json` | Rikkyo's staged 209-character N5-equivalent curriculum | Committed |
| `data/source/jlpt-n4-kanji.json` | Pinned 170-character N4 reference and the metadata used to derive its 79-character delta | Committed |
| `data/jlpt-n5-kanji.json` | Generated kanji metadata used by lessons and Statistics | Committed |
| `data/kanji-contexts.json` | Kanji-only example words for curriculum coverage gaps | Committed |
| `data/source/kanji-components.json` | Default English keyword for every visual mnemonic component | Committed |
| `data/source/kanji-mnemonics.json` | Original visual, meaning, reading, and anchor-word memory aids, with optional per-kanji `componentLabels` | Committed |
| `data/source/n4-kanji-mnemonics.json` | Original English mnemonic layer for the N4 kanji delta | Committed |
| `data/source/locales/fr/kanji-components.json` | Default French component keywords | Committed |
| `data/source/locales/fr/kanji-mnemonics.json` | French mnemonic prose and matching per-kanji component labels | Committed |
| `data/source/locales/fr/n4-kanji-mnemonics.json` | Original French mnemonic layer for the N4 kanji delta | Committed |
| `data/kanji-mnemonics.json` | Generated browser-ready English mnemonic catalogue | Committed |
| `data/locales/fr/kanji-mnemonics.json` | Generated browser-ready French mnemonic catalogue | Committed |
| `data/exercises.json` | Generated browser-ready exercises with tokens | Committed |
| `srs.js` | Local FSRS card persistence and grammar-point scheduling | Committed |
| `learning-stats.js` | Versioned local encounter history and aggregate counters | Committed |
| `statistics.js` | Derived SRS progress, result history, streak, and exposure metrics | Committed |
| `autocorrect.js` | Optional browser-side OpenAI grammar assessment | Committed |
| `ai-grammar.js` | Personalized grammar practice, generation and bilingual hint validation | Committed |
| `hiragana.js` | Hiragana word selection, mora segmentation, and deterministic grading | Committed |
| `katakana.js` | Katakana selection, IME-safe romanization, and deterministic grading | Committed |
| `kanji.js` | Contextual Kanji selection, reading normalization, and deterministic grading | Committed |
| `vocabulary.js` | Bidirectional vocabulary selection, normalization, and deterministic grading | Committed |
| `counters.js` | Number readings, randomized counter exercises and grading by component | Committed |
| `conjugation.js` | Polite/て-form generation, reusable point mapping, and deterministic grading | Committed |
| `assets/voices/{grammar,vocab}/*.m4a` | Generated AAC narration used directly by the browser | Committed when available |

Kanji component keywords are defaults, not automatic etymologies. When a shape
has a different role in a particular character (for example 月 in 青), add
`componentLabels` for that entry in both the English source and its French
localization, using the same component keys. Distinguish a visual resemblance
from a historical meaning or sound clue in the label and story.

`scripts/prepare-content.js` runs Lindera with IPADIC during development. It
tokenizes each sentence, searches the complete vocabulary dictionary, narrows
homographs by part of speech, and generates the lesson and token vocabulary IDs.
It also derives conservative token ranges for grammar patterns that have one
unambiguous location in the Japanese sentence. Lindera is therefore a
development dependency only.

The browser loads `jlpt-n5-vocabulary.json` and resolves tooltip meanings from
those token vocabulary IDs. Exercise files never duplicate readings or English
glosses, and they do not list vocabulary IDs manually. Vocabulary entries may
declare `variants` for alternate spelling and `inflections` for possible forms
the tokenizer cannot reliably derive. An inflection may opt into
`allowPartOfSpeechMismatch` when Lindera assigns that exact form the wrong part
of speech; other forms remain strictly matched.

If global lookup produces more than one compatible entry, generation fails with
the candidates. The source lesson can then add only the required disambiguation:

```json
"vocabularyOverrides": {
  "surface form": "vocab-id",
  "repeated form#2": "vocab-id"
}
```

Sentence-specific Lindera analysis corrections belong beside the authored
lesson instead of in tokenizer code:

```json
"tokenOverrides": {
  "surface form": { "category": "verb" },
  "repeated form#2": { "category": "auxiliary" }
}
```

Token overrides accept only `category` and `reading`. Missing words, invalid
overrides, redundant overrides, and unresolved ambiguities are reported during
`npm run content`. The `#2` suffix targets one occurrence when a written form
appears more than once.

`scripts/generate-voices.js` creates stable M4A filenames for lessons,
vocabulary, and conjugated solutions. It keeps a valid existing voice, restores a valid matching WAV from
the legacy `.cache/speech/` directory, or calls OpenAI when the file is missing,
silent, or implausibly long. Every generated WAV is validated before being
compressed to mono AAC-LC. Vocabulary requests explicitly provide the intended
reading plus the spelling, English meaning, and part of speech, so homographs
use the requested pronunciation with enough lexical context. Word clips use a
stricter duration profile and reject excessive leading, internal, or trailing
silence. Harmless silence at the outer edges is trimmed with safety margins
before those strict checks, preventing a clean pronunciation from wasting an
API request. The current speech configurations are kept in that script so each
item produces a consistent cache identity.

All grammar and reading sentences have local narration. The normal test suite
requires every sentence's audio file to exist and be nonempty, including shared
recordings used by production answers. Generate narration before publishing new
sentences; `npm run test:voices` also decodes and validates available recordings.

`scripts/serve.js` is an allowlisted local preview server. It is not an
application backend and accepts only `GET` and `HEAD`. In particular, it cannot
serve `.key`, source data, development scripts, or an `/api/*` endpoint.

## Setup

Install the dependencies:

```sh
npm install
```

Generate tokenized lesson data after changing the authored content:

```sh
npm run content
```

Generate or restore missing voices:

```sh
npm run voices
```

For a cautious test run, cap the number of new OpenAI generations. Valid local
voices and files restored from the local cache do not consume this limit:

```sh
npm run voices -- --limit 1
npm run voices -- --limit 3
```

To replace one known-bad recording without reusing its existing file or legacy
cache entry, select its exact source ID explicitly:

```sh
npm run voices -- --id left-home-without-key --force
```

Vocabulary generation is a separate, explicitly bounded command. It processes
core entries before supplemental entries and kanji-only context words. It uses
the stable path `assets/voices/vocab/<romaji>.m4a`. Homophones use curated semantic names
such as `ame-rain.m4a` and `ame-candy.m4a`; one older unambiguous base filename
may be retained when a newly added homophone receives the semantic suffix.
Unsafe names, unresolved collisions, duplicate paths, and unnecessary overrides
fail validation. Unlike lesson generation, it refuses an implicit unlimited run:

```sh
npm run voices:vocabulary -- --limit 1
npm run voices:vocabulary -- --limit 3
npm run voices:vocabulary -- --all
```

Use the zero-cost coverage mode to inspect validated, missing, invalid, skipped,
and core/supplemental/kanji-context totals without contacting OpenAI. Kanji contexts
reuse the existing vocabulary recording when the spelling and reading match.
Every existing word M4A is decoded and checked with the same strict profile used during generation, so
the command can take longer as coverage grows:

```sh
npm run voices:vocabulary -- --coverage
```

Conjugation generation uses the same short-clip checks and requires an explicit
limit or `--all`. Each file is named from its conjugated reading and base-word
slug, so homophones remain distinct. A small batch is spread across the
conjugation points before filling in further words. Solution audio is offered
only after an answer is submitted; unavailable recordings have no speaker.

```sh
npm run voices:conjugation -- --limit 1
npm run voices:conjugation -- --limit 100
npm run voices:conjugation -- --id conjugation-godan-polite-present-vocab-40179481fcf6 --force
```

Voice generation reads `OPENAI_API_KEY` first and otherwise reads `.key` in the
repository root. Both `.key` and `*.key` are ignored. The file may contain either
the bare key or `OPENAI_API_KEY=...`. The key is read only by the development
script and must never be added to browser code or generated data.

Run both generators together:

```sh
npm run generate
```

Existing M4A files are deliberately kept. To regenerate one after changing its
text or voice settings, remove that lesson's M4A and run `npm run voices` again.
Set `"skipVoiceGeneration": true` on a source exercise when a known model
failure should be skipped by future batches. Apply it to recognition and
production variants that speak the same Japanese text.

## Running

Start the static preview:

```sh
npm start
```

Open http://127.0.0.1:4173. Set `PORT` to use another port. The study sections
also have direct URLs:

```text
http://127.0.0.1:4173/review
http://127.0.0.1:4173/grammar
http://127.0.0.1:4173/conjugation
http://127.0.0.1:4173/hiragana
http://127.0.0.1:4173/katakana
http://127.0.0.1:4173/vocabulary
```

Build the shared PWA output and synchronize it into both native projects:

```sh
npm run native:sync
npm run android:open
npm run ios:open # requires macOS and Xcode
```

The post-copy hook keeps the iOS bridge edge-to-edge while its native launch
screen is visible, so the held splash remains aligned with the system launch
screen. Android retains its non-overlay status-bar configuration. The app UI
uses CSS safe-area insets on both platforms.

The complete architecture and current store checklist live in
[`docs/mobile-plan.md`](docs/mobile-plan.md) and
[`docs/store-release.md`](docs/store-release.md).

To test only production exercises (English prompt, Japanese answer), open:

```text
http://127.0.0.1:4173/?type=production
```

The query parameter only filters the exercise pool; it is not a saved learner
setting. Remove it to restore normal SRS selection across both exercise types.

Production inputs use the pinned WanaKana browser bundle to convert IME-style
romaji to kana as the learner types. Native kana and kanji input remains valid.
As with a Japanese IME, particles must be typed by spelling: `ha` produces `は`
and `wo` produces `を`. The converter is unbound for English recognition input.

## Hiragana exercises

The Hiragana section builds its exercise pool at runtime from complete `core`
entries in `jlpt-n5-vocabulary.json`. Katakana spellings, affixes, and readings
with prolonged sound marks are excluded so this section does not teach a
Katakana word as though its normal spelling were Hiragana. The preferred
written form and English meaning are shown with every prompt. Generated
vocabulary narration is shared with its Hiragana exercise when the packaged M4A
is available.

Exercise directions alternate after each completed attempt. WanaKana provides
the displayed rōmaji and IME-style input conversion, but answer assessment is
local and deterministic. The grader normalizes case and common punctuation,
aligns the learner's answer to the expected word, and returns `Good` or `Again`
for every Hiragana part. Contracted sounds such as `みゅ` are one part, as are
standalone `ん` and small `っ`. If the same part occurs more than once, any
failed occurrence makes that part's single SRS review a failure.

## Vocabulary exercises

The Vocabulary section uses every `core` and `supplemental` entry in the shared
inventory. It alternates Japanese-to-English recognition with
English-to-Japanese recall. Japanese prompts show a reading when it differs
from the written form; English prompts hide the reading and show only the part
of speech to disambiguate meanings such as noun and adjective senses.

Assessment is local and deterministic. English answers accept the curated
gloss and its explicit comma-, semicolon-, or slash-separated alternatives,
with harmless case, article, punctuation, and spacing differences normalized.
Japanese answers accept the canonical written form, reading, declared variants,
and exact same-meaning synonyms with the same part of speech. Both directions
update the same vocabulary FSRS card and appear in History, the global result
chart, completed-exercise totals, and Vocabulary statistics.
Japanese-to-translation prompts offer generated word narration when its M4A is
included in the build. The same recording is reused by matching Kana word
exercises. Translation-to-Japanese prompts keep audio hidden until submission,
then show a compact speaker beside the revealed Japanese answer.

## Conjugation exercises

The Conjugation section asks for one inflected form of a complete beginner verb or
adjective. Its verb curriculum contains the four common polite forms (`～ます`,
`～ました`, `～ません`, and `～ませんでした`) for godan, ichidan, `する`,
and `来る` verbs, plus every regular て-form sound-change family and irregular
`行く`, plus polite volitional `～ましょう`. It also drills the plain negative,
plain past, plain past-negative, and `～ば` conditional forms. At N4 it adds
plain volitional, potential, passive, causative, causative-passive, and direct
imperative transformations for all four verb classes, including the shortened
godan causative-passive, written imperative alternatives `～よ` and `せよ`, and
irregular `くれる → くれ`. It also covers negative conditionals and connective
forms such as `行かなければ` and `行かなくて`. Adjectives in い
and な use the corresponding polite forms, plain past and negative forms, their
`～くて` / `～で` connective forms, and their `～く` / `～に` adverbial forms,
conditional and negative-connective forms, with the irregular `いい → よ…`
transformations tracked separately.

Progress belongs to the reusable rule, not the particular verb. For example,
correctly forming either `飲んで` or `遊んで` reviews the same
`～む・ぶ・ぬ → ～んで` card. The deterministic grader accepts the written
form, its hiragana reading, and rōmaji converted through WanaKana. Conjugation
has its own FSRS bucket, Statistics tab, history ratings, and global activity
counts. Equivalent polite negatives are accepted, such as `高くないです` and
`高くありません`, or `静かではありません` and `静かじゃないです`.

## Kanji exercises

The Kanji section covers Rikkyo's complete 209-character B6-B4 foundation plus
the 79 characters missing from the pinned N4 reference, for 288 total. Each
character is practised inside a complete word instead of as an isolated list of
dictionary readings. The app prefers the N5 core vocabulary and uses a small,
separate Kanji-only context catalogue for characters without a suitable core
word. Those examples do not become vocabulary SRS cards. Directions alternate:
a Kanji word asks for its complete reading, then a word reading and a `□` context
ask for the missing target character. The optional meaning hint remains
concealed until requested.

Assessment is local and deterministic. Reading answers accept kana or rōmaji
after normalization; missing-character answers must match the one target Kanji.
The result starts as `Got it` or `Not yet` and remains manually overridable. Only
the target Kanji updates its FSRS card, while every Kanji present in the context
is counted as encountered. Packaged vocabulary audio stays hidden until the
solution is revealed, where it can play automatically according to Settings.
The result also reveals the target's visual components, an original story that
connects them to its meaning, useful level-appropriate reading mnemonics, and one localized
anchor word for each reading. These are learner-facing visual associations, not
historical etymologies.

Readings marked `type: "whole-word"` on a vocabulary entry are never treated as
evidence for an individual character, but remain useful Kanji contexts. A
missing-character prompt assesses the target Kanji and can reinforce the word
positively. At a sparse cadence, a complete-word reading prompt assesses only
the vocabulary card. Both it and the ordinary vocabulary result show one hybrid
card: the meaning and visual composition of every constituent Kanji, followed
by the indivisible reading and its word-level mnemonic.

## Learning statistics

Displaying an exercise records one encounter for every assessed grammar or
conjugation point and every unique vocabulary and curriculum kanji ID referenced
by that exercise. Submitting records the exercise, answer, and submission
timestamp in history; advancing after self-assessment adds editable grammar
outcomes to that same attempt, while mechanical results are recorded on submit.
The first catalogue exercise on opening Grammar counts as an encounter.
Revealing characters, displaying the solution and playing audio do not add
encounters. Repeating an exercise later adds another encounter.

Before that first encounter is recorded, a recognition prompt highlights any
new grammar pattern whose token range could be derived unambiguously.
An explanation above the sentence introduces each new point, including
abstract patterns with no clear span. Later visits use the normal token behavior.

The data is stored under `jlpt-n5.learning-stats.v1` in browser local storage:

```json
{
  "version": 1,
  "updatedAt": "2026-08-08T10:00:00.000Z",
  "grammarPoints": {
    "wa-topic": {
      "encounterCount": 2,
      "firstEncounteredAt": "2026-08-08T10:00:00.000Z",
      "lastEncounteredAt": "2026-08-09T11:30:00.000Z",
      "encounteredAt": [
        "2026-08-08T10:00:00.000Z",
        "2026-08-09T11:30:00.000Z"
      ]
    }
  },
  "kana": {},
  "vocabulary": {},
  "kanji": {},
  "conjugationPoints": {},
  "exerciseHistory": [
    {
      "exerciseId": "coffee-before-work",
      "text": "毎朝、コーヒーを飲んでから仕事に行きます。",
      "answer": "Every morning I go to work after drinking coffee.",
      "submittedAt": "2026-08-09T11:31:00.000Z",
      "grammarRatings": [
        { "grammarPointId": "te-kara", "outcome": "good" },
        { "grammarPointId": "verb-masu", "outcome": "again" }
      ]
    }
  ]
}
```

Counts represent exercise presentations containing an item, not repeated token
occurrences inside one sentence. Every encounter timestamp is retained for
future scheduling work, while the count and first/last fields keep later summary
queries simple. Exercise attempts are displayed newest-first and grouped using
the browser's local calendar day. The data is local to the browser profile and
origin, is not synced to a server, and is removed if site data is cleared.
These encounter counts remain separate from SRS scheduling. A larger history
may eventually warrant migration from local storage to IndexedDB.

Statistics derives its Overview and section views from both local stores. The
Overview shows mastered knowledge units, all due SRS cards, reviewed curriculum
coverage, the last 30 results across grammar, conjugation, kana, Kanji, and vocabulary, the current
study streak, a 14-day success/failure chart, and the most urgent due or
recently failed grammar or conjugation points. A card is Mature when it is in FSRS Review with
at least 30 days of stability. It is Mastered at 90 days of stability while its
current FSRS retrievability remains at least 80%. Shared kana cards count once
in the global total even when they appear in both script views.

Grammar, kana, Kanji, and Vocabulary rows expose FSRS state, stability, result counts,
next review, and last review, with filters for mastered, mature, due, learning,
and new items. Their progress bars separate Mastered, Mature, learning/due,
encountered-only, and new items instead of treating every graduated Review card
as durable knowledge.

## Spaced repetition

Settings includes an optional **Adaptive furigana** toggle for stories, grammar
prompts, and Japanese grammar solutions, including daily-review grammar cards.
It hides a token's reading only when all its kanji are Mature or Mastered under
the same criteria as Statistics (Review state and at least 30 days of stability).
Unknown, out-of-curriculum, Learning, and Relearning kanji keep their readings.
Compound readings are kept intact rather than guessing a character-by-character
alignment. The option defaults off, applies immediately, and is included in
progress exports; the main Furigana switch still controls all sections.
Displaying or hiding a reading never changes SRS progress.

Each assessed grammar point has its own card, scheduled by the MIT-licensed
[`ts-fsrs`](https://open-spaced-repetition.github.io/ts-fsrs/) package. After
viewing a solution, the learner marks every listed point as `できなかった` or
`できた`. These map to FSRS `Again` and `Good`; choices remain editable until
the learner presses `次へ`.

Cards are stored separately under `jlpt-n5.srs.v1` in browser local storage.
Grammar, conjugation, kana, kanji, and vocabulary use distinct card buckets, so their schedules
never collide. Each card also keeps its original curriculum introduction time.
Settings chooses the highest active curriculum level and a reviews-only,
gentle, balanced, intensive, or unlimited daily new-card pace. Previously
introduced cards remain eligible even after lowering the target level, while
the authored content order makes the unseen cohort stable across reloads.
Statistics defaults to the selected level and can switch to all bundled levels.
Hiragana selection targets the most urgent kana and then chooses
a complete N5 word containing it. Vocabulary selection targets the most urgent
word and alternates the requested translation direction after each completed
Vocabulary attempt.
Exercise selection first targets the oldest due item, then an unseen item. Once
all available items are scheduled and none are due, it switches to uniformly
random practice instead of repeatedly pulling the nearest future review forward.
For a selected grammar point and direction, the picker randomly chooses among
eligible Japanese sentences the learner has never submitted in either direction.
Once all are familiar, it skips the most recently practised matching sentence
when alternatives exist. This uses saved history across sessions.
Recognition selection prefers exercises containing no more than one grammar
point that has never been rated. If none are available, it uses the smallest
new-point count present so fresh learners and curriculum gaps cannot deadlock.
Ordinary exercise positions use recognition prompts. Every fifth completed
exercise attempts to use a production prompt, but only when every grammar point
it assesses has been completed in at least two distinct recognition exercises;
otherwise selection falls back to recognition. The `?type=production` testing
override bypasses these gates. This keeps the scheduler at grammar-point level
while preventing production from introducing unseen grammar.

### Optional AI autocorrect

Settings can enable automatic `Again`/`Good` selection for the assessed grammar
points. One request evaluates every point together using
[`gpt-6.2-sol`](https://developers.openai.com/api/docs/models/gpt-6.2-sol)
with low reasoning effort and a 1,024-token output limit including reasoning.
It uses the standard service tier, strict [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
and no automatic retries. See the [50-answer comparison](docs/autocorrect-benchmark.md).
Blank answers and answers matching the prepared solution are rated locally and
cost no API request. AI selections remain editable before the learner advances.

When translating from Japanese, the learner is graded on what each expression
means in context. For example, “je bois” conveys 飲みます without an extra
politeness marker. A change to “j’ai bu” or “je ne bois pas” changes the tense
or polarity. When writing Japanese, the learner must form and use the assessed
construction correctly.

The learner's key is kept in `sessionStorage`, never in persistent settings or
the repository, and is cleared when the tab session ends. The Settings UI warns
learners to use a restricted project key. This is still browser-side key use,
which is less secure than a backend secret store; it is an explicit tradeoff to
preserve static hosting. See OpenAI's
[API key guidance](https://developers.openai.com/api/docs/guides/production-best-practices#api-keys).
The request includes the displayed prompt, reference translations, learner
answer, language settings and assessed grammar patterns and meanings. For
generated comprehension exercises it also identifies the Japanese expression
for each point within the prompt. `store: false` is set.
Authentication, quota, billing, network, refusal, incomplete, and malformed
output failures leave the existing manual controls available.

## Testing

Run the offline static contract tests:

```sh
npm test
```

These run a check-only content build and validate source/generated-data
consistency, token reconstruction, grammar references, FSRS persistence and
priority, derived statistics, bounded autocorrect requests and responses,
audio paths, public static responses, blocked private paths, and the absence of
an application backend or embedded API key.

After generating voices, validate every available local M4A referenced by the
lessons or vocabulary inventory:

```sh
npm run test:voices
```

This command does not generate audio or contact OpenAI. It decodes every
available AAC file and checks that it contains audible speech with a plausible
duration and no unreasonable silent section for its Japanese content. Word
recordings additionally receive the strict leading/trailing-silence and
word-length checks used during generation.

For a browser check, run `npm start` and verify:

1. Open `/grammar` with a fresh profile. A Japanese exercise appears immediately, with notes above the sentence for new grammar.
2. The speaker button appears after the sentence and plays the same recording on repeated clicks; it is disabled and grey when that lesson has no local narration.
3. The translation field receives focus and the first action is Submit.
4. Hovering, clicking, or tapping colors a revealed token. Only one selected token stays active, and selecting elsewhere dismisses it. New grammar explanations remain available even with translation tooltips disabled.
5. Submit reveals the prepared solution and assessed grammar points. Next remains disabled until every point has a rating.
6. With `?type=production`, every exercise shows an English prompt, accepts a Japanese answer, and reveals the Japanese reference solution with furigana and a compact speaker button. The furigana setting applies to the answer, and the speaker is disabled when its local recording is missing.
7. By default, the browser makes no OpenAI request. With a session key and autocorrect enabled, at most one assessment request selects editable grammar ratings. Any assessment failure falls back to manual rating.
8. Displaying a catalogue exercise adds one encounter to `jlpt-n5.learning-stats.v1`. AI sentences defer the encounter, attempt and ratings until Next.
9. The top menu switches between `/grammar`, `/conjugation`, `/hiragana`, `/katakana`, `/kanji`, and `/vocabulary`; Statistics and History open their corresponding views, arrow keys move through the entries, and Escape or an outside click closes it.
10. Settings opens a modal. Display and audio toggles survive reloads; the OpenAI key survives only reloads in the same tab and autocorrect cannot be enabled without it.
11. Statistics opens on the current section, counts completed Grammar, Conjugation, Hiragana, Katakana, Kanji, and Vocabulary exercises in the global overview, and includes every scheduled-item rating in its recent results and 14-day chart. Every scheduled section has status filters. History groups attempts by local calendar day, shows seven days at a time, and lazily expands one day with at most 50 attempts per page. Each attempt shows its answer plus green successful and red failed item tags.
12. In Katakana, the seven-prompt cadence includes one Hiragana-to-Katakana exercise; its result grades each aligned pair and updates both scripts in SRS and Statistics.
13. One Katakana recognition slot shows a single learning item and asks for rōmaji. Contracted and foreign-sound units stay together, while context-only `ッ` and `ー` remain word-only.
14. In Vocabulary, consecutive completed prompts alternate Japanese-to-English and English-to-Japanese. Correct and incorrect answers each update one word card, and pressing Enter submits then advances from the result. For 明日 and 明後日, verify that the result identifies the 熟字訓, explains that the reading cannot be split, and shows each Kanji's compact composition in English and French.
15. In Kanji, consecutive completed prompts alternate complete-word reading and missing-character recall. The hidden meaning hint never reveals the answer, audio appears only with the solution, and changing the self-assessment changes the assessed card saved on advance. Whole-word readings such as 明日 appear as occasional vocabulary-rated reading prompts and as valid missing-character contexts, without becoming evidence for a single Kanji reading. Every result shows a localized mnemonic card; verify both regular and whole-word cards in light and dark mode on a narrow viewport.
16. In Conjugation, enter written Japanese, hiragana, or rōmaji for the requested form. The result advances with Enter and updates exactly one reusable conjugation-point card.

## Editing lessons

1. Edit lesson files under `data/source/`; do not hand-edit generated token arrays, vocabulary IDs, or kanji IDs.
2. List at least two valid grammar IDs for a recognition exercise. A short
   production exercise may deliberately isolate one point; otherwise aim for
   two to four. Keep additional points when each one materially affects the
   translation, and omit incidental foundations and routine machinery.
3. Run `npm run content` and review the generated JSON diff.
4. Add missing dictionary words or the specific override requested by the generator.
5. Run `npm run voices` for missing narration.
6. Run `npm test`, `npm run test:voices`, and the browser checklist.

Use [`data/grammar-coverage.md`](data/grammar-coverage.md) to choose an unchecked
grammar point for the next exercise. `npm run content` regenerates the checklist
from the exercise `grammarPointIds`, and `npm run content:check` fails if it is
stale. A checked point means at least one exercise meaningfully assesses it; it
does not claim mastery. One exercise may assess several points, and a point
remains checked when it is reinforced by more than one exercise.

The vocabulary inventory lives in `data/jlpt-n5-vocabulary.json`; the filename
is retained for compatibility even though it now spans N5 and N4. Keep
exam-oriented additions as `core` and motivating additions as `supplemental`;
do not imply that either is an official JLPT item list. The pinned Open Anki N4
snapshot can be checked or imported reproducibly with
`npm run vocabulary:n4:check` and `npm run vocabulary:n4:import`. Review source
corrections, merged spellings, French localizations, and examples before
committing a refreshed snapshot.

Kanji curriculum membership comes from the per-level sources declared in
`data/source/kanji-curricula.json`, currently Rikkyo's B6-B4 list and the pinned
N4 reference, rather than lesson authors. Run `npm run kanji:update` to refresh
meanings and readings from KANJIDIC2, then run `npm run content` to regenerate
lesson `kanjiIds`. KANJIDIC2 attribution and licence copies are under
`licenses/`.

Selected grammar sentences come from [Tatoeba](https://tatoeba.org/) under
[CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). Each sourced
exercise keeps its sentence URL and creator in the generated exercise data.

Word tooltips are intentionally limited to nouns, verbs, adjectives, adverbs,
and interjections. Grammar elements such as particles and auxiliary endings
receive hover colors but no ordinary translation tooltip. The one exception is
an unambiguous grammar span on its first encounter, which shows the grammar
inventory's pattern and meaning as a temporary learning aid. Vocabulary tooltip
meanings always come from the shared vocabulary inventory.

## Static deployment

A deployment needs only `index.html`, the browser JavaScript and CSS, the
generated JSON under `data/`, and the referenced files under `assets/voices/`.
Lesson recordings live under `assets/voices/grammar/`; reusable word
recordings live under `assets/voices/vocab/`; conjugated solution recordings
live under `assets/voices/conjugation/`.
The build copies the pinned `ts-fsrs` and WanaKana browser bundles and MIT
licenses into the artifact. No Node process, CDN, or API key is required for
the default manual workflow.

Build that allowlisted artifact locally with:

```sh
npm run build:static
```

The result is written to ignored `dist/`. The GitHub Pages workflow runs the
offline tests, builds the same artifact, and deploys it after each push to
`main`. It can also be started manually from the Actions tab. The available M4A
files are committed and included; exercises whose narration has not been
generated yet show the normal unavailable speaker state. Vocabulary filenames
are derived from their stable IDs, and only files present locally are copied and
listed as available in the artifact.

## AI sentences

Open **Grammar → AI sentences** after studying a grammar point. The app
chooses a focus based on your recent ratings and review schedule. The model
invents the situation without seeing any catalogue sentences.
The [implementation notes](docs/ai-grammar.md) cover personalization,
privacy, validation, cost and fallback to the default catalogue.
Run `node tests/ai-grammar.test.js` for the offline fixtures.

More detail about the curriculum inventory and its sources is in
[`data/README.md`](data/README.md).
