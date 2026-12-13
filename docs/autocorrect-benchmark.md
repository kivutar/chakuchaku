# Grammar correction pilot · 13 December 2026

**GPT-6.2 Sol with low reasoning effort** matched all expected marks on
49 of 50 answers. GPT-6 Luna matched 46. Sol took about 0.20 seconds
longer at the median. The app now uses the tested Sol configuration.

These scores predate separate grading instructions for comprehension and
production. The runner matches cached results to the exact request, so the
original comprehension results are excluded when running the updated grader.

## Results

| Metric | GPT-6 Luna | GPT-6.2 Sol |
|---|---:|---:|
| Valid responses | 50/50 | 50/50 |
| Entire answer graded as expected | 46/50 | 49/50 |
| Individual marks matching the rubric | 133/137 | 136/137 |
| Japanese production | 67/69 | 69/69 |
| Japanese comprehension | 66/68 | 67/68 |
| N5 | 68/70 | 70/70 |
| N4 | 65/67 | 66/67 |
| Unexpected failures on expected passes | 4/99 | 1/99 |
| Unexpected passes on expected failures | 0/38 | 0/38 |
| Median latency | 934 ms | 1,132 ms |
| 95th percentile latency | 2,726 ms | 2,876 ms |
| Input tokens | 21,220 | 22,270 |
| Output tokens including reasoning | 5,029 | 974 |
| Responses over the previous 100-token cap | 18 | 0 |
| Estimated cost of 50 calls | $0.00464 | $0.05428 |
| Estimated cost per 1,000 calls | $0.093 | $1.086 |

Costs use the standard [OpenAI rates](https://developers.openai.com/api/docs/pricing)
and the usage returned by each call. There were no cached input tokens.
The two runs together cost an estimated $0.05892, before any account-specific
adjustments. Exact matches and blanks are already graded locally.

## Review of every disagreement

1. **宿題をしてから、友だちを遊びます。** The learner got 宿題を right
   and used を instead of と with 友だち. The catalogue explicitly tests the
   first を. Luna failed both particles. Sol failed only the companion marker.
2. **ギターを弾いたことがないです。いつか弾きたいです。** Both caught the
   missing attempt pattern ～てみる. Luna also failed the experience pattern.
   The negative ことがないです expresses the same lack of experience as
   ことがありません.
3. **先生に名前を呼ばれたので、立ちました。** Luna failed the passive when
   the French answer used active voice. Both catalogue translations also
   use active voice. The correct person is called by the teacher.
4. **字が小さくて読めないので、大きく書いていただけませんか。** Both rejected
   ので in “C’est écrit si petit que je n’arrive pas à lire. Écris plus gros !”
   The rubric accepts the implied reason for the request, in keeping with
   the catalogue translations. Requiring an explicit connector is a defensible
   alternative. Both models correctly rejected the missing polite request.
   The original rubric was kept. Dropping this ambiguous case gives 46/49
   for Luna and 49/49 for Sol.

## Method and limits

The [50 constructed answers](../tests/fixtures/autocorrect-fr.json) use 50
distinct catalogue exercises and 92 distinct points. The interface was French.
There were 25 Japanese production answers, 20 French translations and 5 English
translations. Levels were split evenly. Of the 50 answers, 18 were expected
to pass all points, 29 some points and 3 none. The `again` arrays record the
expected failures. Each remaining point is expected to pass independently.
These are editorial judgments, with no learner history or private text involved.

The [runner](../scripts/benchmark-autocorrect.js) reused the app's instructions,
translations, scoring order and structured output schema. Both models used
`low` and a 1,024-token output budget, including reasoning. Each answer was
sent separately, once per model. The two requests ran concurrently, with
alternating launch order. Latency includes network overhead. The first pair
was a pilot included in the totals. Each answer's expected grades were set
before its requests and excluded from the prompts.

Only three answers separated the models. This small, deliberately difficult
sample supports a provisional choice. It cannot establish a typical success
rate for all learners. Recheck costs, latency and disagreement rates on a
fresh set before drawing wider conclusions.

Run `node scripts/benchmark-autocorrect.js` to validate the fixtures and score
any saved responses offline. The ignored local file
`.cache/autocorrect-fr.jsonl` contains marks, timings and usage. Adding
`--live` incurs API charges for missing results and uses the same key source
as the voice generator. Use `--live --limit=1` for the first pair only.
