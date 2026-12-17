# ChakuChaku curriculum levels

## Reusing reading sentences in grammar

An entry in `source/exercises.json` can declare `readingSentenceId` to borrow a
sentence from `source/readings.json`. Author the English translation, existing
`grammarPointIds`, and French localization as for any other grammar exercise:
use `solution` for recognition, or `text` plus `type: "production"` for production.
Do not repeat the Japanese text, token overrides, minimum level, or audio path
in that entry; its minimum level follows the reading passage.
Content preparation resolves those from the original reading and retains the
reference in the generated exercise. Both directions share its narration;
generate that voice with the `reading` target, not the lesson target.

These exercises use the normal grammar SRS. Reading passages and their
comprehension quizzes never update SRS, history, or learning statistics.

## Sharing audio between grammar exercises

An ordinary exercise can declare `audioSourceId` in `source/exercises.json` to
reuse another exercise's narration. For example, `production-cat-under-table`
references `cat-under-table` while retaining its own ID, prompt, solution,
grammar tags and SRS history. Both its Japanese sentence and its effective
`speechText` must exactly match the owner's. Content preparation rejects
missing owners, self-references, reference chains, and competing audio paths.

The generated `audio` field points directly to the owner's grammar recording.
The lesson voice generator excludes shared cards; generate or regenerate the
recording using its owner's ID. Reading narration continues to use
`readingSentenceId` and the `reading` voice target.

## Curriculum

`curriculum.json` defines the ordered curriculum levels understood by the app.
Knowledge units use `introducedAt` for the first level at which they enter the
curriculum. An N5 unit remains useful at N4 and above, so entries carry one
introduction level rather than a repeated list of every later level.

The content `scope` remains an independent editorial classification: for
example, a `foundation` grammar point can still be introduced at `n5`, while
Hiragana and Katakana knowledge units belong to the curriculum level
`foundation`. Prepared grammar exercises declare a derived `minimumLevel`;
authors may raise it for a structurally harder sentence, and content preparation
rejects an explicit level below any grammar, vocabulary, or Kanji unit it
references.

The manifest enables N5 and the first N4 content slice while keeping N5 as the
default for existing learners. Enabling N4 did not change existing IDs or stored
SRS cards. The learner's selected target level controls which unseen units may
enter study; cards that already exist in SRS, plus encountered material above a
subsequently lowered target, remain available.

New grammar, conjugation, vocabulary, and Kanji units enter in authored array
order under a configurable daily pace. A card stores its first
`introduced_at` timestamp separately from FSRS review dates, so reloads keep the
same pending cohort and legacy cards do not retroactively consume today's
quota. Kana stay in the `foundation` layer and use vocabulary through the
selected target level without their own introduction quota.

The October beginner-comprehension audit adds three tracked grammar units:
quantity + `で` for a total price, direction + `に` with `曲がる`, and unrestricted
question-word + `でも`. It also makes `見える / 聞こえる` available from N5 as a
boundary item, retaining its previous ID. The 34 new English/French exercises
are original sentences, not copied mock-test questions. They reinforce these
points alongside swimming locations, traversed routes, recipient + `にも`,
noun + `の勉強`, temporal sequencing, noun omission, and listening contrasts.
These introduction levels are editorial choices, not an official JLPT syllabus.

# Grammar inventory

`jlpt-n5-grammar.json` is the canonical curriculum for the app; its filename is
retained for compatibility even though entries now span N5 and N4. It is
deliberately a flat array: categories are labels on entries, not nested sections.
Stable `id` values key lessons, exercises, and user progress.

`grammar-coverage.md` is the generated flat checklist for exercise planning. A
checked bullet means at least one authored exercise meaningfully assesses that
point and records its ID; the bullet also lists every matching exercise.
Coverage measures deliberate practice, not mastery. Run `npm run content` after
editing exercises to update it rather than editing the checklist directly.
Every grammar point has at least five distinct Japanese practice sentences,
checked by the curriculum tests. Reusing a sentence in recognition and production
counts only once toward this minimum.

Recognition exercises must list at least two grammar points that drive their
intended translation challenge. Production exercises may isolate one grammar
point in a shorter, lower-difficulty prompt; otherwise, two to four is the
normal range. A denser exercise may retain more when every point is independently
meaningful. Incidental foundations, routine conjugation machinery, and secondary
structures are omitted. This remains an editorial step because tokenization can
identify word forms, but cannot decide what an exercise meaningfully assesses.

Exercise fields are semantic: `text` is always the displayed prompt and
`solution` is always the reference answer. Omitting `type` creates a
`recognition` exercise with a Japanese prompt and English answer. Setting
`type: "production"` creates an English prompt and Japanese answer. Content
generation still tokenizes the Japanese side for vocabulary and kanji tracking.
During local testing, `?type=production` restricts selection to production
exercises without creating a persistent setting.

Production exercises may add `promptVocabularyHints`, mapping English prompt
words or phrases to one or more IDs from the vocabulary dictionary. These
authored links handle ambiguous words such as `take` without duplicating
Japanese terms or readings in exercise data. The UI shows dictionary forms on
hover and leaves conjugation to the learner.

Cover the sentence's concrete vocabulary, including family members, objects,
actions, descriptions, and time expressions, rather than hinting only one word.
Use complete phrases when they represent one vocabulary item, such as
`younger brother` / `petit frère` for 弟 or `post office` / `poste` for 郵便局.
English and French hints must have the same vocabulary IDs in the same order.
Keep meanings conveyed by the grammar being tested out of vocabulary hints:
for example, `suddenly` in 笑い出す comes from ～出す, not a separate adverb.

Exercises adapted from an external corpus carry an `attribution` object with
the provider, sentence URL, creator, and licence. Sourced Japanese sentences
currently come from Tatoeba under CC BY 2.0 FR. Their English and French answers
are independently authored for ChakuChaku.

Each grammar-point entry contains only scalar fields:

- `category`: a filterable curriculum area.
- `kind`: concept, form, particle, pattern, expression, structure, or system.
- `pattern`: the Japanese form or an abstract formation.
- `highlightPattern` (optional): a Japanese locator used only to derive the
  inline highlight when the displayed `pattern` is too abstract or describes
  several formations. A leading `～` allows a match inside an inflected token.
- `name`: a concise English label.
- `meaning`: the learning objective.
- `scope`: `foundation`, `core`, or `boundary`.

There is no official itemized JLPT grammar syllabus. This inventory synthesizes
the shared conversation with the official JLPT N5 test-item descriptions and
the N5 curricula published by Bunpro, JLPT Sensei, and Yatta. `boundary` keeps
useful points that sources variously place at N5 or N4 without presenting them
as undisputed N5 requirements.

The four N5 vocabulary practice batches add 200 distinct Japanese exercise texts:
100 recognition and 100 production exercises. Each uses exactly one previously uncovered N5 vocabulary
entry, covered N5 supporting vocabulary, and two or three grammar points from
the existing N5 curriculum. This reduces N5 entries without a linked grammar
exercise from 242 to 42. English and French translations, production hints,
Japanese recordings, and the separate review of every exercise are recorded in
the [first batch review](source/n5-vocabulary-practice-review-2026-11-24.json),
[second batch review](source/n5-vocabulary-practice-batch-2-review-2026-11-24.json),
[third batch review](source/n5-vocabulary-practice-batch-3-review-2026-11-24.json),
and [fourth batch review](source/n5-vocabulary-practice-batch-4-review-2026-11-24.json).
The second batch also corrects dictionary tags and word boundaries needed to
link `嫌い`, `結婚`, `散歩`, `お兄さん`, `お姉さん`, `二十歳`, `曇り`, and adjectival
`色々` correctly, retaining their vocabulary IDs and existing progress. The follow-up
review also adds the missing `とても` production hint and distinguishes the
`曇り` noun from `曇る` in the existing vocabulary examples.
The third batch covers color nouns, family, everyday objects, food, hobbies,
and school situations. Its dictionary corrections preserve whole-word links for
`お風呂`, `お弁当`, `コスプレ`, and `オレンジジュース`, and allow the nominal
colors `黄色` and `茶色` to match the tokenizer output. Existing grammar
exercises, vocabulary IDs, and levels remain unchanged.
The follow-up review adds the `いる` hint for staying home and corrects the
uncle entry's headword to `おじさん`, matching its reading and meaning while
retaining `伯父さん` and `叔父さん` as kanji variants.
The fourth batch practices dates, quantities, directions, greetings, and everyday
expressions. It preserves irregular date readings as whole words, distinguishes
the two meanings of `キロ`, and explicitly practices `十（とお）`,
`一月（ひとつき）`, and `私（わたくし）`. Its dictionary corrections retain
existing IDs and levels, and no previous grammar exercise changes. Entries such
as `外国人`, `誰か`, and duration `一日` already occur in older
sentences despite missing links; they are excluded from this batch's new targets.

The [final batch review](source/n5-vocabulary-practice-batch-5-review-2026-11-24.json)
records 42 more exercises, 21 in each direction, with English/French hints and
42 reviewed recordings. Each has a distinct focus among the remaining entries
and two or three grammar targets. Forty exercises are N5; two retain N4 minimum
levels because they use `～がる` grammar or the existing N4 word `アメリカ`.
Vocabulary IDs and introduction levels remain unchanged. All 879 N5 dictionary
entries now have at least one linked grammar exercise across the two levels.

Sixteen of these targets also gain correct links in older sentences. Counters
and affixes have explicit usable forms, with part-of-speech checks distinguishing
`本` (book) from `～本` (long-item counter) and `時間` (time) from measured hours.
The nationality suffix `～人（じん）` is distinguished from the headcount
`～人（にん）`. Grammatical particles retain their display category when linked.
Pronunciation-only matching cannot confuse honorific `ご` with language `～語`;
the older `一日中` vocabulary example now explicitly uses `じゅう`.
Whole-word tokenization now supports interjections, keeping greetings such as
`よろしくお願いします` intact, as well as `外国人`, `誰か`, and `誕生日`.
The final batch also retains separate duration/date readings for `一日` and
regular `十一日`, and supplies the readings `ろっぽん` and `さんぼん` in context.
These changes correct generated links and readings in existing material.
The [combined follow-up review of batches four and five](source/n5-vocabulary-practice-batches-4-5-follow-up-2026-11-24.json)
checks all 92 exercises again. It adds the missing `上` hint for "on/sur" in
the apples-on-the-table exercise and replaces three unclear recordings from
batch four. It also prevents the tokenizer from crediting limiting `だけ`
inside polite `ていただけませんか` requests, and writes the "full room"
vocabulary example as `いっぱい` so it cannot be mistaken for the cup counter.

The live N4 slice contains 97 high-value points and 519 independently authored
recognition and production exercises, plus exercises borrowed from N4 stories.
The latest 50 exercises practice 111 N4 vocabulary entries, including 104 that
previously appeared in at most one grammar exercise. Their separate sentence,
translation, hint, and audio review is recorded in
[`n4-grammar-practice-review-2026-11-20.json`](source/n4-grammar-practice-review-2026-11-20.json).
An N4 story can reuse N5 vocabulary and grammar: its borrowed exercises retain
the story's N4 minimum level even when an individual sentence uses only N5 points.
Alongside the original volitional,
potential, passive, decision, expectation, ease, movement, time, and `～なら`
points, it now covers the causative, causative-passive, direct imperative,
`～ば`, `～ばよかった`, `～たらどう`, transitive/intransitive verb pairs,
necessity, `～なさい`, the three `～よう` patterns, `～ておく`, compound verbs
with `始める`, `終わる`, `続ける`, and `出す`, and apparent desire with
`～たがる`. It also distinguishes observable feelings with `～がる` and
`～がり`, wishes involving another person, action-based thanks and apologies,
and very polite requests. The latest slice adds satisfaction with `～てよかった`,
the deliberately familiar `～てやる`, deadlines with `～までに`, and the three
immediate phases expressed by `～ところだ`. It now also contrasts recent
events with `～たばかり`, unchanged states with `～まま`, regular intervals,
appearance modifiers, inference with `～ようだ`, and resemblance with
`～ような／ように`. The newest batch separates conversational resemblance or
inference with `～みたい`, reported impressions with `～らしい`, unexpected
contrast with `～のに`, conditions that do not change the result with `～ても`,
and the purpose and causal uses of `～ために`. The latest batch adds hopes with
`～といい`, focused explanations with
`～のは～だ`, quoted facts with `～ということ`, reported instructions with
`～ように言う`, productive adjective nouns in `～さ`, and both the approximate
and degree uses of `ほど`. It also covers exclusive repetition with `ばかり`,
sufficient conditions with `だけで`, informal examples with `とか`, perceived
sensations with `～がする`, and the material distinction between `で` and
`から`. The current slice adds `場合は`, scheduled plans, questions asking
what one should do, nominal necessity with `が必要`, and both affirmative and
negative connective causes. It now also contrasts personal policies with
established rules, natural
visibility with audibility, and the humble `～ていただく` viewpoint with the
honorific benefactive `～てくださる`. The keigo slice now separates the overall
honorific and humble systems from
their productive forms, conventional special verbs, respectful requests, and
the formal `ございます` copula. It is a conservative intersection
informed by the official N4 test-purpose description and the N4 curricula
published by Bunpro and JLPT Sensei; it is not presented as an official
itemized list:

- https://www.jlpt.jp/e/guideline/pdf/n4_e.pdf
- https://bunpro.jp/decks/m7omkx/bunpro-n4-grammar
- https://jlptsensei.com/jlpt-n4-grammar-list/

`source/n4-grammar-inventory.json` records the complete editorial audit before
the remaining points enter the live SRS. It currently maps 135 semantic families
to grammar already taught by ChakuChaku and defines 0 missing points: 0 core
and 0 boundary items. The companion French catalogue mirrors original names
and learning objectives while a point remains planned. Candidates that are lexical,
already produced by simpler rules, or insufficiently supported are retained in
the audit with an explicit reason instead of silently disappearing.

The audit date and source-reference policy are stored in the inventory itself.
Per-entry `sourceRefs` provide non-exhaustive supporting evidence rather than a
claim that every occurrence in every curriculum was mapped. The official JLPT
description supplies the ability scope, while Bunpro serves as a broad coverage
benchmark; neither is an official itemized grammar syllabus.

This staging file deliberately does not affect Statistics or exercise
selection. Planned points move into the canonical grammar and French catalogues
only together with reviewed exercises, so the live curriculum never contains
an SRS unit that the learner cannot practise.

Writing systems, vocabulary, and kanji are excluded because this file is the
grammar curriculum. Grammar-dependent counting, time, and question systems are
included.

## Conjugation curriculum

`jlpt-n5-conjugation.json` assigns 48 verbs and 80 adjectives from the shared
vocabulary inventory to an inflection class. Verbs use godan, ichidan, `する`,
or `来る`, with the `行く` て-form exception. Adjectives use regular い,
irregular `いい` (including compounds), or な. `いかが` is not treated as an
inflecting adjective, while `ない` is omitted because requesting its negative
would create an unnatural double-negative drill.

The browser combines these entries with the rules in `conjugation.js`, producing
exercises for 119 stable SRS points rather than one card per word-and-form pair:
84 verb rules, including plain forms, `～ば`, class-specific polite and plain
volitional forms, potential, passive, causative, causative-passive, and direct
imperative forms, negative conditionals, and negative connective forms, plus 35
adjective rules covering plain, regular, irregular, conditional, connective,
and adverbial transformations. The 43 new points enter at N4. When an
ichidan or `来る` potential and passive have the
same written form and pronunciation, their SRS cards remain distinct while the
audio file is safely shared. Contracted godan causative-passives accept their
long equivalents, verbs ending in `～す` retain the long form, and the irregular
imperative `くれる → くれ` has its own SRS point. The written imperatives
`～よ` and `せよ` are accepted alongside the usual spoken forms. Artificial
causative and imperative drills for humble `いただく` are excluded. The
affirmative `いいです` shares the regular
`～いです` point. Per-word `excludedForms` prevent misleading mechanical drills;
for example, 分かる does not receive the unrelated potential-looking form 分かれる.

## Multi-level vocabulary inventory

`jlpt-n5-vocabulary.json` is a flat synthetic vocabulary inventory; its legacy
filename is retained for stored-data and tooling compatibility. There is no
official current word list: the JLPT organizers explain that they stopped
publishing vocabulary, kanji, and grammar specifications after the 2010 revision
because the test is intended to measure communicative use rather than memorized
lists.

The inventory currently contains 1,547 entries, with 879 introduced at N5 and
668 at N4.

- 725 N5 `core` entries adapted from the MIT-licensed Open Anki decks at commit
  `1ad66734417aca9dbcca6b2d5ee440cb13ab3ba0`. This includes `日（ひ）`, which
  the N4 source labels later but the existing N5 exercises already teach.
  Beginner comprehension also introduces `聞こえる`, `見える`, `通る`, `趣味`,
  `戻る`, and `もうすぐ` at N5 while preserving their existing SRS IDs.
- 605 N4 `core` entries imported from that commit's 668-row N4 snapshot. The
  importer merges 43 entries already represented in the app and excludes 14
  grammar constructions that belong in grammar or conjugation rather than the
  vocabulary SRS. Its combined `回る、回す` row is deliberately expanded into
  separate intransitive and transitive SRS units.
- 3 `core` Katakana entries restored by comparison with the former JLPT Level 4
  vocabulary specification: `グラス`, `コピー`, and `スリッパ`.
- 1 contextual core entry, `田んぼ`, added to give the initial Kanji curriculum
  a natural complete-word exercise for `田`.
- 4 curated N4 core entries: `間`, required by the first N4 grammar exercises;
  practical Katakana word `ボール`; and consensus-list gaps `引き出す` and
  `降り出す`.
- 150 N5 `supplemental` entries, including five beginner-comprehension additions:
  `あちこち`, `何でも`, `考え`, `午前中`, and `数字`. The original supplement includes
  42 recognizable and motivating beginner words,
  29 words needed by the current lessons, 37 words curated for practical
  Katakana coverage, 13 essential A1 expressions and everyday words, and 14
  useful words promoted from the Kanji exercise contexts, plus 10 practical
  gaps identified through mock-test review. These
  include `ラーメン`, `寿司`, `アニメ`, `漫画`, greetings, food, travel, culture,
  modern technology, and everyday loanwords.
- 30 N4 `supplemental` entries reviewed individually against Kaishi 1.5k and
  the Japan Foundation's Irodori beginner materials. The first ten include
  `苦手`, `素敵`, `ずっと`, `調子`, `自信`, `信じる`, `助ける`, `床`, `天井`, and
  `残り`. The second batch adds `胸`, `肩`, `腰`, `袋`, `奥`, `量`, `人気`, `幸せ`,
  `恋人`, `知り合い`, `思い出`, `いつか`, `今回`, `直接`, `届く`, `誘う`, `試す`,
  `着替える`, `預ける`, and `守る`. These support everyday preferences, ability,
  health, relationships, home, shopping, travel and quantities. They are
  practical additions to learn by N4, not claims about an official JLPT
  vocabulary specification or measured frequency thresholds.
- 28 N4 `supplemental` entries reviewed from the supplied frequency report.
  The first 19 are directly attested in Irodori beginner word lists: `ただ`, `最高`, `ほら`, `相手`,
  `絶対`, `すべて`, `どういう`, `感じる`, `全員`, `感じ`, `チーム`, `情報`,
  `確認`, `感謝`, `落ち着く`, `とにかく`, `離れる`, `気づく`, and `了解`.
  `ただ` initially targets the connector "however/but". `全て` is a spelling
  variant of `すべて`; `感じ` has its own SRS identity and recording, separate
  from both `感じる` and the homophone `漢字`.
  The second batch adds six words with direct beginner teaching evidence:
  `まあ`, `人間`, `人生`, `そういう`, `仲間`, and `数` (`かず`). The examples
  distinguish a person's lifetime (`人生`) from daily living (`生活`), quantity
  (`数`) from written digits (`数字`), and the noun modifier `そういう` from `そう`.
  The third batch adds `父親`, `冗談`, and `実は`, with explicit A2 or publisher
  N4 teaching evidence. `父親` targets the parental role, `冗談` is distinct from
  a lie (`嘘`), and `実は` introduces previously undisclosed information.
- One additional N4 `supplemental` entry, `ちなみに`, introduces a related
  detail in conversation. The card also accepts `因みに`.

The `core` label means "exam-oriented consensus candidate," not "officially
required." The `supplemental` label keeps useful lesson vocabulary without
inflating claims about the exam. This is why a familiar word can be retained
even when older exam-preparation lists omit it.

Each entry contains:

- `id`: a stable content-derived identifier.
- `term`: the preferred Japanese written form.
  In Japanese-to-translation exercises, a differing kana reading is an optional
  hover, focus, or tap hint rather than an automatically visible kanji clue.
- `reading`: the kana reading, normalized to hiragana where applicable.
- `speechText`: an optional pronunciation override for narration. For example,
  `実は` keeps its written reading `じつは`, while audio uses `ジツワ` to pronounce
  the topic particle correctly. This does not add an accepted written variant.
- `alternateReadings`: optional additional readings accepted by vocabulary recall.
- `acceptedJapaneseAnswers`: optional equivalent Japanese expressions accepted
  during recall without treating them as alternate written forms.
- `meaning`: a concise English gloss.
- `partOfSpeech`: a broad app-friendly grammatical category.
- `scope`: `core` or `supplemental`.
- `source`: the origin of the entry.
- `audio`: an optional `assets/voices/vocab/*.m4a` pronunciation used by kana exercises.
- `voiceSlug`: a stable semantic suffix such as `ame-rain` or `ame-candy` for
  colliding romanized readings. One pre-existing entry may retain its legacy
  unsuffixed audio path while every newly colliding entry receives a suffix.
- `variants`: optional alternative written forms.
- `inflections`: optional surface/reading pairs for tokenizer ambiguity.
- `topic`: an optional topic on curated supplemental entries.

The upstream MIT notice is retained in
`licenses/open-anki-jlpt-decks-MIT.txt`. Sources used to establish the size and
scope of the synthetic list:

- https://www.jlpt.jp/e/faq/ (no official post-2010 vocabulary specification)
- https://github.com/jamsinclair/open-anki-jlpt-decks (open N5 and N4 datasets)
- https://www.mlcjapanese.co.jp/n5_04_01.html (about 800 words; 802-item study list)
- https://www.tanos.co.uk/jlpt/jlpt5/ (689-word N5 study list)

The N4 layer was additionally cross-checked on 2026-09-29 against the 571-word
JLPT Sensei list, the 640-word Hirakata list, the 629-word Kanzen list, and the
broader 827-word Nihon Torii list. Hirakata and Kanzen both descend from older
community/Tanos material, so agreement between them is not treated as fully
independent evidence. The comparison motivated the separate `回る` / `回す`
cards and the curated `引き出す` / `降り出す` additions.

- https://jlptsensei.com/jlpt-n4-vocabulary-list/
- https://hirakata.io/vocab/n4/
- https://kanzenkanji.com/vocabulary/jlpt/n4
- https://www.nihontorii.com/jlpt/n4/vocabulary

`source/open-anki-jlpt-n4.csv` is the pinned N4 input. Run
`npm run vocabulary:n4:check` to prove that every row is imported, merged, or
deliberately excluded, and `npm run vocabulary:n4:import` after replacing the
snapshot. The importer preserves source ordering (with Genki-tagged rows first),
normalizes readings, assigns stable content-derived IDs, resolves known source
errors, and protects existing audio filenames when a new homophone appears.

`source/n4-vocabulary-review.json` records the word-by-word Kaishi review.
Each imported word has a practical learning rationale, a specific Irodori
word-list page and lesson reference, and its review batch number. The first
batch records 10 imports, retains the existing `途中` and `けがする` entries,
and defers `魔法`, `王国`, and `呪い`. The apparent `怪我` gap is already taught
through `けがする`. The second batch records 20 further imports. Homophones
such as `いつか` (someday) and `五日` (five days/the fifth) retain separate SRS
identities and audio; the lexical noun `思い出` is distinct from `思い出す`.
Review decisions do not themselves add SRS items: accepted words enter the
canonical vocabulary with authored English/French meanings, original short
examples, and generated word audio. They use the existing N4 daily introduction
budget. New homophones (`自信`, `肩`, `奥`, `いつか`) have distinct audio slugs
so existing recordings and progress remain stable.
Irodori through Elementary 2 is an approximate N4 ability benchmark, not a
word-by-word JLPT assignment. No source examples, images, or recordings are
copied into this batch.

`source/frequency-vocabulary-review.json` records all 62 candidates in the first
frequency review, with source-file checksum, original rank and count, usage tags,
register, teaching focus, and an individual decision. Its first batch imports
19 words in frequency order, with exact Irodori PDF pages and lesson references.
Follow-up review 2 examined ten more candidates. Batch 2 imports the six agreed
recommendations as N4 supplements: `まあ` (the conversational softener), `人間`,
`人生`, `そういう`, `仲間`, and `数` (`かず`, quantity). It defers `まさか`,
`許す`, `任せる`, and `方法`. Each imported entry
has source evidence, teaching distinctions, original English/French examples,
and its own word recording. The review records the decision separately from the
canonical vocabulary and prepared examples.

Follow-up review 3 examined `父親`, `母親`, `つまり`, `冗談`, `実は`, and `平気`.
Batch 3 imports `父親`, `冗談`, and `実は`, using explicit publisher N4 teaching
pages or the Marugoto A2 headword index. It defers `母親`, `つまり`, and `平気`:
the checked publisher places those at N3, N3, and N2 respectively, and this pass
found no direct beginner teaching support. These are curriculum-specific labels,
not official JLPT assignments or claims that one parental role is harder than
another. Existing `母`, `お母さん`, and `大丈夫` retain their SRS identities and
cover basic family communication and reassurance. There are now 28 imported
frequency candidates, seven deferred candidates, and 27 still awaiting review.

The follow-up uses Marugoto A2 indexes, explicit publisher N4 teaching materials,
and a Beginner 1 word list. `そういう` has direct N4 teaching evidence as a noun
modifier, rather than a word-list match. Marugoto A2/B1 entries alone do not meet
this batch's beginner evidence threshold. The source access notes distinguish
downloaded PDFs with checksums from search-indexed publisher PDF text; the TRY!
PDF downloads returned HTTP 403 during this review. Deferred words retain no
assigned introduction level. A compound or heading match is not recorded as
standalone word-list evidence. Frequency sets review priority; it does not imply
an official JLPT placement. The supplied report does not identify its corpus.
The 28 imported additions use the normal N4 introduction budget and have original
short English/French examples with otherwise familiar N5 vocabulary.

`katakana-vocabulary.md` documents the Katakana pool, its exact selection
rules, additions, source comparisons, and kana coverage. It uses the former
Level 4 Katakana subset as the exam-oriented baseline, then adds a small
beginner layer cross-checked against Irodori and Marugoto A1 materials.

## Multi-level kanji inventory

`source/kanji-curricula.json` declares one curriculum and mnemonic source pair
per active study level, so adding a later level does not require another
hard-coded loader. `jlpt-n5-kanji.json` retains its legacy filename but is now a flat cumulative
N5–N4 inventory. Its foundation is the exact 209-character curriculum that
Rikkyo University describes as equivalent to JLPT N5: 73 `B6`, 68 `B5`, and 68
`B4` characters. `source/jlpt-n4-kanji.json` pins Kanzen's 170-character N4
study list; 91 were already in that broad foundation, so the `N4` stage adds 79
characters. One explicitly labeled `Supplemental` N5 character, `鳴`, supports
the existing beginner word `鳴く`, giving 289 total. This extra stage is authored
by ChakuChaku, not attributed to Rikkyo; its dictionary reference is recorded
in the stage metadata. These are coherent study curricula, not official JLPT
specifications; the JLPT has not published an itemized kanji list since 2010.

Each entry has a stable Unicode-based `id`, one `character`, a concise English
`meaning`, its Rikkyo `stage`, and `onReadings` / `kunReadings` arrays. The exact
stage membership is stored in `source/rikkyo-n5-kanji.json` and
`source/jlpt-n4-kanji.json`. Meanings and
Japanese readings are generated from current KANJIDIC2 data. When a standalone
core vocabulary entry exists, its learner-oriented meaning takes precedence.
Readings are limited to forms evidenced by vocabulary available through the
character's own level; a single
dictionary reading is retained as a fallback when the vocabulary has no usable
evidence. Readings use hiragana stems and are intentionally not exhaustive.
Irregular whole-word readings such as 今日（きょう）remain vocabulary data.

`kanji-contexts.json` contains a small set of complete example words for
characters that have no suitable core-vocabulary context. They make all 289
characters exercisable but remain separate from the vocabulary
curriculum and its SRS. French display meanings live in
`locales/fr/kanji-contexts.json`.
They reuse matching vocabulary audio; words without a vocabulary entry have their
own pronunciation generated by `npm run voices:vocabulary`. Both kinds are
included in web and native builds.

`source/kanji-mnemonics.json` provides original memory aids for the 209-character
foundation and its one supplementary character, and `source/n4-kanji-mnemonics.json` does the same for the 79-character
N4 delta. Each entry combines a learner-facing visual decomposition, a
short story linking those components to the meaning, one or more useful
reading mnemonics, and an anchor ID per reading from the vocabulary or
kanji-context inventory. `source/kanji-components.json` assigns one stable
English keyword to every component symbol, so a symbol never changes meaning
between cards. Reading mnemonics prioritize the reading used by their anchor
and add a second family only when it has clear beginner value; they are not intended as
an exhaustive dictionary reading list. When a compound changes the sound by
contraction or voicing, the reading story must explicitly connect the canonical
reading to the anchor's surface reading. These are visual learning stories, not
claims about historical character etymology.

French mnemonic prose lives in `source/locales/fr/kanji-mnemonics.json` and
`source/locales/fr/n4-kanji-mnemonics.json`, while the stable French component
keywords live in `source/locales/fr/kanji-components.json`. The compact mnemonic
localization contains only independently authored stories. The preparation step
inherits component symbols, kana readings, and per-reading anchor IDs from the
canonical English source, then writes the complete browser-ready structures to
`kanji-mnemonics.json` and
`locales/fr/kanji-mnemonics.json`. Content validation requires exact 289-kanji
coverage, exact component-key coverage, valid anchor pronunciation placement,
and matching reading counts.

`source/vocabulary-examples.json` provides one short contextual sentence for
every core vocabulary item and kanji-only context. The prepared version adds
tokenization and furigana metadata, and is shown after both vocabulary and
kanji answers. French translations live in
`source/locales/fr/vocabulary-examples.json`.

Run `npm run kanji:update` to download current KANJIDIC2 data and regenerate the
flat inventory. For an already downloaded XML or XML.GZ file, run
`npm run kanji:update -- --source /path/to/kanjidic2.xml.gz`.
The corresponding reproducibility check is
`npm run kanji:update -- --check --source /path/to/kanjidic2.xml.gz`.

Sources and licences:

- https://www.jlpt.jp/e/faq/ (no official post-2010 kanji specification)
- https://cjle.rikkyo.ac.jp/SitePages/pdf/kanji1.pdf (B6-B4 curriculum)
- https://kanzenkanji.com/kanji/jlpt/n4 (primary 170-character N4 reference)
- https://jlptsensei.com/jlpt-n4-kanji-list/ (167-character cross-check)
- https://www.edrdg.org/wiki/KANJIDIC_Project.html (meanings and readings)
- https://kanjivg.tagaini.net/ (reference for visual component boundaries)
- `../licenses/KANJIDIC2-NOTICE.txt` and
  `../licenses/KANJIDIC2-CC-BY-SA-4.0.txt`
- `../licenses/KanjiVG-NOTICE.txt` and
  `../licenses/KanjiVG-CC-BY-SA-3.0.txt`

## Static lesson assets

Authored exercises live in `source/`. Lessons do not
contain local vocabulary lists, readings, or gloss maps. Run `npm run content`
after editing them. This tokenizes every sentence, searches the full dictionary,
narrows candidates by part of speech, and writes the discovered vocabulary IDs
into the browser-ready lesson and tokens. It also derives the unique curriculum
kanji IDs found in each sentence. At runtime, `app.js` obtains tooltip meanings
directly from `jlpt-n5-vocabulary.json` and Statistics metadata from
`jlpt-n5-kanji.json`.

Curated `inflections` supply exact surface readings. The optional
`allowPartOfSpeechMismatch` flag marks the rare form where Lindera assigns a
different part of speech; mismatch permission is never inferred for every
inflection.

Nominal compounds that IPADIC splits into separate words or particles may opt
into `tokenizeAsWord: true` on their dictionary entry (for example `何でも`,
`午前中`, `朝御飯`, `昼御飯`, `晩御飯`, `一人`, and `二人`). Nouns, pronouns,
and numbers support this option. Meal compounds include their mixed-kanji and
kana spellings, so revealing a meal hint cannot award credit to its components.
Content preparation combines exact term/variant matches at token
boundaries, using the dictionary reading. Grammar highlights and example target
indexes use those same tokens. This keeps tooltips and contextual SRS credit on
the complete word without changing the progress format or merging every phrase.
Number compounds are not merged after another numeric token: `十一人` retains
its regular `じゅういちにん` reading instead of ending in `ひとり`.

If a surface form still has multiple compatible dictionary entries, the build
fails with all candidates. Add a `vocabularyOverrides` surface-to-ID mapping to
that source lesson only. Append an occurrence such as `#2` when repeated forms
need different meanings. Invalid, unused, and redundant overrides also fail so
temporary disambiguation does not accumulate unnoticed.

Use `tokenOverrides` for a category or reading correction that applies only to
one authored sentence. It uses the same surface and optional `#2` occurrence
keys as `vocabularyOverrides`. Invalid, unused, and redundant token overrides
fail content generation, keeping exceptions visible in lesson data rather than
accumulating phrase-specific branches in the tokenizer.

Run `npm run voices` to restore cached voices or generate any missing narration
through OpenAI. The generated WAV response is checked for silence and plausible
duration before it is compressed to mono AAC-LC in an M4A container. Available
M4A files under `assets/voices/grammar/` and `assets/voices/vocab/` are committed
with the application.
The API key is read only by this development command, from `OPENAI_API_KEY` or
`.key`; the browser app and static preview server do not read it or call OpenAI.

`npm run generate` prepares both the content and voices. `npm start` serves a
static local preview.

Sources consulted on 2026-08-08:

- https://www.jlpt.jp/e/faq/
- https://www.jlpt.jp/e/guideline/pdf/n5_e.pdf
- https://bunpro.jp/decks/nn10ai/Bunpro-N5-Grammar
- https://jlptsensei.com/jlpt-n5-grammar-list/
- https://www.yattajlpt.com/grammar/n5
