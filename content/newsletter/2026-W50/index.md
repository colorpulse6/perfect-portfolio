---
title: "Three Pixels to the Right"
date: "2026-12-21"
issue: 22
week: "2026-W50"
deck: "Two live showcase demos, a readable Job Toast reply, and the surprisingly substantial work underneath a small arrow."
hero: "gantry-workbench.png"
---

Delayed publication of the 2026-W50 working-week draft, published 2026-12-21. Progress and remaining checks below describe that week, not new claims as of publication.

I spent part of this week deciding how far a small arrow should move.

Three pixels, it turns out. Two was a little hesitant. Something larger begins to suggest the arrow has somewhere else to be, which is unfortunate when its entire job is to help me understand where I can go.

There were more impressive things available to work on. Shaders, interactive charts, a spring simulation, whole pages changing from dark to light as you scroll. And I did work on those. But eventually the cursor arrives over a box, the box has to answer, and I find myself considering the emotional range of three pixels.

## Give the picture something to do

Two new demos joined my showcase this week, both for invented businesses, both built to let somebody try the work rather than take my description of it on trust.

[Gantry CBAM](https://nichalasbarnes.com/showcase/cbam-workbench/) is a carbon-reporting workbench with fictional shipments, supplier records, charts, a ledger and a scenario simulator. It is a dense application, which makes it an excellent place to discover whether a design still makes sense after the numbers start moving.

Clicking part of a chart should take you to the shipments responsible for that part. Obvious enough, until a shipment has been edited down to zero and the drill-down still brings it along. It belongs to the dataset. It contributes nothing to the figure you clicked.

The correction gives each chart step an explicit rule for which shipments contribute. The tests change the underlying values, follow the drill-down and compare the selected rows with the total. Elsewhere, moving between desktop and tablet layouts has to preserve the ledger filter in both the visible list and the exported file. Resizing the window should not quietly broaden the report.

![Gantry’s fictional carbon-reporting workbench, with its overview charts and shipment totals.](./img/gantry-workbench.png)

[KOMA](https://nichalasbarnes.com/showcase/motion-site/) goes in the other direction: an invented motion studio with generative graphics, interactive project pages and a lab where you can adjust a spring and watch what it does.

Here the awkward question was how to stop.

Reduced motion has to interrupt an animation already running, including the spring demonstration. Turning motion back on should not make a completed entrance introduce itself again. Hello. Hello again. Perhaps you missed the first hello while trying to make me stop moving.

The entrance now remembers that its arrival is finished, whether it completed normally or was interrupted. The recorded checks exercise both the site control and the operating-system preference, on desktop and phone layouts.

![KOMA’s motion-studio demo, with its generative hero and controls for the visual treatment.](./img/koma-motion-studio.png)

Both demos were merged and deployed this week, with release records covering the public routes. Gantry still has a filtered count label to tidy, and KOMA has a small settling snap in its slowest spring example. Working demos, with a little work still visible around the edges.

## The answer has to survive the journey

[Job Toast](https://jobtoast.io/) worked on a different kind of presentation: asking your connected assistant what deserves attention among your saved jobs, then receiving something you can actually read.

The same request now supplies a card and a plain-text answer. Suggestions carry the job, the reason, the relevant date and a link back to its record. An account with no saved jobs gets a different explanation from an account that has jobs but nothing requiring attention.

The first implementation had a rather good local assumption hiding inside it. The card expected presentation data in private metadata attached to the tool response. A host could pass along the main result and omit that metadata. The answer had arrived. The card had lost what it needed to show it.

The follow-up puts the presentation data into the structured result too. Its regression test calls the actual tool handler, removes the private metadata and checks that the company, reason and destination still render.

Opening the job needed similar care. When the host supports opening links, the card asks it to do so. Otherwise an ordinary link opens a separate tab, leaving the card where it was.

Both changes are merged. The retained local browser checks use fictional jobs; the remaining acceptance step is mine, in the connected account, checking the deployed card and opening a job without changing its status. A convincing fixture is useful. I still want to press the real button.

## A shared stop switch

Elsewhere in my work, two callers shared a protective mechanism that pauses requests after repeated failures. This is often called a circuit breaker, which gives a small piece of software the reassuring personality of an electrician.

The difficulty was what it considered shared.

Failures from one caller could open the breaker and prevent the other caller from trying. They used the same underlying service, but their observations did not necessarily justify the same decision. One part of the system was being sent home because another part had had a difficult morning.

The source correction separates their failure histories and pause decisions. The regression cases exercise the interference in both directions, including checking that recording an outcome touches only the appropriate history. I have not established the live effect here.

I like the question underneath it: when we say two things share infrastructure, which consequences have we accidentally made them share too?

## Back to the arrow

The shared design system is beginning to give several of my sites common behaviour while letting them keep their own appearance. One can have a soft shadow, another a hairline, another a hard offset block. I want fewer repeated decisions without waking up to discover that everything I make now looks like the same banking application.

This week the clickable card acquired its answer: the edge can change, and a small arrow beside the title becomes stronger and moves three pixels. A plain card stays quiet. Under reduced motion, the arrow becomes stronger without moving.

The less visible work keeps the heading meaningful, gives the link or button an accessible name, and places the keyboard focus outline where a clipped image cannot cut it off. The checks inspect rendered markup and generated styles, including whether the motion rules produce the intended result.

That card work is on local main. Adoption by the individual sites remains separate, and the full design-to-code-and-back loop still needs its complete proof.

For now I can move the cursor over a card and watch a tiny thing answer. I am still capable of spending too long looking at it. But when I click, there should be somewhere worth going.
