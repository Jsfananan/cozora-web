# Cozora Learning Journeys: first-timer audit (2026-11-11)

Run on branch `journeys-ux-audit` against live cozora.org (same code as `main` at `fbb05db`). The checklist was the set of problems found in the LiC Skills Course after a reader got "lost from Step 1". Screenshots in `audit/shots/`, captured with `audit/shoot.js`. **Status 2026-11-12:** all 8 fixes below were built in commit 9773216 and its follow-up, checked by `audit/verify.js` (desktop + phone). Not fixed: the welcome pop-up's map still draws 3 stops for every journey (decorative).

**Verdict (independent reviewer):** a first-timer can't get from the journeys picker to a working skill alone. The install guide's first step points at a post they haven't picked, and finishing the guide doesn't move the journey forward.

## The same failures as the Course

| # | Course problem | Here? | Where |
|---|---|---|---|
| 1 | Instruction refers to a skill not yet named | **Yes, worst one** | Guide step 1: "Open the skill's post on the Cozora Substack and copy the whole prompt block." Before that, it asks "How did your skill arrive? Check the skill's Cozora post." From journey step 1 there is no skill and no post yet, and the guide links to none. |
| 2 | Mock UI shows buttons that may not exist | **Yes** | Step 1 scene shows a "Copy prompt" button. The address bar reads claude.ai while the corner reads cozora.substack.com. Example skills switch between Mind Dump Digest and Red Pen, and neither is in the journey. |
| 3 | Competing instruction sets | **Partly** | Journey card, guide, and each skill post. Not checked inside the paid posts (members only). |
| 4 | Tips true for some skills only | **Yes** | "That first line tells Claude to turn it into a skill." "Answer its questions" is a whole step that's often skipped. "every new skill... takes about a minute." |
| 5 | Forks the user can't answer yet | **Yes** | The guide asks web vs desktop, then "prompt to paste" vs "downloadable file", before a skill exists. |
| 6 | No help when a step fails | **Yes** | Only the .zip upload step has a fallback. Nothing for: no Capabilities page, Claude won't build, no Save button. |
| 7 | Nothing on how to use or install later skills | **Yes** | "I'm new to AI" step 2 says only "Premium skill on Substack. Members open it in full." The "Here's how to install one" link is hidden in exactly this journey. |
| 8 | Unknown words | **Yes** | "Code execution and file creation", "Capabilities", ".zip", "trigger", "Cowork" (shown to web users too). |
| 9 | Contradicting numbers | **Minor** | The welcome pop-up's map always shows 3 stops, even for 5- and 6-step journeys. ("50+ creators" on the finish screen is allowed by canon as a community claim, so not a bug.) |
| 10 | Mark done without doing it | **Yes** | "I've done this" works without opening the step, and "Done" undoes it on one click with no warning. |
| 11 | Paywall surprise | **Yes** | Premium steps open a locked post for non-members, with no Join link on the step. |
| 12 | Phone problems | **Yes** | Journey tabs cut off ("Grov…"), "Continue at step / 2" breaks over two lines, and the welcome pop-up covers half the screen. |
| 13 | Too many places to start | **Yes** | "Follow a journey" and "Pick skills a la carte" both say Start, plus a NEW pill, a pre-selected tile, and the welcome pop-up. The welcome pop-up (z-80) sits above the install pop-up (z-70). |

## Problems the Course didn't have

- **Finishing the guide doesn't count in the journey.** Closing the pop-up only closes it. Step 1 stays open until the member also clicks "I've done this".
- **The guide remembers "done" across skills.** It saves `cz-install-done` in the browser, so reopening it for skill #2 lands on "Your skill is live." instead of step 1.
- **The guide's finish screen leads away from the journey.** Its two buttons are "Browse more skills" (to Substack) and "Back to Cozora.org". Neither goes to journey step 2.

## Facts that are wrong or unverified (checked against canon and the Anthropic help center)

- **"Type '/' in the message box and pick it from the list."** Anthropic documents `/` only for the Microsoft 365 add-ins, not for claude.ai chat. `canon.md` already marked this wrong on 2026-09-10, when the Leader's Guide was corrected.
- **"Click Save skill."** `canon.md` (2026-09-10) says the button is "Save". The CLAUDE.md here says "Save skill" was checked against Joel's screenshots. One of them is out of date, so re-check in a real account before changing it.
- **Em dashes in the guide's copy** ("copy the whole prompt block — every line", "Copied it — next", "Done — the skill is live"). The em dash ban is global.
- Verified correct: "Code execution and file creation" under Settings, Capabilities; Customize → Skills; Upload a skill; .zip under 50 MB.

## Proposed fix, same shape as the Course rebuild

1. **Install from a journey = one named skill.** When the guide opens from journey step 1, skip both forks. Name the journey's first Premium skill (The Anti-Sycophancy) and give an "Open its post" button. Keep the web/desktop toggle only on the one step where it changes anything.
2. **Finishing the guide marks journey step 1 done and lands on step 2.** Reopening the guide always starts at step 1.
3. **Under every Premium step:** "Open the post, copy the whole prompt block top to bottom, paste it into a new Claude chat, then click Save. Same as step 1." Add a reopen-the-guide link and a Join link for non-members.
4. **Remove the mock "Copy prompt" button and the mismatched address bar.** Use one example skill throughout.
5. **A "Didn't work?" line on each guide step,** plus a test at the end.
6. **Fix the facts:** drop the `/` instruction (say "mention the skill by name"), settle Save vs Save skill in a real account, and remove the em dashes.
7. **"I've done this" stays disabled until "Open step" is clicked.** The done state reads "Done · undo".
8. **Phone:** shorten "Continue at step 2" to "Continue: step 2", add a scroll hint on the tabs, and don't show the welcome pop-up over an open journey or the guide.

The guide also serves members who arrive from a Substack post with a skill already in hand, so the forks stay on `/skills-guide` itself. Only the journey entry skips them.
