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

AI practice is a session inside Grammar. The daily course and
the review queue continue to use authored exercises. Exiting returns to the
previous catalogue exercise and draft. No generation runs on app launch.

## One exercise, end to end

Suppose the learner is practising `te-oku`. The model picks a compatible
request pattern, `te-kudasai`, for a travel situation. This illustration
appears only here in the documentation.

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

## How practice adapts

[The planner](../ai-grammar.js) runs on the device before each new exercise.
All studied grammar points up to the selected level are eligible. With no
studied N4 points the brief stays at N5. The app uses the catalogue to check
recognition prerequisites, exclude exact duplicates and offer a fallback.
Neither model request receives catalogue examples or sentence templates.

1. Choose the translation direction. The normal fifth turn is a writing
   opportunity. On the third turn, a recent writing difficulty or at least
   85% successful recognition ratings can create another one. Writing still
   requires two distinct completed recognition exercises per point.
2. Choose a primary point. Recent misses in this direction carry more
   weight than older ones. A due date, low estimated recall, lapses and the
   current level also matter. Points from the last three attempts get a
   penalty to encourage rotation. This leaves the review schedule unchanged.
3. Adjust the challenge using the last 20 individual ratings in this
   direction, with at least eight ratings before using percentages. Below
   80%, or after repeated misses on the primary point, ask for a single
   clear idea. At 85% and above, allow up to three targets. Otherwise allow
   two. The 80–85% band is an initial heuristic. The model can leave out
   optional points to keep the sentence natural.
4. Suggest one or two weak words when available, a rotating selection of
   familiar words, and optionally a conjugation form to revisit. Basic N5
   words are available even if the learner studies grammar first. N4 words
   require a vocabulary card. These suggestions never issue extra ratings.
5. Rotate topic and purpose suggestions. Prefer candidates that practise
   target words and use a different structure, topic, purpose and vocabulary
   from the last six generated contexts. Masking content words before
   comparing structures helps detect simple noun swaps. This is a ranking
   preference. Exact duplicates are always discarded.

## Validation and review

- The model supplies Japanese tokens, readings, dictionary forms, exact
  target fragments and both translations with hints. Match each fragment
  verbatim, preferring an unambiguous whole-token match. Overlapping targets
  can start inside a conjugation. For example, in 買っておいてください the
  fragments ておいて and てください share a て. Keep the whole word for
  furigana and use the exact fragment in feedback and answer correction.
  Each target must be on the local shortlist and the primary is mandatory.
- Reject Japanese over 28 characters including punctuation, translations
  over 20 words, unresolved dictionary forms, ambiguous readings and exact
  duplicates against the catalogue, current session or AI sentences among
  the last 500 attempts. Dictionary readings, variants and inflected forms
  are checked locally. Kana can provide their own reading if omitted.
  Grammar readings and usage receive a second review.
- Require each dictionary term exactly once in hints for each language.
  Grouped hints are allowed. Both translations pass through the actual
  prompt splitter to check boundaries, repeated words and overlapping phrases.
  Equivalent apostrophes, hyphens and nonbreaking spaces are matched while
  preserving the original text for display.
- Send only structurally valid candidates, relevant dictionary meanings and
  the task to a separate review request. The reviewer checks naturalness,
  difficulty, readings, meaning, hint coverage and whether each highlighted
  fragment demonstrates the intended point. It also checks for obvious
  statements with no plausible communicative purpose. This is a second call
  to the same model. Mistakes can still get through.
- Keep an unused accepted alternative in memory only if it tests the same
  points. Further replacements require exactly the displayed points and
  preserve direction. If no new sentence passes validation after **Next**,
  an unused reviewed alternative in the same direction can give the learner
  another context for the last points. Each alternative can be shown once.

## Cost, privacy and failure

Both steps use `gpt-6.2-sol` with low reasoning effort and strict Structured
Outputs through the Responses API. Output limits are 2,600 tokens for
composition and 1,200 for review. Each generation uses up to two billable
calls. Optional [answer correction](../autocorrect.js) uses the same model
and reasoning effort with a separate 1,024-token cap. This can incur one
additional charge. Blank answers and reference matches are graded locally.

Use the session key from Settings with `store: false`. Composition receives
the level and difficulty, target definitions, dictionary choices, suggested
situations and an optional conjugation focus. Generation and review exclude
learner answers, ratings, dates and saved history. See [Privacy](../privacy.html).

The app cancels stale requests and times out after 45 seconds. The failure
dialog distinguishes local validation, AI review and request errors. It
offers the catalogue and, for recoverable failures, **Try again**. Each
explicit retry can make up to two paid calls. There are no automatic paid
retries. A retry focuses on the primary point or keeps all the displayed
points for **Another context**. It never saves the previous attempt again.
Dismissing a failed replacement preserves the previous exercise. Leaving the session
restores the original catalogue draft. Only **Next** saves the attempt,
ratings, encounters and eligible unhinted vocabulary reviews. Backups preserve
the source, direction, question, reference, answer, ratings and local context
metadata for future variety. The normalized
Japanese sentence gives each generated exercise a stable ID.

## Verification

Run `node tests/ai-grammar.test.js` for the six offline examples in both
directions and languages, learner profiles, validation failures, selection,
deduplication and history import. Use `npm test` for the full suite. Before release,
review a live pilot for naturalness, rejection rate, latency and cost per
accepted exercise. The offline fixtures cannot establish these measures.
