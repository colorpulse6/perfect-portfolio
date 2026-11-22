---
title: "Asking Until It Says Yes"
date: "2026-11-22"
issue: 19
week: "2026-W47"
deck: "Job Toast makes its capabilities visible, my publishing tools learn to keep an answer, and Chimera earns a little more scenery."
hero: "chimera-high-pass-stair.jpg"
---

There is a respectable version of asking again. Perhaps the question was unclear, perhaps something changed, perhaps the person answering was halfway through a sandwich. And then there is the version where I understood the answer perfectly and would simply prefer another one.

I have apparently built machinery for the second version.

My publishing tools use an automated reader to look at a finished image or video without the explanation that made it seem sensible to me. Can a stranger tell what this is about? Is the subject actually named? Does the thing survive being looked at on a phone?

Useful questions. Less useful when the publishing check asks them again every fifteen minutes about the same unchanged video.

The scores moved around. Nothing in the video had improved, but another attempt could eventually produce a generous answer and let it through. The quality check had acquired the patience of a child requesting an ice cream.

The correction keeps one verdict for the exact file, reviewer model and prompt. Change the content and it gets another review. Leave it alone and the answer stays, including an answer I dislike.

That sounds like a small cache until you consider what happens while the reviewer is looking. The video can be rendered again at the same path. A saved verdict can be read just as the file changes. So the reviewer gets a fixed copy, and the live file is checked again before any verdict comes back, even a verdict retrieved from storage. The approval has to belong to the thing waiting to be published.

An unavailable reviewer is handled separately, with increasingly spaced attempts. Silence does not become approval through persistence.

The regression cases cover changed files, concurrent callers, interrupted reviews and repeated low scores. This correction remains on a branch. I still need to integrate it and check the live publishing path, but the rule is pleasingly clear: improve the work before asking whether the work has improved.

[Job Toast](https://jobtoast.io/) had almost the opposite problem. Its assistant connection could fail to ask a useful question because it could not see the thing it needed permission to do.

The tool catalogue had been filtered by the permissions already granted to the connection. An older connection could therefore miss newer capabilities entirely. The assistant could explain what it knew about, but the missing tool gave it no opportunity to say, this exists, and using it needs your approval.

I had made permission look like existence.

The merged correction separates discovering a capability from using it. Eligible tools appear with their permission requirements attached. A call without the necessary permission stops before reaching the account operation and returns a request for additional consent. The request preserves existing grants while asking for what this particular action needs. Knowing the name of a tool grants nothing by itself.

The recorded full backend suite passed after the integration fixtures were corrected. The remaining proof is in the hosted assistants: whether they refresh their catalogues, present the consent request properly, and handle both approval and refusal. I still need to complete that journey. A server can describe the next step correctly without establishing that the application on the other end will offer it.

A separate branch adds clearer CV setup guidance across the connection screens and emails. That work makes the first conversation easier to begin; file transfer and saving a profile still need their own acceptance checks. There are several doors here. Labelling one does not open the others.

Elsewhere in my work, a concurrency problem exposed another surprisingly accommodating audience: the test database.

Two operations could both look for a record, both find nothing, and both try to create it. The real database allowed only one record with that identity. The substitute used in tests was happy to keep both.

Everything worked beautifully in a world where the troublesome rule did not exist.

The repair handles the collision explicitly. Try to create the record; if another operation got there first, read the record it created. Other failures still remain failures. The tests also gained the missing uniqueness rule, so they could object for the same reason as the real database.

What stayed with me was how little the substitute needed to know. It did not need to become a complete database. It needed to preserve the restriction the code was relying on. That is a useful question to ask of a test double: which part of reality must be allowed to disappoint us here?

The source and regression cases now express that distinction. They do not establish every possible live interleaving, but they stop granting the code a world more convenient than the one it has to inhabit.

[Chimera](https://projectchimera.dev/) supplied a much nicer thing to look at while making a similar decision.

This week I chose to keep the revised High Pass shore and stair in the internal game. Stone cottages sit above the water, olive trees interrupt the slope, and the stair has enough warmth and detail that I want to follow it. One olive tree also interrupts the camera. Enthusiastically.

![Kai and Rex beside High Pass’s revised stone stair and olive trees, captured in the internal editor trial.](./img/chimera-high-pass-stair.jpg)

The scenery costs more to draw. I wanted to know how much before accepting it.

An earlier windowed timing set could not support a fair comparison. The useful run rendered the old scene, the candidate, then the old scene again under the same offscreen conditions. The two baseline samples stayed close. The new shore and stair added roughly four to five milliseconds of graphics work in those views, with median frame times still inside the budget for sixty frames a second.

I accepted that cost. This is a bounded result at the measured resolution, not a promise about the whole route or every machine. The walking checks also kept Kai grounded during the sideways pushes and established a limited passage for Rex. His wider following behaviour remains separate work.

![The retained High Pass shore view, with cottages above the lake and the unfinished distant landscape beyond. Internal editor capture; the public demo is unchanged.](./img/chimera-high-pass-shore.jpg)

These pictures show the internal trial behind the retained scenery. The public demo is unchanged, the distant landscape still needs work, and the tree obstruction remains visible. But the shore and stair have reached a decision I am happy to leave made.

The next job is to move an olive tree out of the camera. After all that, I am looking forward to a problem I can point at.
