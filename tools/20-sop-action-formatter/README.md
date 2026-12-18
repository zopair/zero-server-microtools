# 20 — SOP & Meeting Action-Item Formatter

A single HTML file that turns raw meeting notes into the three things that get lost: action items with an owner and a resolved due date, the decisions that were actually made, and a draft SOP built from the steps in the order they were said.

## Problem

Meeting notes stay prose, so actions are lost and the SOP never gets written. Someone promises to send something "by Friday", the note says so in a sentence, and by Monday nobody knows who owed what or when. The follow-up work is a rewrite of the meeting, done from memory, which is why it usually does not happen.

## Who it is for

- Operations and project managers running recurring meetings.
- Team leads who need actions out of a call before the next one.
- Anyone writing an SOP from how a process was described out loud.

## What it does

1. Reads notes line by line and recognises a speaker prefix (`Name: ...`), stripping it so the text can be read as a statement.
2. Separates decisions ("we decided", "we agreed", "approved") and open questions (a line ending in `?`) from actions, so a decision is not filed as a task and a question is not filed as either.
3. Recognises an action four ways: a `- [ ]` checkbox, a `TODO`/`ACTION`/`AI:`/`Next step` marker, an imperative verb at the start, or a request to a named person ("Sam, can you draft … by Friday?").
4. Resolves the owner from the person addressed, an `@mention`, the speaker, or a `Name to …` pattern, and flags an action with no owner rather than assigning it to whoever was talking.
5. Resolves the due date against the meeting date: an explicit `YYYY-MM-DD` first, then "by Friday", "tomorrow", "today"/"EOD", "next week", "in N days/weeks", "end of month", "next month", or "by the 20th". It keeps both the resolved date and the phrase it came from, so a wrong reading is visible.
6. De-duplicates identical actions.
7. Produces an SOP skeleton: the numbered steps in the order they were said, each with an owner and a due date.
8. Exports JSON and a Markdown sheet with the actions table, decisions, open questions and the draft SOP.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the notes, set the meeting date, press **Format the notes**. No calendar, no task tracker, no account.

## Inputs

- The raw notes as text, one note per line. Speakers as `Name: ...`.
- The meeting date, which every relative date resolves against, and an optional SOP title.
- The built-in example is a twelve-line ops sync with two decisions, two questions, an unowned action and several relative dates.

## Outputs

- **Verdict**: actions found, how many have an owner and a date, and which ones need a person before they go out.
- **Summary**: counts for actions, owners, dates, flags, decisions and questions.
- **Action items**: action, owner, due date, how the date was read, source line.
- **Decisions** and **open questions**.
- **Draft SOP** as Markdown, and **JSON** export.

## Limits

- Extraction is rule-based. An action written without a verb, a name or a date marker stays flagged for a person; that is the design, not a gap to be filled by guessing.
- Relative dates resolve to the next occurrence after the meeting date. That is a convention: "by Friday" said on a Friday resolves to the following Friday, which may not be what was meant.
- It does not join a call, transcribe audio, read a calendar, write back to a task tracker, or know who owns what in your organisation.
- The SOP skeleton is a draft of the steps that were spoken, not an approved procedure, and it does not infer steps nobody mentioned.

## Tests

```bash
node --test tools/20-sop-action-formatter/tests/core.test.mjs
```

Thirteen tests: a request to a named person becoming an action owned by that person with next Friday resolved, an explicit date winning over relative phrases, the checkbox/marker/imperative paths, seven relative-date forms resolved against a fixed meeting date, decisions and questions kept apart from actions, an unowned action flagged rather than guessed, an `@mention` owner, the shipped example's counts and dates, duplicate collapse, the numbered SOP skeleton, notes with no action saying so, empty and malformed input errors, and the due phrase being stripped from the text but kept as evidence.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
