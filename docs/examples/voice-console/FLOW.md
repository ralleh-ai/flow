# Rehearse the press proof review

Maya approves the stock. Jordan releases the plates. The operator is halfway through writing the approval question when they reach for a shortcut. The two [baseline](initial.flow) and [revised](voice-console.flow) scripts record what changes during design. Each screenshot comes from the [working preview](preview.html), captured by `node dev/tests/vector.mjs --capture` from the repository root.

| Frame | Start here | Evidence to inspect |
| --- | --- | --- |
| Fixed rail | Open `preview.html?version=1` | The three permanent shortcuts occupy the column. The prep agenda lives in the reply. |
| Working rail | Open the default preview. Check the second task and type “Before Jordan releases the plates:” | Beat 8. The count reads 2 / 3. The same two lines in the transcript carry checkmarks. Only sign-off remains. |
| Interrupted draft | Open Shortcuts, page forward, then press Tab twice to focus Ask for sign-off | Beats 9 and 10. The panel overlaps the populated rail. Contacts and the unfinished sentence stay visible. |
| Phone | Choose Ask for sign-off. Resize the same page to 410 px. Start with the light theme for this rehearsal. | Beats 11 and 12. The full question wraps, the checklist remains at 2 / 3, and the transcript still has its original two turns. |

## Two endings to try

Start at the interrupted draft. Press Escape (beat 11a). The original sentence should still end in a colon. The Shortcuts button should receive focus. Reopen it and check the page count has returned to 1 / 2.

Page forward again. The first action receives focus. Tab twice to read the full question, then activate Ask for sign-off (beat 11). You should be typing after “Before Jordan releases the plates: Maya, can you confirm the uncoated stock in writing by 3:30?” Add another word. Only pressing Send or Enter should add the message to the transcript. Shift+Enter inserts a line break.

For the light-phone rehearsal, start the page with `?theme=light` and resize after choosing the shortcut. Reloading starts a fresh fixture. The phone view demonstrates responsive continuity within one session.
