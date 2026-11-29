---
title: "The Useful Part Is Somewhere in Here"
date: "2026-11-29"
issue: 20
week: "2026-W48"
deck: "Cerebro clears a shelf, Job Toast answers a failed request, and Chimera gets through the shop door without quite finishing the journey."
hero: "chimera-movement-shop.jpg"
---

There is a stage of cleaning a desk where everything is visible and nothing can be found.

The receipts are beside the notebook, the notebook is underneath something I printed because apparently having it on a computer was insufficient, and somewhere in this generous exhibition of my recent activity is the thing I sat down to work on. I can account for almost every object. This has not helped.

Software can arrange the same desk much faster. Give an agent enough time and it will produce plans, screenshots, reports, temporary files, revised plans, evidence that the revised plans exist. Eventually I need somewhere to put the useful part.

[Cerebro](https://trycerebro.com/download) acquired a more selective Documents view this week.

The old panel showed its accumulated file references. That sounds reasonable until a long conversation fills it with test captures and paths into temporary working folders that have since disappeared. The app remembered where everything had been. I wanted something I could open.

The new default shows available deliverables: documents, designs, recognisable specs and mockups, and files I explicitly keep there. Incidental captures and missing files stay out of that view. The full reference list remains available, and switching between the two deletes nothing.


There is deliberately no grand intelligence deciding which of my files deserves a future. The filter uses formats, names and folders. It can miss an unusually named result, so I can keep that file myself. A modest rule with an obvious correction feels appropriate for a shelf.

Checking whether the files exist also happens away from the interface’s main thread. Otherwise the attempt to make my work easier to find could make the window hesitate while inspecting every place it remembered. A filing cabinet that requires a short lie-down whenever you open it.

The recorded focused tests passed, including keeping a file manually, removing one from disk, preserving its history and leaving other agents’ documents alone. The change is now on local main. Acceptance against a real, long-running session in the updated app remains ahead, and this is not a new public release.

I am looking forward to a shorter list.

[Job Toast](https://jobtoast.io/) needed to produce something even smaller: an answer.

Its assistant connection checks an access token before doing account work. If that check could not reach the database, the rejected asynchronous operation escaped the request handler. The client waited for a response that was no longer coming.

From the outside, waiting can look remarkably like working. There is time passing, perhaps a little animation, the reasonable assumption that something expensive must be happening somewhere. Inside, the useful part has already stopped.

The merged correction catches that failure and returns a temporary-unavailability response, with a request to wait five seconds before trying again. It also records the error for investigation. An invalid token still gets its own answer; an unavailable database does not establish that the person has lost permission.

The regression test forces the token check to fail and expects the response within a bounded request, including the retry instruction. I have verified the code and its merge into main. A fresh production check of this failure path remains open, so I am not claiming that the underlying database availability problem has disappeared.

What changed is the conversation around it. The server can say it cannot continue. The client has something concrete to respond to. Neither side needs to spend the entire timeout politely pretending the other is still thinking.

Elsewhere in my work, I found a different complication hiding in the invitation to try again.

Suppose an operation produces several results. It finishes some, fails halfway through, and waits. While it waits, somebody edits the information it started from. The retry correctly preserves the completed results and creates only the missing ones, which sounds wonderfully careful until you notice that the new results are reading the edited information.

One operation now contains two different versions of what was requested.

The mistaken assumption was that avoiding duplicate output made the retry faithful. It also had to preserve the inputs that belonged to that attempt. The correction saves those values before the first independently committed result, then uses them when the same operation resumes. Later edits can still exist without quietly rewriting the unfinished half of earlier work.

The source and regression cases cover a partial failure followed by an edit and another attempt. Older operations without that saved snapshot retain a limitation; the change cannot reconstruct information they never recorded. Live verification remains separate.

I like this problem because the retry was doing several sensible things. It was also making something nobody had asked for.

[Chimera](https://projectchimera.dev/) supplied a more visible version of getting partway there.

The movement work reached a clean internal package check on November 22. Kai started, stopped, reversed direction and passed through the shop door. The packaged battle checks passed too. After spending so much time on scenery, there is something satisfying about asking whether the person standing in it can turn around properly.

![Kai inside the shop after using its door, captured from the first internal movement package on November 22. This trial was later restored; the public demo is unchanged.](./img/chimera-movement-shop.jpg)

Then the checking machinery objected to a settings value because it expected a file path. That was a checker error. A later package actually crashed during launch. That was a different failure, and the first successful run could not answer for it.

The November 23 attempt completed its technical sequence, but the final visual review missed its time limit. Dialogue framing also remained unresolved: having dialogue text on screen did not establish that I could properly see the person speaking. The movement trials were restored, and movement acceptance remains open. The public demo is unchanged.

The next proof needs a matched view of the conversation and ordinary play, including turns and companion travel. Then I still need to play it myself. A still image cannot tell me how stopping feels.

There are jars on the shelves in that shop. I want to walk in, turn towards the counter, stop thinking about the camera and wonder what the jars are for. That is the small luxury I am trying to build: reaching the thing I came for, with enough attention left to enjoy being there.

<!-- Research provenance

-->
