# New sentences for familiar grammar

**Optional practice in Grammar** · [Try the bilingual prototype](ai-grammar-prototype.html)

AI sentences let learners try a familiar construction in a new situation. If they remember the window exercise by heart, can they still use
～ておく when buying train tickets?

The prototype opens directly in an active session. It uses six example
responses, local dictionary entries and the app stylesheet. It makes no API
calls and does not read or change learner data.

## What the learner sees

1. Choose **Grammar → AI sentences** (FR “Grammaire → Phrases IA”). Keep the
   catalogue as the default. On first use, explain that short, unvoiced
   exercises use the learner's OpenAI key, incur API charges and update normal
   reviews once rated. Offer **Start** or **Back to catalogue**. If the key is
   missing, link to the existing session key field in Settings. Generating
   sentences and checking answers are independent choices.
2. During creation and review, a full-screen view shows the ChakuChaku logo
   and a short status. Cancel with the close button, Escape or Android Back.
   The logo stays still with reduced motion or visual effects disabled.
   A cached alternative appears immediately.
   Show one sentence in the usual lesson layout. The small “AI sentences”
   control identifies the source and lets the learner leave. No speaker on
   either side. Reuse the current level, language, furigana and hint settings.
   The learner never has to write a prompt or choose how many points to test.
3. Keep the two translation directions. On Japanese prompts, show readings
   and dictionary glosses without naming the tested constructions in advance.
   On English or French prompts, show the target patterns and link every
   content word or phrase to its dictionary form. Leave inflection to the
   learner.
4. On **Submit**, show one possible translation. Pair each grammar point with
   the exact Japanese fragment that demonstrates it, its existing explanation
   and the usual editable **Not yet / Got it** buttons. **Next** commits the
   ratings once. A different valid translation is fine.
5. **Another context** replaces the sentence while keeping the same points and
   direction. This works even after revealing a questionable answer. The
   discarded exercise earns no ratings, history entry or review credit.
   Keep the previous sentence and draft available if replacement fails.

For the first release, this is a session inside Grammar. The daily course and
the review queue continue to use authored exercises. Exiting returns to the
previous catalogue exercise and draft. No generation runs on app launch.

## One exercise, end to end

For example, the scheduler selects `te-oku` and `te-kudasai`. An authored example is
[窓を開けておいてください。](../data/source/exercises.json) The new context is travel.

> **Achète** les **billets** de **train** à l’avance, s’il te plaît.
>
> Please **buy** the **train** **tickets** in advance.
>
> 電車の切符を買っておいてください。

| Hint in French / English | Dictionary entry | Japanese in the answer |
|---|---|---|
| Achète / buy | 買う（かう） · `vocab-1b65a0cb82d2` | 買っ |
| billets / tickets | 切符（きっぷ） · `vocab-f5d0af9cc8d2` | 切符 |
| train / train | 電車（でんしゃ） · `vocab-dc7f5fc156cf` | 電車 |

“À l’avance” is the meaning being tested by ～ておく. “S’il te plaît” is
expressed by ～てください. Neither gets a vocabulary hint. If the learner
writes 電車の切符を買ってください。, they can mark the request **Got it** and
preparation **Not yet**. A hint on “billets” excludes 切符 from incidental
vocabulary credit.

## What runs locally

[The generator](../ai-grammar.js) defines 43 short constructions covering
47 distinct N5 and N4 grammar points. This first set includes requests,
preparation, particles, continuations, conditions and more. Each construction
has one to three explicit targets. Expanding it requires choosing appropriate
grammar spans and a bank of dictionary forms or inflected surfaces for each
slot. The prototype is a separate demonstration of three of these constructions.

1. Filter by level and existing SRS cards. Use the existing scheduler to
   choose a due point first, or a studied point for extra practice. Give
   preference to pairs and other due points. Apply the standard production
   cadence and prerequisite of two distinct completed recognitions per point.
2. Build the word choices from the active vocabulary and attested verb
   surfaces in the bundled exercise tokens. Exclude ambiguous forms. Rank
   due and studied words first. N5 vocabulary can fill gaps when the learner
   has practised grammar ahead of vocabulary. N4 words require prior study.
3. Ask the model for up to two combinations with aligned translations. For
   example, the ticket sentence uses the following slot values and French hints.

```json
{
  "slots": { "modifier": "電車", "object": "切符", "prepare": "買っ" },
  "fr": {
    "text": "Achète les billets de train à l’avance, s’il te plaît.",
    "hints": [
      { "word": "Achète", "slots": ["prepare"] },
      { "word": "billets", "slots": ["object"] },
      { "word": "train", "slots": ["modifier"] }
    ]
  }
}
```

The response also requires an English translation with the same coverage.
The app resolves each slot against its own shortlist. The frame supplies
`電車 | の | 切符 | を | 買っ | て | おい | て | ください | 。`.
The half-open spans `te-oku [5,8)` and `te-kudasai [7,9)` share a token.
The app derives the readings, vocabulary IDs and kanji IDs from its local data.
There is no tokenizer or speech synthesis request.

## Validation and review

- Aim for 12–24 characters. Reject Japanese longer than 28 Unicode code
  points including punctuation, translations over 20 words, missing readings,
  unknown choices and duplicates against the catalogue, current session or
  generated sentences among the last 500 attempts.
- Require every slot exactly once in hints for each language. Grouped hints
  are allowed. Run both translations through the actual prompt splitter to
  check boundaries, apostrophes, repeated words and overlapping phrases.
- Send only structurally valid candidates, their dictionary meanings and the
  targets to a separate review request. The reviewer can accept or reject a
  sentence. It checks naturalness, meaning, hints, length in clauses and
  whether each target is genuinely demonstrated. This is a second call to
  the same model. Mistakes can still get through.
- Keep one unused accepted alternative in memory for **Another context**.
  The next replacement after that asks for a fresh pair. No speculative
  generation, automatic retries or new sentence cards.

## Cost, privacy and failure

Both steps use `gpt-6.2-sol` with low reasoning effort and strict Structured
Outputs through the Responses API. Output limits are 2,600 tokens for
composition and 1,200 for review. Each generation uses up to two billable
calls. Optional [answer correction](../autocorrect.js) uses the same model
and reasoning effort with a separate 1,024-token cap. This can incur one
additional charge. Blank answers and reference matches are graded locally.

Use the session key from Settings with `store: false`. Composition receives
patterns, shortlists and up to four generated examples to avoid from the
current session. Generation and review exclude learner answers, ratings,
dates and saved history. See [Privacy](../privacy.html).

The app cancels stale requests and times out after 45 seconds. On failure it
offers a catalogue exercise for the primary point when available. Dismissing a
failed replacement preserves the previous exercise. Leaving the session
restores the original catalogue draft. Only **Next** saves the attempt,
ratings, encounters and eligible unhinted vocabulary reviews. Backups preserve
the source, direction, question, reference, answer and ratings. The normalized
Japanese sentence gives each generated exercise a stable ID.

## Verification

Run `node tests/ai-grammar.test.js` for the six offline examples in both
directions and languages, invalid responses, selection, deduplication and
history import. Use `npm test` for the full suite. Before expanding coverage,
review a live pilot for naturalness, rejection rate, latency and cost per
accepted exercise. The offline fixtures cannot establish these measures.
