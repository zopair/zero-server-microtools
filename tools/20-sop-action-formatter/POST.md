A meeting produces three things worth keeping: actions with an owner and a date, decisions, and the shape of a procedure. Notes keep none of them.

Tool 20 of the 100 zero-server micro-tools: the SOP and Meeting Action-Item Formatter.

Paste raw notes, set the meeting date, and it separates the three: action items, decisions ("we decided", "we agreed", "approved"), and open questions. A decision is not filed as a task, and a question is not filed as either.

Actions are recognised four ways: a `- [ ]` checkbox, a TODO/ACTION marker, an imperative verb at the start of the line, or a request to a named person ("Sam, can you draft it by Friday?"). The owner comes from the person addressed, an @mention, the speaker, or a "Name to ..." pattern.

Due dates resolve against the meeting date: an explicit date first, then "by Friday", "tomorrow", "next week", "in 3 days", "end of month", "next month", "by the 20th". It keeps both the resolved date and the phrase it came from, so a wrong reading is visible instead of silent.

Then it drafts the SOP skeleton: the numbered steps in the order they were said, each with an owner and a due date, ready to edit into a procedure.

An action with no owner stays flagged. That is the design: the tool's job is to make the gaps visible, not to fill them with a guess.

No calendar, no task tracker, no upload, no account: one HTML file, offline, network off.

What it does not do: extraction is rule-based, relative dates follow a convention, and it does not join the call or write back to your tracker.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#Operations #MeetingNotes #SOP #ProjectManagement #ZeroServer
