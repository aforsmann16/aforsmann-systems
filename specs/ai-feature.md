# AI feature: suggest cat compatibility from behavior notes

## Spec

On the Add / edit dog screen (S1), a shelter staff member can paste free-text notes about how a
dog has behaved around cats. These might be kennel notes or what a previous foster told the
shelter. The staff member then taps "Suggest from notes". **In:** only that text, up to about
2,000 characters, with no names, phone numbers, or other personal details. **Out:** exactly one of
the three cat compatibility values S1 already allows (`Good with cats`, `Not good with cats`, or
`Unknown`), plus the one short phrase from the notes that the label is based on. The code around
the model rejects any answer that is not one of those three values. **What the user does with
it:** the suggestion pre-fills the cat compatibility field, with the phrase shown next to it as
"Based on: '…'". Staff read it, keep it or change it, and then save as usual. Nothing is saved
until a person picks the value, so a foster never sees a label the model chose alone. **When the
model is wrong:** the risky mistake is saying `Good with cats` for a dog that isn't. A foster
with a cat could take that dog (I2-Q4), and the cat could be hurt. So the prompt tells the model
to answer `Unknown` whenever the notes are vague, mixed, or don't mention cats. The eval counts
"said Good when the answer was Not good or Unknown" as its own failure. If the call fails, times
out, or returns something invalid, the field stays blank with the message "Couldn't suggest a
value. Choose one yourself." The existing S1 rule already makes staff pick a value before saving.

**Scope note:** previous-foster notes are FR-6, which is out of scope for v1. In this feature,
only staff paste the notes. Fosters do not get a new screen or a way to submit notes.

## Cost estimate

**Tokens per call:** about 465 in and 50 out. This is the average from eval run 5 (prompt v4):
14 calls used 6,506 input and 701 output tokens ([ai-eval-results.md](ai-eval-results.md)).
Most of the input is the prompt, which is the same on every call. Notes near the 2,000-character
limit add about 500 more input tokens.

**Price:** Groq `openai/gpt-oss-20b`, paid (Developer) tier: $0.075 per million input tokens and
$0.30 per million output tokens, as of December 2026. Groq's launch price was $0.10 / $0.50, so
that is used below as a high estimate.

| | Current price | High estimate (launch price) |
|---|---|---|
| Per call | $0.00005 (1/200 of a cent) | $0.00007 |
| Per call, longest notes | $0.00009 | about $0.00012 |
| Per month, 20 uses a day (600 calls) | **about $0.03** | about $0.04 |

**On the free tier, the cost is $0.** The limit there is on requests per day, not money. 20 uses a
day is well inside it.

**Spend limit:** No dollar limit is set. This app uses Groq's free tier, which never bills, so a
mistake can't run up a bill: extra calls are just refused once the daily request limit is hit. The
route also accepts calls only from signed-in staff, so strangers can't use up that limit. If the app
moved to Groq's paid tier, a monthly spend limit would go in the Groq console under Settings →
Billing → Limits, which blocks API access once the limit is reached.

**Is it worth it for shelter staff?** 
Yes, because it allows for staff to ensure that they are sending animals for suitable homes, and can trust the people that will be taking care of them.