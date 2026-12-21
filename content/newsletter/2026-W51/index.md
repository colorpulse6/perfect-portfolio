---
title: "The Cannon Needs a Receipt"
date: "2026-12-21"
issue: 23
week: "2026-W51"
deck: "A confectionery factory learns to keep its tickets, a materials workbench checks what a substitution changes, and Chimera unfolds its painted world."
hero: "pipwick-wonderworks.png"
---

Delayed publication of the 2026-W51 working-week draft, published 2026-12-21. Progress and remaining checks below describe that week, not new claims as of publication.

I built a cannon for firing gift-wrapped confectionery, and then spent a surprising amount of time making sure it could count.

This is how these things happen. You imagine the lid closing, the bow appearing, the pleasant mechanical anticipation before a parcel leaves the building through a method no delivery company would insure, and somewhere underneath all that sits a ticket number. A small, ordinary number. Surely the least interesting part of the machine.

Then you open another tab.

## Please retain your golden ticket

[Pipwick Wonderworks](https://nichalasbarnes.com/showcase/wonder-factory/) is a new showcase demo for an invented confectionery factory. You move through five animated workshops, mix a recipe, customise a tin and send the finished parcel through the gift-wrap cannon. The machinery is the website, rather than a film playing behind a website that would prefer you booked a consultation.

There is optional sound, a calm mode and an interactive illustrated alternative when the browser cannot run the 3D scene. I wanted the place to remain somewhere you could do things, even when some of its theatre had to go.

![Pipwick’s interactive confectionery factory, an invented business built as a working showcase demo.](./img/pipwick-wonderworks.png)

The ticket turned into its own little engineering project because two tabs can disagree about what the browser will let them save. One can use the browser database while another falls back to simpler storage. Either can run out of room. And the fallback copy can contain the only surviving record of a parcel.

Copying the supposedly authoritative book over that fallback would be an efficient way to tidy the records and lose the customer’s ticket. Excellent filing. No parcel.

The correction merges the books, stores any ticket found only in the fallback before replacing that copy, and allocates the next number as one protected operation. It also distinguishes the ticket history from the ticket currently on display. A later request to build another batch should clear the stand, even if an older book contains more entries.

The regression cases cover those disagreements, full storage and failed writes. When saving is unavailable, the factory says the ticket belongs to this visit only. The cannon can still perform. It just cannot promise to remember.

Pipwick is merged and deployed, with recorded desktop and mobile browser checks. The sweets remain imaginary. The storage problem was quite real.

## A different piece of metal

[Kerno Materials](https://nichalasbarnes.com/showcase/bom-traceability/) is another newly live showcase demo, this time a materials workbench for an invented manufacturer. Graphite surfaces, copper accents, an assembly tree, provenance records, charts and a bench where you can try alternative materials.

It is almost aggressively sensible after the cannon.

Choose a different alloy and the mass changes, the cost changes, the carbon total changes, perhaps the recycled share improves while the price becomes less agreeable. The useful part is watching those consequences travel through the same assembly, rather than admiring six numbers that were separately typed into six attractive boxes.

![Kerno’s materials workbench, with fictional components, assembly totals and lot provenance.](./img/kerno-materials.png)

The tests enumerate all 243 combinations of the available grades and check that the parts still add up. Recycled content is weighted by mass. The exported dossier uses the active components and their current records.

But the detail I like most is what does not travel with a substitution.

Verification belongs to a particular lot. If I have checked one batch of metal, choosing another grade for the same component does not make the new batch verified by association. The component still occupies the same row, wears the same name, performs the same job. Its evidence has changed.

So the replacement starts pending. Returning to the original lot brings back that lot’s own status. The tests make the distinction explicit.

There is something pleasing about a workbench that lets an improvement make the picture temporarily less tidy. Lower carbon, higher recycled content, another certificate to check. A useful decision can create more work. I would like the interface to admit that before I export the lovely report.

Kerno is merged and deployed too. Its suppliers, certificates and targets are demonstration data, and the application runs in the browser without a backend. It demonstrates the interactions and bookkeeping; it does not certify anybody’s manufacturing process.

## The map stays where you left it

[Chimera](https://projectchimera.dev/world/) acquired a painted world map on its public development site. Twenty-four regions open into art and notes, with six smaller Osnis zones appearing as you zoom closer. Where there are game captures, you can compare them with the concepts. Where a place remains an idea, it keeps that label.

![Chimera’s published painted world map, with selectable regions leading to art and development notes.](./img/chimera-painted-map.png)

I like maps for their unreasonable ability to make me miss places I have never visited. Put a mountain behind a coast, give the coast a name, and I begin to feel that I have neglected an important journey.

Which makes the labels matter. A painting, an internal game capture and a place available in the download are different promises. The map brings them together without making them equivalent. This site release does not change the downloadable game, and later art additions remain under local review.

There was also a smaller journey to repair. Selecting a region could make the page jump because the browser recognised the region’s address as a request to scroll to its moving marker. The map was trying to open a place while the browser tried to take me there physically.

The interactive controller now owns those region addresses after loading, while static links remain available without JavaScript. On mobile, opening the detail sheet scrolls only far enough to reveal it. Choosing the next region should leave the world under your hand.

The recorded browser checks cover region links, history, focus return and touch gestures. A physical phone check remains separate from the emulated one.

I still want the extravagant things. The painted mountains, the machines with unnecessary pipes, the parcel departing through a cannon. But I am becoming fond of the moment after the spectacle, when I look down and find the small thing I expected to keep.

A ticket. A certificate that belongs to this piece of metal. My place on the map.

<!-- Research provenance

-->
