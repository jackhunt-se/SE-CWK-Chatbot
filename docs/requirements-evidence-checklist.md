# Operation Red Shadow - Requirements Evidence and Final Verification Checklist

**Companion to:** [`requirements.md`](requirements.md)  
**Review date:** 13 December 2026  
**Purpose:** Identify what can be supported by existing source/test evidence, what needs further checking, and how to demonstrate the implementation against the rubric.

> **Evidence classification:** "Code observed" means a relevant mechanism is present in the previously uploaded project source or a later supplied feature kit; it is **not** a claim that the current `main` branch or every stated quality target has been independently checked. "User-reported" reflects the developer's test results and demonstrations. "Evidence needed" means no objective record was provided in the materials reviewed.

## 1. Checks that matter most before submission

| Requirement(s) | What to verify | Current evidence / gap | Suggested evidence artifact |
| --- | --- | --- | --- |
| **NFR-01.1** | At least 95% of valid local chat requests complete in **≤ 1 second**. | **Evidence needed** - automated tests passing do not prove latency. | Timed test log with number of requests, environment and 95th-percentile/percentage results. |
| **NFR-01.2** | Frontend interactive in **≤ 3 seconds** under defined local conditions. | **Evidence needed**. | Browser performance measurement, device/browser and timestamp. |
| **NFR-02.1** | **At least 5 participants**; **≥ 80%** can send a question and restart unaided. | **Evidence needed** - individual developer playthroughs are not a five-person usability study. | Anonymised participant/task/result table and a short reflection. |
| **NFR-02.2; NFR-09.1** | No horizontal scrolling; controls usable at **375px** and **1280px** (including suggestions and long conversation). | Responsive CSS implemented and manually discussed; **measured evidence not provided**. | Cropped screenshots at both viewport widths, browser recorded. |
| **NFR-03.1, 03.3; NFR-09.2** | Input, Send, Restart, suggestions and collapse toggle all work using keyboard only, with visible focus. | Focus styling present in previous CSS; **full keyboard walkthrough not recorded**. | Keyboard test checklist and screenshot of focus state. |
| **NFR-03.2** | Applicable WCAG 2.2 AA text/control colour contrast. | **Evidence needed** - colour palette alone does not prove contrast. | Contrast measurements for normal text, secondary text, muted controls, buttons and mood states. |
| **FR-05.6** | Players can access historical sources supporting dialogue. | **Potential functional gap:** previous React `ChatMessage` displayed sender and text but not `sourceIds`. API metadata is not equivalent to user access. | Check latest UI; if absent, document as unmet Should or add a small sources display with tests. |
| **NFR-07.1** | Every factual historical claim links to an identifiable source. | Source identifiers and debrief source list observed in archived backend; **full content-to-source audit not done**. | Dialogue claim/source matrix; broken-link checks where applicable. |
| **NFR-07.2** | Historical dialogue reviewed by someone other than its original writer. | **Evidence needed**. | Brief reviewer log (author, reviewer, date, issue/change outcome). |
| **NFR-04.1, 04.2; NFR-08.1** | No exposed secrets; text injection displayed safely; malformed requests rejected. | React text-rendering and Express validation observed in archived source; **final-repository check needed**. | `git grep` check for secrets and API negative-test results. |
| **FR-03.5, FR-04.6** | Clarification for ambiguity; alternative replies to repeated intents. | **Needs checking** - these are Should/Could and may be partial. | Run conversational examples and document pass, partial or unimplemented honestly. |
| **FR-06.7** | Preserve session after browser refresh. | **Optional Could**; in-memory backend does not itself restore the browser session. | State clearly as deferred if not implemented; do not claim it is present. |
| **FR-09.*; FR-11.*** | Suggested responses, locked endings and restart behaviour work in all scenes. | Feature developed and user reported passing tests. | Store final test output and three short outcome playthroughs. |
| **NFR-06.2; NFR-10.1** | Frontend lint/build and server regression tests pass against final checkout. | User reported passing tests. | Save outputs of `npm run lint`, `npm run build`, and `npm test` after final merge. |
| **SUB-01–SUB-07** | Deliverables, report limit, reproducibility, contribution evidence and AI acknowledgement. | Must be checked just before submission. | ZIP inspection, final PDF/video metadata, team contribution table and submission receipts. |

## 2. Suggested minimal test-record format

Use one row per test case. A successful run needs its **expected result**, **observed result** and **evidence reference**, not merely "tested".

| Test ID | Requirement ID | Steps/input | Expected result | Actual result | Result | Evidence/owner/date |
| --- | --- | --- | --- | --- | --- | --- |
| T-CHAT-01 | FR-02.1 | Submit whitespace-only message | Rejected; no message posted | *Fill after testing* | Not recorded | *Fill* |
| T-GAME-01 | FR-11.1 | Submit report with one clue | Blocked with explanation | *Fill* | Not recorded | *Fill* |
| T-GAME-02 | FR-11.1 | Submit report with two distinct clues | Mission Accomplished | *Fill* | Not recorded | *Fill* |
| T-GAME-03 | FR-11.2 | Refuse mission with sufficient trust and clue | Change of Heart | *Fill* | Not recorded | *Fill* |
| T-GAME-04 | FR-11.3 | Admit intelligence identity | Cover Exposed | *Fill* | Not recorded | *Fill* |
| T-UI-01 | FR-09.3 | Select suggested reply | Input fills without auto-submit | *Fill* | Not recorded | *Fill* |
| T-UI-02 | NFR-02.2 | Run at 375px, then 1280px | No horizontal scroll and all essential controls usable | *Fill* | Not recorded | *Fill* |
| T-A11Y-01 | NFR-03.1 | Navigate and activate controls by keyboard | All essential controls operable | *Fill* | Not recorded | *Fill* |

## 3. Suggested evidence locations in the repo

- `server/tests/`: dialogue matching, story progression, endings, sessions, schema and HTTP API regression tests.
- `client/src/App.jsx`, `client/src/App.css`, `client/src/components/`: observable UI controls, portraits, feedback and suggested replies.
- `server/src/data/`: authored scene, intents, suggestions, source identifiers and ending debrief.
- `docs/architecture.md`: technical rationale and component boundaries; check that any architecture figure does **not** show a database if session state is in memory.
- GitHub commit and merge history: integration chronology; use specific commit hashes rather than saying "we used GitHub" without examples.
- `docs/evidence/` (optional): a small, organised selection of cropped screenshots, test logs and usability results. Do not upload participants' personal data.

## 4. High First assessment evidence beyond the requirements list

According to the provided rubric, the **High First** band looks for the following, not simply a high count of requirement rows:

1. **Architecture & implementation (40%):** clear rationale and separation of React, Express, interpreter, story rules, data and sessions; meaningful interaction; readable/maintainable code and appropriate JSDoc for major functions and modules.
2. **User experience (30%):** coherent conversations with meaningful consequences, purposeful extra features, a polished interface and tested responsiveness. Show before/after evidence of the suggested-replies usability change.
3. **Software engineering practice (30%):** requirements evolution, traceable decisions, systematic test outcomes, risks/limitations, security/robustness checks and visible contributions by all team members.

**Avoid these claims without evidence:** "fully accessible", "100% requirement coverage", "all historical claims independently verified", "all browsers supported", "performance threshold achieved" or "every user can reach all endings".

## 5. Group sign-off template

| Reviewer | Date | Scope checked | Issues identified | Resolution/evidence |
| --- | --- | --- | --- | --- |
| *Team member* | *Date* | Requirements and rubric | *Issues* | *Link* |
| *Other team member* | *Date* | Historical source verification | *Issues* | *Link* |
| *Other team member* | *Date* | Usability/accessibility testing | *Issues* | *Link* |

**Final decision:** Pending final team review and verification against the most recent `main` branch.
