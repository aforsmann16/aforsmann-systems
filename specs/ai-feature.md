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

*To be added in Part E, after the eval run, using real token counts and the model's current
published price (per call and per month at 20 uses a day). Then: is it worth it for shelter
staff?*
