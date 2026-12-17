# Requirements Testing Evidence

**Project:** Operation Red Shadow: Conversations with Che  
**Source of requirements:** [`requirements.md`](requirements.md)  
**Evidence register:** [`requirements-evidence-index.csv`](requirements-evidence-index.csv)

This document indexes the screenshots supplied by the team and maps them to the original functional and non-functional requirements. Click **View screenshot** under a requirement to expand its evidence. A screenshot shows an observed test or implementation; it is **not automatically a passing result**. Results marked for review require human confirmation before sign-off.

## Coverage at a glance

| Measure | Count |
| --- | ---: |
| Requirements in current `requirements.md` | **108** (82 FR; 26 NFR) |
| Screenshot files supplied | **102** (79 FR; 23 NFR) |
| Requirements with a mapped screenshot | **105 / 108** |
| Requirements without a screenshot | **3** (NFR-10.4, NFR-10.5, NFR-10.6) |
| Requirements explicitly reported not met | **5** |
| Backend regression suite (reported separately) | **144 passed, 0 failed** |

**Testers:** Jake collected evidence for FR-01.1–FR-01.7, FR-02.1–FR-02.4, FR-03.1, FR-04.2–FR-04.4, FR-04.6, FR-05.1–FR-05.5, FR-06.1–FR-06.2 and FR-07.1. The **Jack** collected the rest. This describes who gathered the evidence, not necessarily who wrote the underlying implementation. Replace “Jack” with the contributor’s preferred name before submission if desired.

### Explicitly reported gaps

- **FR-03.6 - Not met (reported):** Tested “Hello”, “Hi” and “Good morning”: all returned unmatched. Optional greeting recognition was not implemented.
- **FR-04.5 - Not met (reported):** Reported not implemented: no separate topic history was found. RECHECK: the historical scene defines discussed_* flags that might satisfy the requirement if persisted in session state.
- **FR-05.6 - Not met (reported):** Player-accessible historical source references were not identified. Backend source IDs alone do not establish user access.
- **FR-06.7 - Not met (reported):** Refreshing the browser restarts the experience at the Mission Briefing instead of restoring conversation history.
- **FR-06.8 - Not met (reported):** Reported not implemented: an expired session prompts the player to restart. RECHECK: this alone does not prove whether an ordinary temporary network failure can be recovered from without refreshing.

### Items needing a final evidence check

- **FR-12.2:** Replace the existing screenshot with one showing a historical message and its `sourceIds`; the supplied image only shows `state.scene`.
- **NFR-10.3:** Add a clean-checkout verification record; the supplied image shows a Vite development server, not the complete reproducibility check.
- **NFR-01.2:** A load-event timestamp is not the same as verified time-to-interactivity.
- **NFR-07.2:** Confirm that the reviewer completed accuracy checks where the sheet currently says “Check”.
- **NFR-10.4–NFR-10.6:** No screenshots supplied. These are final packaging/documentation/source-review checks; evidence can be a small final checklist or command output.
- **FR-04.5 and FR-06.8:** Keep their reported results until targeted tests clarify whether some behaviour is implemented.

### Evidence interpretation

- **Evidence captured - confirm outcome:** image exists, but its complete pass/fail outcome has not been independently established from this archive.
- **Automated test passed:** supported by the full Node test output supplied during the testing conversation.
- **Review screenshot / coverage:** image exists but is partial, reused, or does not conclusively establish the entire requirement.
- **Not met (reported):** reported by Jack; see explanation and any retest note.
- **Evidence not supplied:** no mapped image in the submitted screenshots ZIP.

**Before public upload:** Review screenshot images for local file paths, usernames, passwords, tokens, or other information you do not want published. Preserve original, unedited testing records privately if you make privacy-redacted copies.

---

## Functional requirements

### FR-01 - User messaging and display

#### FR-01.1 - Must

**Requirement:** The system shall display a text input field for users to enter messages.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-01.1</summary>

![FR-01.1 test evidence](evidence/screenshots/FRs/FR01.1.png)

[Open image directly](evidence/screenshots/FRs/FR01.1.png)

</details>

---

#### FR-01.2 - Must

**Requirement:** The system shall allow users to submit a message using the Enter key.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-01.2</summary>

![FR-01.2 test evidence](evidence/screenshots/FRs/FR01.2.png)

[Open image directly](evidence/screenshots/FRs/FR01.2.png)

</details>

---

#### FR-01.3 - Must

**Requirement:** The system shall provide a Send button for submitting messages.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-01.3</summary>

![FR-01.3 test evidence](evidence/screenshots/FRs/FR01.3.png)

[Open image directly](evidence/screenshots/FRs/FR01.3.png)

</details>

---

#### FR-01.4 - Must

**Requirement:** The system shall display submitted user messages in the conversation area.  
**Tester:** Jake  
**Recorded result:** Review screenshot / coverage

**Note:** Shares one composite screenshot with FR-01.5, FR-01.6 and FR-01.7.

<details>
<summary>View screenshot - FR-01.4</summary>

![FR-01.4 test evidence](evidence/screenshots/FRs/FR01.4-7.png)

[Open image directly](evidence/screenshots/FRs/FR01.4-7.png)

</details>

---

#### FR-01.5 - Must

**Requirement:** The system shall display chatbot responses in the conversation area.  
**Tester:** Jake  
**Recorded result:** Review screenshot / coverage

**Note:** Shares one composite screenshot with FR-01.4, FR-01.6 and FR-01.7.

<details>
<summary>View screenshot - FR-01.5</summary>

![FR-01.5 test evidence](evidence/screenshots/FRs/FR01.4-7.png)

[Open image directly](evidence/screenshots/FRs/FR01.4-7.png)

</details>

---

#### FR-01.6 - Must

**Requirement:** The system shall display conversation messages in chronological order.  
**Tester:** Jake  
**Recorded result:** Review screenshot / coverage

**Note:** Shares one composite screenshot with FR-01.4, FR-01.5 and FR-01.7.

<details>
<summary>View screenshot - FR-01.6</summary>

![FR-01.6 test evidence](evidence/screenshots/FRs/FR01.4-7.png)

[Open image directly](evidence/screenshots/FRs/FR01.4-7.png)

</details>

---

#### FR-01.7 - Should

**Requirement:** The system should clear the text input field after successful message submission.  
**Tester:** Jake  
**Recorded result:** Review screenshot / coverage

**Note:** Shares one composite screenshot with FR-01.4, FR-01.5 and FR-01.6.

<details>
<summary>View screenshot - FR-01.7</summary>

![FR-01.7 test evidence](evidence/screenshots/FRs/FR01.4-7.png)

[Open image directly](evidence/screenshots/FRs/FR01.4-7.png)

</details>

---

### FR-02 - Input validation and loading feedback

#### FR-02.1 - Must

**Requirement:** The system shall reject messages containing only whitespace characters.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.1</summary>

![FR-02.1 test evidence](evidence/screenshots/FRs/FR02.1.png)

[Open image directly](evidence/screenshots/FRs/FR02.1.png)

</details>

---

#### FR-02.2 - Must

**Requirement:** The system shall normalise letter casing before performing intent recognition.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.2</summary>

![FR-02.2 test evidence](evidence/screenshots/FRs/FR02.2.png)

[Open image directly](evidence/screenshots/FRs/FR02.2.png)

</details>

---

#### FR-02.3 - Must

**Requirement:** The system shall remove leading and trailing whitespace before processing submitted text.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.3</summary>

![FR-02.3 test evidence](evidence/screenshots/FRs/FR02.3.png)

[Open image directly](evidence/screenshots/FRs/FR02.3.png)

</details>

---

#### FR-02.4 - Must

**Requirement:** The system shall reject submitted messages exceeding 500 characters.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.4</summary>

![FR-02.4 test evidence](evidence/screenshots/FRs/FR02.4.png)

[Open image directly](evidence/screenshots/FRs/FR02.4.png)

</details>

---

#### FR-02.5 - Must

**Requirement:** The backend shall reject message requests containing a non-string message value.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.5</summary>

![FR-02.5 test evidence](evidence/screenshots/FRs/FR02.5.png)

[Open image directly](evidence/screenshots/FRs/FR02.5.png)

</details>

---

#### FR-02.6 - Should

**Requirement:** The interface should display a visible processing indicator while awaiting a backend response.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-02.6</summary>

![FR-02.6 test evidence](evidence/screenshots/FRs/FR02.6.png)

[Open image directly](evidence/screenshots/FRs/FR02.6.png)

</details>

---

### FR-03 - Intent recognition and fallback

#### FR-03.1 - Must

**Requirement:** The system shall identify supported conversational intents from submitted text using predefined matching rules.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-03.1</summary>

![FR-03.1 test evidence](evidence/screenshots/FRs/FR03.1.png)

[Open image directly](evidence/screenshots/FRs/FR03.1.png)

</details>

---

#### FR-03.2 - Must

**Requirement:** The system shall recognise multiple predefined phrasings associated with the same intent.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-03.2</summary>

![FR-03.2 test evidence](evidence/screenshots/FRs/FR03.2.png)

[Open image directly](evidence/screenshots/FRs/FR03.2.png)

</details>

---

#### FR-03.3 - Must

**Requirement:** The system shall retrieve the dialogue response associated with a recognised intent.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-03.3</summary>

![FR-03.3 test evidence](evidence/screenshots/FRs/FR03.3.png)

[Open image directly](evidence/screenshots/FRs/FR03.3.png)

</details>

---

#### FR-03.4 - Must

**Requirement:** The system shall return a fallback response when no supported intent is recognised.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-03.4</summary>

![FR-03.4 test evidence](evidence/screenshots/FRs/FR03.4.png)

[Open image directly](evidence/screenshots/FRs/FR03.4.png)

</details>

---

#### FR-03.5 - Should

**Requirement:** The system should request clarification when multiple supported intents cannot be distinguished.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Screenshot shows ambiguous interpreter output; check whether the UI asks for clarification, as the requirement specifies.

<details>
<summary>View screenshot - FR-03.5</summary>

![FR-03.5 test evidence](evidence/screenshots/FRs/FR03.5.png)

[Open image directly](evidence/screenshots/FRs/FR03.5.png)

</details>

---

#### FR-03.6 - Could

**Requirement:** The system could recognise a predefined set of common greetings.  
**Tester:** Jack  
**Recorded result:** Not met (reported)

**Note:** Tested “Hello”, “Hi” and “Good morning”: all returned unmatched. Optional greeting recognition was not implemented.

<details>
<summary>View screenshot - FR-03.6</summary>

![FR-03.6 test evidence](evidence/screenshots/FRs/FR03.6.png)

[Open image directly](evidence/screenshots/FRs/FR03.6.png)

</details>

---

### FR-04 - Conversational context

#### FR-04.1 - Must

**Requirement:** The system shall maintain the current conversation topic during an active session.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-04.1</summary>

![FR-04.1 test evidence](evidence/screenshots/FRs/FR04.1.png)

[Open image directly](evidence/screenshots/FRs/FR04.1.png)

</details>

---

#### FR-04.2 - Must

**Requirement:** The system shall update the current topic when a recognised question introduces a different supported topic.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-04.2</summary>

![FR-04.2 test evidence](evidence/screenshots/FRs/FR04.2.png)

[Open image directly](evidence/screenshots/FRs/FR04.2.png)

</details>

---

#### FR-04.3 - Must

**Requirement:** The system shall select a context-specific response for predefined follow-up intents based on the current conversation topic.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-04.3</summary>

![FR-04.3 test evidence](evidence/screenshots/FRs/FR04.3.png)

[Open image directly](evidence/screenshots/FRs/FR04.3.png)

</details>

---

#### FR-04.4 - Must

**Requirement:** The system shall preserve previously displayed messages when a conversation topic changes.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-04.4</summary>

![FR-04.4 test evidence](evidence/screenshots/FRs/FR04.4.png)

[Open image directly](evidence/screenshots/FRs/FR04.4.png)

</details>

---

#### FR-04.5 - Should

**Requirement:** The system should track which supported historical topics have been discussed during the current session.  
**Tester:** Jack  
**Recorded result:** Not met (reported)

**Note:** Reported not implemented: no separate topic history was found. RECHECK: the historical scene defines discussed_* flags that might satisfy the requirement if persisted in session state.

<details>
<summary>View screenshot - FR-04.5</summary>

![FR-04.5 test evidence](evidence/screenshots/FRs/FR04.5.png)

[Open image directly](evidence/screenshots/FRs/FR04.5.png)

</details>

---

#### FR-04.6 - Could

**Requirement:** The system could select alternative predefined responses when a user repeats a previously recognised intent.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-04.6</summary>

![FR-04.6 test evidence](evidence/screenshots/FRs/FR04.6.png)

[Open image directly](evidence/screenshots/FRs/FR04.6.png)

</details>

---

### FR-05 - Historical content and sources

#### FR-05.1 - Must

**Requirement:** The system shall provide predefined dialogue covering Che Guevara’s early life.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-05.1</summary>

![FR-05.1 test evidence](evidence/screenshots/FRs/FR05.1.png)

[Open image directly](evidence/screenshots/FRs/FR05.1.png)

</details>

---

#### FR-05.2 - Must

**Requirement:** The system shall provide predefined dialogue covering Che Guevara’s participation in the Cuban Revolution.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-05.2</summary>

![FR-05.2 test evidence](evidence/screenshots/FRs/FR05.2.png)

[Open image directly](evidence/screenshots/FRs/FR05.2.png)

</details>

---

#### FR-05.3 - Must

**Requirement:** The system shall provide predefined dialogue covering Che Guevara’s political beliefs.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-05.3</summary>

![FR-05.3 test evidence](evidence/screenshots/FRs/FR05.3.png)

[Open image directly](evidence/screenshots/FRs/FR05.3.png)

</details>

---

#### FR-05.4 - Must

**Requirement:** The system shall provide predefined dialogue covering significant controversies surrounding Che Guevara’s actions and legacy.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-05.4</summary>

![FR-05.4 test evidence](evidence/screenshots/FRs/FR05.4.png)

[Open image directly](evidence/screenshots/FRs/FR05.4.png)

</details>

---

#### FR-05.5 - Must

**Requirement:** The system shall display a notice identifying the chatbot’s dialogue as a historical reconstruction.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-05.5</summary>

![FR-05.5 test evidence](evidence/screenshots/FRs/FR05.5.png)

[Open image directly](evidence/screenshots/FRs/FR05.5.png)

</details>

---

#### FR-05.6 - Should

**Requirement:** The system should provide users with access to historical sources supporting its dialogue content.  
**Tester:** Jack  
**Recorded result:** Not met (reported)

**Note:** Player-accessible historical source references were not identified. Backend source IDs alone do not establish user access.

<details>
<summary>View screenshot - FR-05.6</summary>

![FR-05.6 test evidence](evidence/screenshots/FRs/FR05.6.png)

[Open image directly](evidence/screenshots/FRs/FR05.6.png)

</details>

---

### FR-06 - Conversation lifecycle and recovery

#### FR-06.1 - Must

**Requirement:** The system shall display an introductory chatbot message when a new conversation starts.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.1</summary>

![FR-06.1 test evidence](evidence/screenshots/FRs/FR06.1.png)

[Open image directly](evidence/screenshots/FRs/FR06.1.png)

</details>

---

#### FR-06.2 - Must

**Requirement:** The system shall provide a function for restarting the conversation.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.2</summary>

![FR-06.2 test evidence](evidence/screenshots/FRs/FR06.2.png)

[Open image directly](evidence/screenshots/FRs/FR06.2.png)

</details>

---

#### FR-06.3 - Must

**Requirement:** The system shall clear the displayed conversation history when the user restarts the conversation.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.3</summary>

![FR-06.3 test evidence](evidence/screenshots/FRs/FR06.3.png)

[Open image directly](evidence/screenshots/FRs/FR06.3.png)

</details>

---

#### FR-06.4 - Must

**Requirement:** The system shall reset the current conversational context and gameplay state (suspicion, trust, collected intelligence) when the user restarts the conversation.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.4</summary>

![FR-06.4 test evidence](evidence/screenshots/FRs/FR06.4.png)

[Open image directly](evidence/screenshots/FRs/FR06.4.png)

</details>

---

#### FR-06.5 - Must

**Requirement:** The system shall display an error message when a backend request fails.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.5</summary>

![FR-06.5 test evidence](evidence/screenshots/FRs/FR06.5.png)

[Open image directly](evidence/screenshots/FRs/FR06.5.png)

</details>

---

#### FR-06.6 - Should

**Requirement:** The system should prevent duplicate submissions while awaiting a response to the current request.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-06.6</summary>

![FR-06.6 test evidence](evidence/screenshots/FRs/FR06.6.png)

[Open image directly](evidence/screenshots/FRs/FR06.6.png)

</details>

---

#### FR-06.7 - Could

**Requirement:** The system could preserve the conversation history after a browser refresh.  
**Tester:** Jack  
**Recorded result:** Not met (reported)

**Note:** Refreshing the browser restarts the experience at the Mission Briefing instead of restoring conversation history.

<details>
<summary>View screenshot - FR-06.7</summary>

![FR-06.7 test evidence](evidence/screenshots/FRs/FR06.7.png)

[Open image directly](evidence/screenshots/FRs/FR06.7.png)

</details>

---

#### FR-06.8 - Should

**Requirement:** The system should allow users to submit a new message after a failed backend request without refreshing the page.  
**Tester:** Jack  
**Recorded result:** Not met (reported)

**Note:** Reported not implemented: an expired session prompts the player to restart. RECHECK: this alone does not prove whether an ordinary temporary network failure can be recovered from without refreshing.

<details>
<summary>View screenshot - FR-06.8</summary>

![FR-06.8 test evidence](evidence/screenshots/FRs/FR06.8.png)

[Open image directly](evidence/screenshots/FRs/FR06.8.png)

</details>

---

### FR-07 - Narrative gameplay

#### FR-07.1 - Must

**Requirement:** The system shall display a mission briefing before the conversational experience begins.  
**Tester:** Jake  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.1</summary>

![FR-07.1 test evidence](evidence/screenshots/FRs/FR07.1.png)

[Open image directly](evidence/screenshots/FRs/FR07.1.png)

</details>

---

#### FR-07.2 - Must

**Requirement:** The system shall maintain the player's current narrative stage during an active session.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.2</summary>

![FR-07.2 test evidence](evidence/screenshots/FRs/FR07.2.png)

[Open image directly](evidence/screenshots/FRs/FR07.2.png)

</details>

---

#### FR-07.3 - Must

**Requirement:** The system shall maintain a suspicion value for the current session.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.3</summary>

![FR-07.3 test evidence](evidence/screenshots/FRs/FR07.3.png)

[Open image directly](evidence/screenshots/FRs/FR07.3.png)

</details>

---

#### FR-07.4 - Must

**Requirement:** The system shall update suspicion when a predefined suspicious interaction is recognised.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Uses the same image as FR-07.3; a suspicion-changing interaction should be evident to prove the update.

<details>
<summary>View screenshot - FR-07.4</summary>

![FR-07.4 test evidence](evidence/screenshots/FRs/FR07.4.png)

[Open image directly](evidence/screenshots/FRs/FR07.4.png)

</details>

---

#### FR-07.5 - Must

**Requirement:** The system shall record intelligence objectives completed by the player.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.5</summary>

![FR-07.5 test evidence](evidence/screenshots/FRs/FR07.5.png)

[Open image directly](evidence/screenshots/FRs/FR07.5.png)

</details>

---

#### FR-07.6 - Must

**Requirement:** The system shall maintain a trust value during the current session.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.6</summary>

![FR-07.6 test evidence](evidence/screenshots/FRs/FR07.6.png)

[Open image directly](evidence/screenshots/FRs/FR07.6.png)

</details>

---

#### FR-07.7 - Must

**Requirement:** The system shall select predefined dialogue according to the current narrative state.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.7</summary>

![FR-07.7 test evidence](evidence/screenshots/FRs/FR07.7.png)

[Open image directly](evidence/screenshots/FRs/FR07.7.png)

</details>

---

#### FR-07.8 - Must

**Requirement:** The system shall determine the player's ending from predefined narrative conditions.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.8</summary>

![FR-07.8 test evidence](evidence/screenshots/FRs/FR07.8.png)

[Open image directly](evidence/screenshots/FRs/FR07.8.png)

</details>

---

#### FR-07.9 - Must

**Requirement:** The system shall display an ending corresponding to the player's final narrative state.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-07.9</summary>

![FR-07.9 test evidence](evidence/screenshots/FRs/FR07.9.png)

[Open image directly](evidence/screenshots/FRs/FR07.9.png)

</details>

---

#### FR-07.10 - Must

**Requirement:** The system shall provide a historical debrief following the ending.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Uses the same image as FR-07.9; verify that the historical debrief is actually legible in the ending.

<details>
<summary>View screenshot - FR-07.10</summary>

![FR-07.10 test evidence](evidence/screenshots/FRs/FR07.10.png)

[Open image directly](evidence/screenshots/FRs/FR07.10.png)

</details>

---

### FR-08 - Visual feedback and conversation usability

#### FR-08.1 - Must

**Requirement:** The interface shall visually distinguish player, Che and narrator messages.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.1</summary>

![FR-08.1 test evidence](evidence/screenshots/FRs/FR08.1.png)

[Open image directly](evidence/screenshots/FRs/FR08.1.png)

</details>

---

#### FR-08.2 - Must

**Requirement:** The conversation history shall scroll without moving the message input off-screen at supported desktop viewport sizes.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.2</summary>

![FR-08.2 test evidence](evidence/screenshots/FRs/FR08.2.png)

[Open image directly](evidence/screenshots/FRs/FR08.2.png)

</details>

---

#### FR-08.3 - Should

**Requirement:** The interface shall show a Che portrait with a text description of the current demeanour.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.3</summary>

![FR-08.3 test evidence](evidence/screenshots/FRs/FR08.3.png)

[Open image directly](evidence/screenshots/FRs/FR08.3.png)

</details>

---

#### FR-08.4 - Should

**Requirement:** The portrait shall update to the appropriate one of five authored expressions as server-reported trust, suspicion and ending values change.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.4</summary>

![FR-08.4 test evidence](evidence/screenshots/FRs/FR08.4.png)

[Open image directly](evidence/screenshots/FRs/FR08.4.png)

</details>

---

#### FR-08.5 - Should

**Requirement:** The interface shall display progress towards two intelligence discoveries using a visible count or icons.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.5</summary>

![FR-08.5 test evidence](evidence/screenshots/FRs/FR08.5.png)

[Open image directly](evidence/screenshots/FRs/FR08.5.png)

</details>

---

#### FR-08.6 - Should

**Requirement:** The interface should briefly notify the player when trust, suspicion or intelligence increases.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.6</summary>

![FR-08.6 test evidence](evidence/screenshots/FRs/FR08.6.png)

[Open image directly](evidence/screenshots/FRs/FR08.6.png)

</details>

---

#### FR-08.7 - Must

**Requirement:** The interface shall display an ending title, summary and a Play Again control when the story concludes.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-08.7</summary>

![FR-08.7 test evidence](evidence/screenshots/FRs/FR08.7.png)

[Open image directly](evidence/screenshots/FRs/FR08.7.png)

</details>

---

### FR-09 - Contextual suggested replies and mission guidance

#### FR-09.1 - Must

**Requirement:** The server shall return authored suggestions appropriate to the current scene and dialogue node.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.1</summary>

![FR-09.1 test evidence](evidence/screenshots/FRs/FR09.1.png)

[Open image directly](evidence/screenshots/FRs/FR09.1.png)

</details>

---

#### FR-09.2 - Must

**Requirement:** Each suggested reply shall contain a player-readable label and a message that the conversation engine can process.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.2</summary>

![FR-09.2 test evidence](evidence/screenshots/FRs/FR09.2.png)

[Open image directly](evidence/screenshots/FRs/FR09.2.png)

</details>

---

#### FR-09.3 - Must

**Requirement:** Selecting a suggested reply shall populate the existing input without sending it automatically.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Uses the same image as FR-09.2; verify that input is filled without automatic submission.

<details>
<summary>View screenshot - FR-09.3</summary>

![FR-09.3 test evidence](evidence/screenshots/FRs/FR09.3.png)

[Open image directly](evidence/screenshots/FRs/FR09.3.png)

</details>

---

#### FR-09.4 - Must

**Requirement:** The player shall remain able to enter a free-text message instead of selecting a suggestion.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.4</summary>

![FR-09.4 test evidence](evidence/screenshots/FRs/FR09.4.png)

[Open image directly](evidence/screenshots/FRs/FR09.4.png)

</details>

---

#### FR-09.5 - Should

**Requirement:** The player should be able to expand and collapse suggested replies.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.5</summary>

![FR-09.5 test evidence](evidence/screenshots/FRs/FR09.5.png)

[Open image directly](evidence/screenshots/FRs/FR09.5.png)

</details>

---

#### FR-09.6 - Must

**Requirement:** Suggested replies shall update after successful conversation turns and mission restarts.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.6</summary>

![FR-09.6 test evidence](evidence/screenshots/FRs/FR09.6.png)

[Open image directly](evidence/screenshots/FRs/FR09.6.png)

</details>

---

#### FR-09.7 - Must

**Requirement:** The interface shall hide suggested replies after a game ending.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.7</summary>

![FR-09.7 test evidence](evidence/screenshots/FRs/FR09.7.png)

[Open image directly](evidence/screenshots/FRs/FR09.7.png)

</details>

---

#### FR-09.8 - Should

**Requirement:** When meaningful ending progression becomes possible, the interface should show contextual mission guidance.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.8</summary>

![FR-09.8 test evidence](evidence/screenshots/FRs/FR09.8.png)

[Open image directly](evidence/screenshots/FRs/FR09.8.png)

</details>

---

#### FR-09.9 - Must

**Requirement:** Suggestions shall not override backend rules for collecting clues, suspicion or unlocking endings.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-09.9</summary>

![FR-09.9 test evidence](evidence/screenshots/FRs/FR09.9.png)

[Open image directly](evidence/screenshots/FRs/FR09.9.png)

</details>

---

### FR-10 - Session management and API behaviour

#### FR-10.1 - Must

**Requirement:** Starting a mission shall create a unique server-issued session identifier.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Check both generated session IDs are nonblank, rather than relying only on the comparison result.

<details>
<summary>View screenshot - FR-10.1</summary>

![FR-10.1 test evidence](evidence/screenshots/FRs/FR10.1.png)

[Open image directly](evidence/screenshots/FRs/FR10.1.png)

</details>

---

#### FR-10.2 - Must

**Requirement:** The server shall retain authoritative trust, suspicion, clue and scene state rather than trusting values supplied by the browser.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-10.2</summary>

![FR-10.2 test evidence](evidence/screenshots/FRs/FR10.2.png)

[Open image directly](evidence/screenshots/FRs/FR10.2.png)

</details>

---

#### FR-10.3 - Must

**Requirement:** The chat API shall require a valid session identifier for each submitted turn.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-10.3</summary>

![FR-10.3 test evidence](evidence/screenshots/FRs/FR10.3.png)

[Open image directly](evidence/screenshots/FRs/FR10.3.png)

</details>

---

#### FR-10.4 - Must

**Requirement:** The API shall reject unknown or expired sessions with an informative error and without processing dialogue.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-10.4</summary>

![FR-10.4 test evidence](evidence/screenshots/FRs/FR10.4.png)

[Open image directly](evidence/screenshots/FRs/FR10.4.png)

</details>

---

#### FR-10.5 - Must

**Requirement:** Restarting shall create fresh story state and replace the previous session when supplied.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-10.5</summary>

![FR-10.5 test evidence](evidence/screenshots/FRs/FR10.5.png)

[Open image directly](evidence/screenshots/FRs/FR10.5.png)

</details>

---

#### FR-10.6 - Should

**Requirement:** The server should expire inactive sessions after the configured idle period.  
**Tester:** Jack  
**Recorded result:** Automated test passed

**Note:** Automated session-expiry test passed in the 144-test Node suite (user-supplied output).

<details>
<summary>View screenshot - FR-10.6</summary>

![FR-10.6 test evidence](evidence/screenshots/FRs/FR10.6.png)

[Open image directly](evidence/screenshots/FRs/FR10.6.png)

</details>

---

#### FR-10.7 - Should

**Requirement:** The server should enforce a bound on stored active sessions.  
**Tester:** Jack  
**Recorded result:** Automated test passed

**Note:** Automated 500-session capacity test passed in the 144-test Node suite (user-supplied output).

<details>
<summary>View screenshot - FR-10.7</summary>

![FR-10.7 test evidence](evidence/screenshots/FRs/FR10.7.png)

[Open image directly](evidence/screenshots/FRs/FR10.7.png)

</details>

---

#### FR-10.8 - Must

**Requirement:** The chat API shall return display messages, public gameplay state and story status; ending details shall be included when appropriate.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** A screenshot of start/normal chat state alone does not establish that ending details are returned; verify an ending response too.

<details>
<summary>View screenshot - FR-10.8</summary>

![FR-10.8 test evidence](evidence/screenshots/FRs/FR10.8.png)

[Open image directly](evidence/screenshots/FRs/FR10.8.png)

</details>

---

#### FR-10.9 - Should

**Requirement:** The backend shall expose an HTTP health-check endpoint.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-10.9</summary>

![FR-10.9 test evidence](evidence/screenshots/FRs/FR10.9.png)

[Open image directly](evidence/screenshots/FRs/FR10.9.png)

</details>

---

### FR-11 - Ending rules and player recovery

#### FR-11.1 - Must

**Requirement:** Submitting the report shall succeed only after the player has obtained at least two distinct intelligence discoveries.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.1</summary>

![FR-11.1 test evidence](evidence/screenshots/FRs/FR11.1.png)

[Open image directly](evidence/screenshots/FRs/FR11.1.png)

</details>

---

#### FR-11.2 - Must

**Requirement:** Rejecting the mission shall succeed only with at least one discovery and a trust value meeting the authored threshold.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.2</summary>

![FR-11.2 test evidence](evidence/screenshots/FRs/FR11.2.png)

[Open image directly](evidence/screenshots/FRs/FR11.2.png)

</details>

---

#### FR-11.3 - Must

**Requirement:** Revealing the undercover identity or reaching the authored suspicion limit shall produce the captured ending.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.3</summary>

![FR-11.3 test evidence](evidence/screenshots/FRs/FR11.3.png)

[Open image directly](evidence/screenshots/FRs/FR11.3.png)

</details>

---

#### FR-11.4 - Must

**Requirement:** If an ending is unavailable, the game shall explain what further progress is needed rather than silently ending or falsely succeeding.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.4</summary>

![FR-11.4 test evidence](evidence/screenshots/FRs/FR11.4.png)

[Open image directly](evidence/screenshots/FRs/FR11.4.png)

</details>

---

#### FR-11.5 - Must

**Requirement:** At the mission decision, players shall be able to return to the historical conversation for more information.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.5</summary>

![FR-11.5 test evidence](evidence/screenshots/FRs/FR11.5.png)

[Open image directly](evidence/screenshots/FRs/FR11.5.png)

</details>

---

#### FR-11.6 - Must

**Requirement:** After an ending, the interface shall prevent additional chat submissions until the player restarts.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-11.6</summary>

![FR-11.6 test evidence](evidence/screenshots/FRs/FR11.6.png)

[Open image directly](evidence/screenshots/FRs/FR11.6.png)

</details>

---

### FR-12 - Historical content metadata

#### FR-12.1 - Should

**Requirement:** The backend shall distinguish historically sourced dialogue and fictional narration using structured message metadata.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - FR-12.1</summary>

![FR-12.1 test evidence](evidence/screenshots/FRs/FR12.1.png)

[Open image directly](evidence/screenshots/FRs/FR12.1.png)

</details>

---

#### FR-12.2 - Should

**Requirement:** Where historical dialogue has identifiable sources, the backend should preserve their source identifiers in the displayed message data.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Current screenshot displays public gameplay state but no sourceIds. Replace or supplement with a historical /api/chat message containing sourceIds.

<details>
<summary>View screenshot - FR-12.2</summary>

![FR-12.2 test evidence](evidence/screenshots/FRs/FR12.2.png)

[Open image directly](evidence/screenshots/FRs/FR12.2.png)

</details>

---

## Non-functional requirements

### NFR-01 - Performance

#### NFR-01.1 - Must

**Requirement:** The system shall return a chatbot response within 1 second for at least 95% of valid requests during local testing.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-01.1</summary>

![NFR-01.1 test evidence](evidence/screenshots/NFRs/NFR01.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR01.1.png)

</details>

---

#### NFR-01.2 - Should

**Requirement:** The frontend should become interactive within 3 seconds of initial page load under normal local testing conditions.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Image shows DOMContentLoaded and load-event timing only; these are proxies, not direct proof that controls were interactive within 3 seconds.

<details>
<summary>View screenshot - NFR-01.2</summary>

![NFR-01.2 test evidence](evidence/screenshots/NFRs/NFR01.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR01.2.png)

</details>

---

### NFR-02 - Usability and responsive layout

#### NFR-02.1 - Must

**Requirement:** At least 80% of participants in a usability test with a minimum of five users shall successfully submit a question and restart the conversation without assistance.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Image shows five participants succeeding in a results table. Retain the genuine participant observations/notes as supporting records.

<details>
<summary>View screenshot - NFR-02.1</summary>

![NFR-02.1 test evidence](evidence/screenshots/NFRs/NFR02.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR02.1.png)

</details>

---

#### NFR-02.2 - Must

**Requirement:** The conversation interface shall remain usable without horizontal scrolling at viewport widths of 375px and 1280px.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-02.2</summary>

![NFR-02.2 test evidence](evidence/screenshots/NFRs/NFR02.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR02.2.png)

</details>

---

### NFR-03 - Accessibility

#### NFR-03.1 - Must

**Requirement:** All essential chatbot controls shall be operable using keyboard-only navigation.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-03.1</summary>

![NFR-03.1 test evidence](evidence/screenshots/NFRs/NFR03.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR03.1.png)

</details>

---

#### NFR-03.2 - Must

**Requirement:** Text and interactive interface elements shall meet the applicable WCAG 2.2 AA colour contrast requirements.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Ensure actual measured contrast ratios are recorded for all applicable text and essential non-text controls.

<details>
<summary>View screenshot - NFR-03.2</summary>

![NFR-03.2 test evidence](evidence/screenshots/NFRs/NFR03.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR03.2.png)

</details>

---

#### NFR-03.3 - Must

**Requirement:** All interactive controls shall display a visible keyboard focus indicator.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-03.3</summary>

![NFR-03.3 test evidence](evidence/screenshots/NFRs/NFR03.3.png)

[Open image directly](evidence/screenshots/NFRs/NFR03.3.png)

</details>

---

### NFR-04 - Security

#### NFR-04.1 - Must

**Requirement:** The application shall not expose private API keys or other secrets in frontend source code or committed configuration files.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-04.1</summary>

![NFR-04.1 test evidence](evidence/screenshots/NFRs/NFR04.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR04.1.png)

</details>

---

#### NFR-04.2 - Must

**Requirement:** User-submitted text shall be rendered as text rather than executable HTML or JavaScript.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-04.2</summary>

![NFR-04.2 test evidence](evidence/screenshots/NFRs/NFR04.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR04.2.png)

</details>

---

### NFR-05 - Robustness

#### NFR-05.1 - Must

**Requirement:** The backend shall remain operational after processing malformed or unsupported conversation requests.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-05.1</summary>

![NFR-05.1 test evidence](evidence/screenshots/NFRs/NFR05.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR05.1.png)

</details>

---

### NFR-06 - Maintainability and static checks

#### NFR-06.1 - Must

**Requirement:** The project shall separate frontend components, backend routes, conversation-processing logic and structured dialogue data into distinct modules.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-06.1</summary>

![NFR-06.1 test evidence](evidence/screenshots/NFRs/NFR06.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR06.1.png)

</details>

---

#### NFR-06.2 - Must

**Requirement:** The project shall pass its configured ESLint checks without errors before final submission.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-06.2</summary>

![NFR-06.2 test evidence](evidence/screenshots/NFRs/NFR06.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR06.2.png)

</details>

---

### NFR-07 - Historical accuracy and editorial review

#### NFR-07.1 - Must

**Requirement:** All factual historical claims included in the chatbot’s dialogue shall be supported by at least one identifiable historical source.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Source identifiers or code checks do not replace an audit that each factual claim is supported by an identifiable source.

<details>
<summary>View screenshot - NFR-07.1</summary>

![NFR-07.1 test evidence](evidence/screenshots/NFRs/NFR07.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR07.1.png)

</details>

---

#### NFR-07.2 - Must

**Requirement:** All historical dialogue content shall be reviewed by at least one team member other than its original author before final submission.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Reviewer table shows “Pass” but the Historical Accuracy Checked? column says “Check” for some historical rows. Confirm the reviewer checked them before final sign-off.

<details>
<summary>View screenshot - NFR-07.2</summary>

![NFR-07.2 test evidence](evidence/screenshots/NFRs/NFR07.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR07.2.png)

</details>

---

### NFR-08 - Robustness, trust boundaries and session safeguards

#### NFR-08.1 - Must

**Requirement:** The Express API shall validate request fields and reject malformed requests without exposing stack traces to the player.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-08.1</summary>

![NFR-08.1 test evidence](evidence/screenshots/NFRs/NFR08.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR08.1.png)

</details>

---

#### NFR-08.2 - Must

**Requirement:** The backend shall keep internal transition flags and rules out of its public gameplay-state object.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-08.2</summary>

![NFR-08.2 test evidence](evidence/screenshots/NFRs/NFR08.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR08.2.png)

</details>

---

#### NFR-08.3 - Must

**Requirement:** An expired or invalid session shall not cause the server to crash or alter another active session.  
**Tester:** Jack  
**Recorded result:** Automated test passed

**Note:** Automated invalid/expired session isolation test passed in the 144-test Node suite (user-supplied output).

<details>
<summary>View screenshot - NFR-08.3</summary>

![NFR-08.3 test evidence](evidence/screenshots/NFRs/NFR08.3.png)

[Open image directly](evidence/screenshots/NFRs/NFR08.3.png)

</details>

---

### NFR-09 - Interface quality and accessibility

#### NFR-09.1 - Must

**Requirement:** Scrollable chat, suggested replies and message input shall remain usable at 375px and 1280px widths, without essential controls being obscured.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Check that the archived evidence covers BOTH 375px and 1280px conditions and does not only show the mobile layout.

<details>
<summary>View screenshot - NFR-09.1</summary>

![NFR-09.1 test evidence](evidence/screenshots/NFRs/NFR09.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR09.1.png)

</details>

---

#### NFR-09.2 - Must

**Requirement:** Suggested-reply controls and restart controls shall be reachable and operable through the keyboard.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-09.2</summary>

![NFR-09.2 test evidence](evidence/screenshots/NFRs/NFR09.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR09.2.png)

</details>

---

#### NFR-09.3 - Should

**Requirement:** The interface should respect the user’s reduced-motion setting for non-essential animations.  
**Tester:** Jack  
**Recorded result:** Evidence captured - confirm outcome

<details>
<summary>View screenshot - NFR-09.3</summary>

![NFR-09.3 test evidence](evidence/screenshots/NFRs/NFR09.3.png)

[Open image directly](evidence/screenshots/NFRs/NFR09.3.png)

</details>

---

### NFR-10 - Testing, reproducibility and delivery quality

#### NFR-10.1 - Must

**Requirement:** The automated test suite shall check the three ending paths, invalid API input and representative dialogue transitions.  
**Tester:** Jack  
**Recorded result:** Automated test passed

**Note:** Complete backend suite: 144 passed, 0 failed; names cover endings, invalid input and scene transitions.

<details>
<summary>View screenshot - NFR-10.1</summary>

![NFR-10.1 test evidence](evidence/screenshots/NFRs/NFR10.1.png)

[Open image directly](evidence/screenshots/NFRs/NFR10.1.png)

</details>

---

#### NFR-10.2 - Should

**Requirement:** The automated test suite should verify that every authored suggested response is valid for its active dialogue context.  
**Tester:** Jack  
**Recorded result:** Automated test passed

**Note:** “every suggested message triggers a valid node transition” passed in the 144-test suite.

<details>
<summary>View screenshot - NFR-10.2</summary>

![NFR-10.2 test evidence](evidence/screenshots/NFRs/NFR10.2.png)

[Open image directly](evidence/screenshots/NFRs/NFR10.2.png)

</details>

---

#### NFR-10.3 - Must

**Requirement:** A clean checkout shall provide documented commands for installing, starting and testing both client and server independently.  
**Tester:** Jack  
**Recorded result:** Review screenshot / coverage

**Note:** Screenshot shows Vite running in a development environment, not a complete clean-checkout install/start/test walkthrough.

<details>
<summary>View screenshot - NFR-10.3</summary>

![NFR-10.3 test evidence](evidence/screenshots/NFRs/NFR10.3.png)

[Open image directly](evidence/screenshots/NFRs/NFR10.3.png)

</details>

---

#### NFR-10.4 - Must

**Requirement:** The final source ZIP shall contain the frontend and backend source and package manifests but exclude node_modules and transient build artifacts.  
**Tester:** Jack  
**Recorded result:** Evidence not supplied

**Note:** No screenshot supplied. Verify and document that final submission ZIP excludes node_modules, dist and transient files.

*No screenshot provided. Should add a reproducibility or code-review record where appropriate.*

---

#### NFR-10.5 - Should

**Requirement:** Significant functions, components and modules should have accurate JSDoc-style documentation explaining their purpose and parameters.  
**Tester:** Jack  
**Recorded result:** Evidence not supplied

**Note:** No screenshot supplied. Audit JSDoc comments on significant exported functions and components.

*No screenshot provided. Should add a reproducibility or code-review record where appropriate.*

---

#### NFR-10.6 - Should

**Requirement:** The submitted source should exclude unused imports, obsolete components and temporary scratch files.  
**Tester:** Jack  
**Recorded result:** Evidence not supplied

**Note:** No screenshot supplied. Run lint and review the final source tree for unused imports, obsolete files and scratch files.

*No screenshot provided. Should add a reproducibility or code-review record where appropriate.*