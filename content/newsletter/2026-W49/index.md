---
title: "While You Were Away"
date: "2026-12-06"
issue: 21
week: "2026-W49"
deck: "El Form carries the right values, GalAtlas keeps the evidence attached, and Job Toast and Sector Zero prepare something worth returning to."
hero: "galatlas-universe.png"
---

I like leaving a machine to get on with something. There is a pleasant little interval where I can make coffee, look out the window, become briefly convinced that I have organised my life, while somewhere a process continues without requiring my personality.

Then I come back.

What happened while I was gone? Which version did it use? Did the thing finish, did it save, did it quietly interpret my absence as permission to invent a different economy?

That last one belongs to a game. Mostly.

## The number that leaves the form

[El Form](https://elform.dev/docs/intro), my React form library, spent part of the week learning that the thing a person edits and the thing an application saves can have different shapes.

A field contains the text `12`. A schema checks it and turns it into 1,200 cents. Previously, validating the input did not ensure that the submission received that transformed result. The form could approve the conversion and then hand over the original text, like a translator carefully reading your letter before posting it in the language it arrived in.

The new submission path carries the parsed output through to the callback, while the fields retain their editable input. The types describe both sides. That matters when a transformation changes more than a string into a number, perhaps collecting several fields into a different object altogether.

Then came the less polite cases. Three submissions can finish in six different orders. An earlier failure can arrive after a later success. A form can be reset while old work is still running.

The correction lets each caller receive its result while keeping an older attempt from rewriting the latest submission state. Reset starts a fresh group. The tests exercise all six completion orders, along with the reset and late-failure cases.

This work has reached the tracked upstream main branch. The retained checks cover installed packages and forms running in three browser engines, but a new package release remains separate. Changing what arrives in a submission callback deserves an explicit upgrade, even when the new answer is the one the schema promised.

## A planet should bring its paperwork

[GalAtlas](https://galatlas.com/) has a more extravagant version of the same problem. A planet arrives on screen carrying a radius, a mass, a temperature, an orbit. Lovely. Where did those come from?

The catalogue work now connects measurements and their uncertainties to retained NASA rows and source references. It also offers the dated source capture itself, with a checksum, so the downloadable evidence can be checked against the bytes the catalogue actually used.

![GalAtlas’s interactive universe, shown as context for this week’s catalogue and measurement work.](./img/galatlas-universe.png)

There is a particular danger in making scientific data look finished. An empty value can become zero somewhere along the way, and zero can then win a competition for the nearest or smallest thing in the universe. Congratulations to our new record holder, an absent measurement.

Candidate rankings now exclude invalid physical measurements and resolve ties by a stable identity. Reversing the catalogue order should not discover a different winner.

The nearby-star download received its own check: all 623 listed hosts were compared with the retained source distances. Separate regressions reject a damaged source download or an incorrect advertised checksum.

The catalogue changes are on tracked upstream main, with local build and browser evidence. I have not established the full hosted journey for every new surface. What I like about the direction is that the picture gives you somewhere to go, and the numbers give you a way to ask questions when you get there.

## Keep the useful part of the conversation

[Job Toast](https://jobtoast.io/) is working on a more ordinary destination: the job you were preparing for before your useful draft disappeared up a chat window.

The assistant-work branch can save application material against a selected job, including letters, private preparation, contacts and follow-ups. The Prep tab opens assistant-written documents, lets you edit them, and makes the revised version available to read back through the connection.

That last trip matters. Saving a document once is a demonstration. Editing it in one place and retrieving the change somewhere else begins to make it part of the product.


The local browser run followed that whole route: save, retry, open, edit, read back, delete. Retrying the same save kept one result. Separate database cases checked concurrent contact saves and follow-up numbering, because two helpful requests should not become two copies of the same person.

There is also an opt-in daily review inbox for assistant-found roles. Suggestions wait there until you choose what to save. An empty search still records that a search happened; a paused intake rejects another report.

These workflows remain on a local branch. I still need to choose the release and complete a real scheduled search in each hosted assistant, with a tool receipt and the expected reminder. The local checks establish the receiving end. They do not prove that an assistant will wake up tomorrow and use it.

## Two years later

[Sector Zero](https://colorpulse6.github.io/sector-zero/) takes absence rather more seriously.

Its new native branch lets the captain travel to Meridian Reach. Each leg takes fourteen captain days while a year passes outside. The return is prepaid. Back at Ashfall, construction and settlement life continue through two galactic years.

My first acceleration approach got a partially full store wrong. Multiplying a short interval of production across a long journey sounds reasonable until storage fills, supplies run down or a building finishes. The little exception becomes most of the answer.

The replacement observes exact repeating work cycles and skips repetitions only between events that can change the rules. Its results are compared with ordinary hourly simulation, including split journeys and storage boundaries.

The temporary packaged-app checks returned to a colony that had grown from four residents to ten, with completed buildings matching the dispatch. This is local branch work, not a player release. I still need to fly the round trip with a physical controller; visual checks and a second-machine run remain open too.

I particularly want to meet the people who arrived while I was away. Read the report, walk past the finished store, discover that somebody has been getting on with things.

Then perhaps I can stop checking the machinery for a minute and ask how they like it here.

<!-- Research provenance

-->
