# Lab 7 Reflection

## 1. What did your partner's review catch that you missed? What did you catch in theirs?
What I noticed in their was that if someone were to accidentally delete something, their problem was erased from the website. But, they fixed it to have a pop up confirming the option to delete. My partner caught that the open-count could be difficult to read when it changed. They suggested making the count announce the updates.


## 2. For one test: what would have to be broken for it to fail? If you cannot answer, what does that say about the test?
I turned off the rule that checks empty boxes. It could be bad for a staff member to save a dog with no energy level because it makes the dog match less accurate. The test would fail if there is an empty energy level, cat compatibility, child compatibility, or space needs field.


## 3. Name one piece of technical debt in your project. Is it strategic or accidental? When would you pay it down?
The previews also used my real database, which could change the data of real dogs or answers. This could be problematic because data about a dog could be changed to something not true. To help fix this, only people with certain access based on their login should be able to change the data. It was strategic though because I knew the previews were using the real database. I would pay it down before the next usability test or public release by using a separate preview database.

