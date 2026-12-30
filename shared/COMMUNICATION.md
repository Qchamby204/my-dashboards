# Original Communication Trainer reliability

These changes extend `communication-trainer.html` through the existing appearance loader. The original dashboard, curriculum, topics, scoring model and `mc_*` record keys are retained. There is no replacement trainer inside Atlas.

## Practice controls

The timer uses an absolute deadline while running and retains milliseconds when paused. A delayed interval updates from elapsed time rather than subtracting one second per callback. Start, Pause, Resume and Time's up remain consistent after a screen render. Expiry stops dictation and leaves the transcript for review; it does not log a rep automatically.

Leaving the page, hiding the app or navigating away from Train pauses the timer and stops dictation. Returning requires an explicit resume. Opening prep within the same rep preserves the scroll position. Restart rep accurately describes the existing reset action: it resets the clock and clears the transcript. Its Undo is limited to the same rep and cannot overwrite newer work.

## Dictation

The original feature uses the browser's speech recognition service, not an audio recorder. Controls now say Start/Stop dictation. No audio file is saved by this dashboard. Speech-service processing and support depend on the browser; typed transcripts and keyboard dictation remain available.

Recognition callbacks are scoped to the active engine and rep. Stopping invalidates those callbacks, retains the displayed transcript including interim text, and aborts that engine. Old results, errors and restart callbacks cannot affect the next rep. Recognition errors stop automatic retries and show a manual recovery action. The timer starts when recognition reports that listening has started, rather than while microphone permission is pending.

The distinction between [SpeechRecognition stop and abort](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) matters: stop may return a later result, while abort ends recognition without attempting a new result. The [start event](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/start_event) is used to mark active listening.

## Progress and recovery

Exports include grades and pending feedback, which the original export omitted. Export reads current in-memory progress so it also captures edits whose storage write failed. Those failures show Retry saving and Export progress. A successful retry writes the existing record keys without changing their schemas.

Imports validate recognized field and record shapes before writing, then request confirmation in the existing in-page dialog. An older backup updates the categories it contains and retains omitted categories such as grades. The plain JSON export format stays compatible with the original progress importer.

Active, unlogged transcripts remain in memory for the current page session, as before. Progress export covers logged records and preparation notes; it is not a recording archive or automatic backup of an unfinished rep.

## Verification

Synthetic tests execute the original script plus the enhancement. They cover delayed timer callbacks, pause/resume precision, navigation and visibility, microphone denial, stale recognition events, countdown expiry, reset Undo, complete exports, rejected imports, older backups and failed clipboard operations. No microphone, speech service or external grading provider is called by these tests. Physical iPhone testing remains outstanding for actual speech recognition, safe-area presentation and installed home-screen behavior.

## Library → speaking practice (September 30, 2026)

Library book notes offer “Practise explaining this · 60 seconds” for the saved
one-sentence takeaway. Saved “My understanding” cards offer the same handoff.
The link contains only a source ID in its fragment. Communicator reads that
selected source from this browser's Library records and previews it before
starting the existing 60-Second Impromptu drill. Nothing is sent to a service.
A missing source offers a return to Library; it never creates an empty practice.

Starting requires an explicit button and confirms before replacing an unfinished
practice. The source is snapshotted with the existing practice draft and saved
rep, so edits to Library do not rewrite past attempts. Opening or starting the
handoff does not grant XP; only Save practice does. Library notes, reading goals,
and topic settings are unchanged. Existing practice export/import preserves the
source and rejects malformed source records. Microphone activation remains manual.

## Guided topic practice (December 28, 2026)

`communicator-guided.js` loads after the ladder and replaces the practice screen
for ordinary topics only. The open step, keywords and one-sentence view are saved
with the existing practice draft. The brief is stored in `mc_prepNotes` under the
topic. The review prompt includes the brief and transcript, and asks for missed
points and corrections as well as the scores. Text goes to an assistant only when
the person opens the link or pastes it.

## Claude scores every practice (December 30, 2026)

There is no self-scoring step. Every prompt lists the drill's `rubric` as numbered
goals, and the result has a line for each, from 1 to 5. The parser matches them by
number. A goal that text can't show stays empty. The grade keeps them in `goals`,
and the practice keeps `rubricScores` when every goal has a score.

`finishDrill` needs a review, so a draft waits until the result comes back. A ladder
challenge passes with at least 4 on every goal. A typed number is saved, but has no
goals and can't pass a challenge. Practices saved earlier with `scoreOrigin:'self'`
are never changed and their ladder passes stand. Trends and bests use Claude's scores
once there are any, because the two scales differ.

## Pictures and the daylight look (December 30, 2026)

`communicator-space.js` draws the opening pictures on a canvas and only reads
records. On Today every point on the globe is an open topic, practiced ones are
lit, and tapping a point picks it; Another topic does the same without the globe.
Pictures are hidden from assistive technology because the text beside them carries
the same facts. They stop off screen, in a hidden tab and under reduced motion.
The sky is always daytime. `communicator-hud.css` paints it on a fixed layer, and
the pictures read `data-atlas-theme` to pick colours for the pale or deep blue sky.
The craft test measures the contrast of visible text on both.

## Motion and achievements (December 30, 2026)

`communicator-moments.js` wraps `finishDrill` and `doneLesson`. It measures rank,
practices, day streak, ladder challenges, big ideas, modules and best score per
drill before and after the save, and shows one scene for the biggest thing that
changed, with the rest listed under it. Opening the page, a sync, an import and
a restore never set one off. It stores no achievements. Milestones on Progress are
worked out from the same records each time and replay their scene when tapped.
Only Claude's scores count as a personal best.

A scene closes on a tap, a key or after about five seconds. Under reduced motion it
is a still card, the sky stops, the sunrise is skipped and the score appears at once.
The sunrise plays once a session (`mc_first_light` in sessionStorage) and is skipped
in automated browsers. The globe spins when dragged sideways and eases back to its
topic. Clouds stay faint on the deep blue sky so light text over them keeps its contrast.

## Globe lights, score replay, scenes and the year reel (December 30, 2026)

Each practiced topic is a light on the globe. Its place comes from a hash of the
topic's own words, so it never moves, and nothing is stored. Lights near each other
join up. A topic finished in this visit flies in the next time the globe is shown,
and tapping a light names it, with its date and best score.

The score ring starts at the previous review's score, or the last try at the same
topic, and moves to the new one. A small mark keeps the old place. The biggest gain
among Clarity, Structure and the other text scores is labelled Most improved in the
page itself, so it reads the same without motion.

`communicator-scenes.js` holds one drawing per category in `DEFAULT_TOPICS`, plus
Custom and Big ideas. The craft test fails if a category has no scene. They share
the loop in `communicator-space.js`, so only the ones on screen run.

`communicator-year.js` builds the reel from `mc_reps` and `mc_grades` each time it
opens. A page is left out when there is too little behind it. Records do not keep a
topic's category, so it is looked up in the topic banks, and topics that have left
the banks are not counted. Under reduced motion the reel waits for Next.

## Topics that have been practiced

`isPracticed()` reads `mc_reps` and `mc_grades`, so there is no second list to keep
in step. Matching ignores case and punctuation, and treats small rewording as the
same topic unless one version is negated. `mc_retired` still holds dismissed
topics. Restore refuses a practiced topic, and the weekly prompt lists up to 60 of
them so the assistant avoids repeats. Repeat & compare in Progress is the
deliberate way to redo one.

## Topic bank editions

A saved bank below the current `BANK_EDITION` is read with expired built-in questions removed
and the new lasting questions added. It is written only when the person next saves
a topic change. New feeds are switched on in memory in the same way, with a
`feeds-2` marker in `mc_catsEnabled` once saved, so switching one off sticks.

Edition 3 (December 29, 2026) removes 30 built-in questions that were outdated,
repeated by a big idea or another feed, or too narrow for conversation. It also
clears the November 27 news edition from saved banks. Practice history and
hand-written topics are untouched.

## One conversation with Claude (December 30, 2026)

Ordinary topics now open on a single button, Start with Claude. It opens a new
Claude chat with `coachPrompt()` filled in and copies the same prompt in case the
chat opens empty. Claude briefs, listens, asks a follow-up and scores in that one
chat. `parseGradePaste()` then reads whatever comes back: the plain RESULT lines,
older JSON (including escaped or curly quotes), a sentence with the score, or a
typed number. The latest attempt counts, and a pasted copy of the prompt is
refused with an explanation. In an open practice the result belongs to that
topic even if Claude rewords it. The five steps done without the chat remain
under Practice options. Drafts store `mode` and `sent`.
