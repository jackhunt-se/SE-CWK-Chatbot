# Operation Red Shadow - Requirements Specification

**Project:** *Operation Red Shadow: Conversations with Che*  
**Coursework:** Software Engineering, 2026–27  
**Document type:** Full product requirements specification (maintained in GitHub)  
**Revision:** 13 December 2026 - post-implementation audit draft

## Context of use

- **Users:** Students, history enthusiasts and people interested in narrative-driven experiences; no prior knowledge of Che Guevara or the Cuban Revolution is required.
- **Tasks:** Play a fictional undercover intelligence operative, converse with Che, explore history, gather mission information, maintain cover and decide how to respond to competing loyalties.
- **Environment:** Desktop and mobile web browsers, primarily text input with supporting progress indicators and contextual feedback.
- **Constraints:** React frontend, Express backend, JavaScript or TypeScript and team-developed structured dialogue/application logic rather than an LLM supplying core responses.
- **Success criteria:** Players understand the mission, can make meaningful conversational choices, reach coherent endings, distinguish historical facts from invented narrative, and use the interface accessibly at supported viewport sizes.

## Requirements development and refinement

The initial requirements were identified by interpreting the coursework brief, defining the audience and context of use, and designing a structured conversation with consequential choices. The team organised them into functional requirements, measurable quality targets and non-negotiable technology constraints. Priorities were assigned using **Must / Should / Could**. During iterative playtesting, short yes/no replies, alternative questions and the discoverability of ending commands exposed usability gaps. Contextual suggested replies, visible mission guidance and dynamic character feedback were subsequently recorded as changes to scope rather than presented as original requirements.

**Review principle:** A requirement should describe an observable behaviour or testable quality, not just a line of code. Features not implemented or not proven by evidence should be recorded as **partially met, not met, deferred or unverified**, never silently marked complete.

## Requirements management

- **Must:** Essential coursework constraint or core user/system behaviour.
- **Should:** Desirable quality or feature, with a reason for possible deferral.
- **Could:** Optional enhancement if time permits.
- **Verification:** Proposed evidence-gathering method; record actual result and supporting file/commit separately in [`requirements-evidence-checklist.md`](requirements-evidence-checklist.md).
- **Scope discipline:** Requirements added after implementation are marked separately to show the evolution of scope.

---


## Functional requirements - original specification

### FR-01 - User messaging and display

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-01.1** | The system shall display a text input field for users to enter messages. | Must | Enables users to communicate with the chatbot. | UI test of sending, receiving and displaying messages. |
| **FR-01.2** | The system shall allow users to submit a message using the Enter key. | Must | Provides a quick and convenient way to submit messages. | UI test of sending, receiving and displaying messages. |
| **FR-01.3** | The system shall provide a Send button for submitting messages. | Must | Provides a clear method of submitting messages. | UI test of sending, receiving and displaying messages. |
| **FR-01.4** | The system shall display submitted user messages in the conversation area. | Must | Allows users to see and confirm their submitted messages. | UI test of sending, receiving and displaying messages. |
| **FR-01.5** | The system shall display chatbot responses in the conversation area. | Must | Allows users to read the chatbot’s responses. | UI test of sending, receiving and displaying messages. |
| **FR-01.6** | The system shall display conversation messages in chronological order. | Must | Ensures users can follow the conversation in the correct sequence. | UI test of sending, receiving and displaying messages. |
| **FR-01.7** | The system should clear the text input field after successful message submission. | Should | Makes entering subsequent messages easier. | UI test of sending, receiving and displaying messages. |

### FR-02 - Input validation and loading feedback

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-02.1** | The system shall reject messages containing only whitespace characters. | Must | Prevents invalid messages containing only whitespace. | Input boundary/negative tests plus UI loading check. |
| **FR-02.2** | The system shall normalise letter casing before performing intent recognition. | Must | Ensures intent recognition works regardless of capitalisation. | Input boundary/negative tests plus UI loading check. |
| **FR-02.3** | The system shall remove leading and trailing whitespace before processing submitted text. | Must | Improves input consistency and intent recognition reliability. | Input boundary/negative tests plus UI loading check. |
| **FR-02.4** | The system shall reject submitted messages exceeding 500 characters. | Must | Prevents excessively long inputs and limits unnecessary processing. | Input boundary/negative tests plus UI loading check. |
| **FR-02.5** | The backend shall reject message requests containing a non-string message value. | Must | Prevents invalid data types from disrupting backend processing. | Input boundary/negative tests plus UI loading check. |
| **FR-02.6** | The interface should display a visible processing indicator while awaiting a backend response. | Should | Provides feedback that the system is processing a message. | Input boundary/negative tests plus UI loading check. |

### FR-03 - Intent recognition and fallback

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-03.1** | The system shall identify supported conversational intents from submitted text using predefined matching rules. | Must | Enables the chatbot to interpret user questions without generative AI. | Interpreter unit tests with matched, ambiguous and unknown phrases. |
| **FR-03.2** | The system shall recognise multiple predefined phrasings associated with the same intent. | Must | Allows users to express the same question in different ways. | Interpreter unit tests with matched, ambiguous and unknown phrases. |
| **FR-03.3** | The system shall retrieve the dialogue response associated with a recognised intent. | Must | Ensures recognised questions receive their intended responses. | Interpreter unit tests with matched, ambiguous and unknown phrases. |
| **FR-03.4** | The system shall return a fallback response when no supported intent is recognised. | Must | Provides useful feedback when a question cannot be understood. | Interpreter unit tests with matched, ambiguous and unknown phrases. |
| **FR-03.5** | The system should request clarification when multiple supported intents cannot be distinguished. | Should | Reduces incorrect responses when user intentions are ambiguous. | Interpreter unit tests with matched, ambiguous and unknown phrases. |
| **FR-03.6** | The system could recognise a predefined set of common greetings. | Could | Supports natural conversation openings and improves user engagement. | Interpreter unit tests with matched, ambiguous and unknown phrases. |

### FR-04 - Conversational context

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-04.1** | The system shall maintain the current conversation topic during an active session. | Must | Enables the chatbot to maintain context throughout a conversation. | Story integration tests for scene/topic switching and follow-ups. |
| **FR-04.2** | The system shall update the current topic when a recognised question introduces a different supported topic. | Must | Allows conversations to transition between historical topics. | Story integration tests for scene/topic switching and follow-ups. |
| **FR-04.3** | The system shall select a context-specific response for predefined follow-up intents based on the current conversation topic. | Must | Enables relevant responses to follow-up questions based on context. | Story integration tests for scene/topic switching and follow-ups. |
| **FR-04.4** | The system shall preserve previously displayed messages when a conversation topic changes. | Must | Maintains conversation continuity when users change topics. | Story integration tests for scene/topic switching and follow-ups. |
| **FR-04.5** | The system should track which supported historical topics have been discussed during the current session. | Should | Supports tracking conversational progress and previously explored topics. | Story integration tests for scene/topic switching and follow-ups. |
| **FR-04.6** | The system could select alternative predefined responses when a user repeats a previously recognised intent. | Could | Reduces repetitive responses and improves conversational variety. | Story integration tests for scene/topic switching and follow-ups. |

### FR-05 - Historical content and sources

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-05.1** | The system shall provide predefined dialogue covering Che Guevara’s early life. | Must | Provides historical context about Che Guevara’s upbringing and early experiences. | Content review, citation/source audit and browser debrief check. |
| **FR-05.2** | The system shall provide predefined dialogue covering Che Guevara’s participation in the Cuban Revolution. | Must | Covers a significant period of Che Guevara’s historical involvement. | Content review, citation/source audit and browser debrief check. |
| **FR-05.3** | The system shall provide predefined dialogue covering Che Guevara’s political beliefs. | Must | Helps users understand the political ideas influencing his actions. | Content review, citation/source audit and browser debrief check. |
| **FR-05.4** | The system shall provide predefined dialogue covering significant controversies surrounding Che Guevara’s actions and legacy. | Must | Encourages a balanced understanding of his controversial historical legacy. | Content review, citation/source audit and browser debrief check. |
| **FR-05.5** | The system shall display a notice identifying the chatbot’s dialogue as a historical reconstruction. | Must | Distinguishes a simulated dialogue from authentic historical statements. | Content review, citation/source audit and browser debrief check. |
| **FR-05.6** | The system should provide users with access to historical sources supporting its dialogue content. | Should | Allows users to verify information and explore historical sources. | Content review, citation/source audit and browser debrief check. |

### FR-06 - Conversation lifecycle and recovery

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-06.1** | The system shall display an introductory chatbot message when a new conversation starts. | Must | Introduces users to the chatbot and establishes the conversation. | Restart, API error and failed-request recovery tests. |
| **FR-06.2** | The system shall provide a function for restarting the conversation. | Must | Allows users to begin a new conversation when desired. | Restart, API error and failed-request recovery tests. |
| **FR-06.3** | The system shall clear the displayed conversation history when the user restarts the conversation. | Must | Ensures previous messages do not remain visible after restarting. | Restart, API error and failed-request recovery tests. |
| **FR-06.4** | The system shall reset the current conversational context and gameplay state (suspicion, trust, collected intelligence) when the user restarts the conversation. | Must | Prevents previous conversational context from influencing new sessions. | Restart, API error and failed-request recovery tests. |
| **FR-06.5** | The system shall display an error message when a backend request fails. | Must | Informs users when technical problems prevent successful communication. | Restart, API error and failed-request recovery tests. |
| **FR-06.6** | The system should prevent duplicate submissions while awaiting a response to the current request. | Should | Prevents repeated requests and duplicate messages during processing. | Restart, API error and failed-request recovery tests. |
| **FR-06.7** | The system could preserve the conversation history after a browser refresh. | Could | Allows users to continue conversations after refreshing the browser. | Restart, API error and failed-request recovery tests. |
| **FR-06.8** | The system should allow users to submit a new message after a failed backend request without refreshing the page. | Should | Supports recovery from temporary errors. | Restart, API error and failed-request recovery tests. |

### FR-07 - Narrative gameplay

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-07.1** | The system shall display a mission briefing before the conversational experience begins. | Must | Establishes the player’s role and objective. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.2** | The system shall maintain the player's current narrative stage during an active session. | Must | Enables progression through the story. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.3** | The system shall maintain a suspicion value for the current session. | Must | Tracks the risk of exposure. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.4** | The system shall update suspicion when a predefined suspicious interaction is recognised. | Must | Makes player actions affect the mission. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.5** | The system shall record intelligence objectives completed by the player. | Must | Tracks progress towards mission completion. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.6** | The system shall maintain a trust value during the current session. | Must | Supports relationship-dependent dialogue. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.7** | The system shall select predefined dialogue according to the current narrative state. | Must | Enables context-sensitive interaction. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.8** | The system shall determine the player's ending from predefined narrative conditions. | Must | Provides meaningful consequences. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.9** | The system shall display an ending corresponding to the player's final narrative state. | Must | Provides a conclusion to the experience. | Three ending playthroughs, branching regression tests and debrief check. |
| **FR-07.10** | The system shall provide a historical debrief following the ending. | Must | Distinguishes historical facts from fictional events. | Three ending playthroughs, branching regression tests and debrief check. |


## Functional requirements - post-implementation additions

These describe features added or made more explicit during development. The team should check each against the latest source, confirm its priority and link the relevant evidence before treating it as fulfilled.

### FR-08 - Visual feedback and conversation usability

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-08.1** | The interface shall visually distinguish player, Che and narrator messages. | Must | Makes different narrative voices recognisable. | Browser playthrough; inspect message classes. |
| **FR-08.2** | The conversation history shall scroll without moving the message input off-screen at supported desktop viewport sizes. | Must | Maintains access to essential controls in long conversations. | Send 15+ turns at 1280px; verify independently scrolling history. |
| **FR-08.3** | The interface shall show a Che portrait with a text description of the current demeanour. | Should | Helps players understand the character’s reaction. | Trigger each mood and inspect portrait and mood label. |
| **FR-08.4** | The portrait shall update to the appropriate one of five authored expressions as server-reported trust, suspicion and ending values change. | Should | Links illustrated feedback to gameplay consequences. | Trigger neutral, receptive, guarded, stern and exposed states. |
| **FR-08.5** | The interface shall display progress towards two intelligence discoveries using a visible count or icons. | Should | Shows progress towards mission completion. | Collect zero, one and two distinct clues. |
| **FR-08.6** | The interface should briefly notify the player when trust, suspicion or intelligence increases. | Should | Explains the immediate consequences of a conversation choice. | Trigger and observe each feedback type. |
| **FR-08.7** | The interface shall display an ending title, summary and a Play Again control when the story concludes. | Must | Provides closure and a clear restart path. | Reach all three endings and restart each. |

### FR-09 - Contextual suggested replies and mission guidance

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-09.1** | The server shall return authored suggestions appropriate to the current scene and dialogue node. | Must | Makes supported interactions discoverable without guessing commands. | Run suggestion-service tests for every configured scene/node. |
| **FR-09.2** | Each suggested reply shall contain a player-readable label and a message that the conversation engine can process. | Must | Prevents misleading or dead-end suggestions. | Validate catalogue structure and each proposed message against its node. |
| **FR-09.3** | Selecting a suggested reply shall populate the existing input without sending it automatically. | Must | Preserves player control and opportunity to edit text. | Click suggestion and verify no request until Send/Enter. |
| **FR-09.4** | The player shall remain able to enter a free-text message instead of selecting a suggestion. | Must | Preserves the required conversational experience. | Submit custom supported text while suggestions are visible. |
| **FR-09.5** | The player should be able to expand and collapse suggested replies. | Should | Allows users to manage occupied screen space. | Keyboard and pointer toggle; verify state. |
| **FR-09.6** | Suggested replies shall update after successful conversation turns and mission restarts. | Must | Keeps guidance relevant to changing context. | Change scenes and restart; inspect suggestions. |
| **FR-09.7** | The interface shall hide suggested replies after a game ending. | Must | Prevents implying that play can continue after a conclusion. | Reach all endings and check suggestion display. |
| **FR-09.8** | When meaningful ending progression becomes possible, the interface should show contextual mission guidance. | Should | Helps players discover how to finish the game. | Collect sufficient clues/trust and inspect hints. |
| **FR-09.9** | Suggestions shall not override backend rules for collecting clues, suspicion or unlocking endings. | Must | Maintains consistency and integrity of gameplay. | Try blocked ending routes via suggestions and free text. |

### FR-10 - Session management and API behaviour

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-10.1** | Starting a mission shall create a unique server-issued session identifier. | Must | Separates independent playthroughs. | Start multiple sessions; verify distinct identifiers. |
| **FR-10.2** | The server shall retain authoritative trust, suspicion, clue and scene state rather than trusting values supplied by the browser. | Must | Prevents manipulation of gameplay conditions from the client. | Attempt an API request with fabricated client-side state. |
| **FR-10.3** | The chat API shall require a valid session identifier for each submitted turn. | Must | Prevents accidental use of an unknown session. | Send missing, blank and invalid IDs; inspect HTTP responses. |
| **FR-10.4** | The API shall reject unknown or expired sessions with an informative error and without processing dialogue. | Must | Supports safe failure and user recovery. | API tests for unknown and expired session IDs. |
| **FR-10.5** | Restarting shall create fresh story state and replace the previous session when supplied. | Must | Prevents earlier choices affecting a new attempt. | Restart after obtaining clues; verify zeroed state and fresh ID. |
| **FR-10.6** | The server should expire inactive sessions after the configured idle period. | Should | Controls resources used by abandoned sessions. | Session-store test using controlled time. |
| **FR-10.7** | The server should enforce a bound on stored active sessions. | Should | Reduces unbounded memory consumption. | Session-store test at the configured capacity. |
| **FR-10.8** | The chat API shall return display messages, public gameplay state and story status; ending details shall be included when appropriate. | Must | Supplies the frontend with the information needed to render the experience. | API response-schema assertions on start, turn and end. |
| **FR-10.9** | The backend shall expose an HTTP health-check endpoint. | Should | Makes local setup and troubleshooting easier. | GET /api/health; expect a successful response. |

### FR-11 - Ending rules and player recovery

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-11.1** | Submitting the report shall succeed only after the player has obtained at least two distinct intelligence discoveries. | Must | Makes mission completion depend on exploration. | Attempt with 0, 1 and 2 distinct clues. |
| **FR-11.2** | Rejecting the mission shall succeed only with at least one discovery and a trust value meeting the authored threshold. | Must | Makes the change-of-heart ending depend on narrative progress. | Attempt refusal below and above both thresholds. |
| **FR-11.3** | Revealing the undercover identity or reaching the authored suspicion limit shall produce the captured ending. | Must | Gives risky interactions meaningful consequences. | Test admission and repeated suspicion paths. |
| **FR-11.4** | If an ending is unavailable, the game shall explain what further progress is needed rather than silently ending or falsely succeeding. | Must | Keeps ending prerequisites understandable. | Attempt blocked report and blocked refusal. |
| **FR-11.5** | At the mission decision, players shall be able to return to the historical conversation for more information. | Must | Prevents premature dead ends. | Navigate decision → history → decision. |
| **FR-11.6** | After an ending, the interface shall prevent additional chat submissions until the player restarts. | Must | Keeps completed-story state consistent. | Check disabled/hidden input and server ending behaviour. |

### FR-12 - Historical content metadata

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **FR-12.1** | The backend shall distinguish historically sourced dialogue and fictional narration using structured message metadata. | Should | Supports clear separation of educational content from invented story events. | Inspect API message types across scenes and endings. |
| **FR-12.2** | Where historical dialogue has identifiable sources, the backend should preserve their source identifiers in the displayed message data. | Should | Supports future source verification and editorial audit. | Inspect scene data and API sourceIds. |


## Non-functional requirements - original specification

### NFR-01 - Performance

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-01.1** | The system shall return a chatbot response within 1 second for at least 95% of valid requests during local testing. | Must | Ensures users receive timely conversational feedback. | Record local response/load timings under specified conditions. |
| **NFR-01.2** | The frontend should become interactive within 3 seconds of initial page load under normal local testing conditions. | Should | Minimises delays before users can begin interacting. | Record local response/load timings under specified conditions. |

### NFR-02 - Usability and responsive layout

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-02.1** | At least 80% of participants in a usability test with a minimum of five users shall successfully submit a question and restart the conversation without assistance. | Must | Measures whether essential interactions are understandable. | Five-user usability protocol; browser screenshots at both widths. |
| **NFR-02.2** | The conversation interface shall remain usable without horizontal scrolling at viewport widths of 375px and 1280px. | Must | Ensures usability on mobile and desktop screen sizes. | Five-user usability protocol; browser screenshots at both widths. |

### NFR-03 - Accessibility

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-03.1** | All essential chatbot controls shall be operable using keyboard-only navigation. | Must | Supports users who cannot operate a mouse. | Keyboard-only walkthrough; WCAG 2.2 AA colour contrast measurements. |
| **NFR-03.2** | Text and interactive interface elements shall meet the applicable WCAG 2.2 AA colour contrast requirements. | Must | Improves readability for users with visual impairments. | Keyboard-only walkthrough; WCAG 2.2 AA colour contrast measurements. |
| **NFR-03.3** | All interactive controls shall display a visible keyboard focus indicator. | Must | Helps keyboard users identify their current position. | Keyboard-only walkthrough; WCAG 2.2 AA colour contrast measurements. |

### NFR-04 - Security

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-04.1** | The application shall not expose private API keys or other secrets in frontend source code or committed configuration files. | Must | Prevents accidental disclosure of sensitive configuration information. | Repository secret scan; render injected HTML input safely as text. |
| **NFR-04.2** | User-submitted text shall be rendered as text rather than executable HTML or JavaScript. | Must | Reduces the risk of script injection through chatbot messages. | Repository secret scan; render injected HTML input safely as text. |

### NFR-05 - Robustness

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-05.1** | The backend shall remain operational after processing malformed or unsupported conversation requests. | Must | Prevents individual invalid requests from crashing the chatbot. | Direct API malformed-request test and process health check. |

### NFR-06 - Maintainability and static checks

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-06.1** | The project shall separate frontend components, backend routes, conversation-processing logic and structured dialogue data into distinct modules. | Must | Makes the system easier to understand, modify and maintain. | Static code review; run lint/build/test commands. |
| **NFR-06.2** | The project shall pass its configured ESLint checks without errors before final submission. | Must | Encourages consistent coding practices and identifies common programming mistakes. | Static code review; run lint/build/test commands. |

### NFR-07 - Historical accuracy and editorial review

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-07.1** | All factual historical claims included in the chatbot’s dialogue shall be supported by at least one identifiable historical source. | Must | Promotes historical accuracy and supports the credibility of the educational experience. | Source registry check and documented independent teammate review. |
| **NFR-07.2** | All historical dialogue content shall be reviewed by at least one team member other than its original author before final submission. | Must | Reduces the risk of factual inaccuracies and unbalanced historical interpretations. | Source registry check and documented independent teammate review. |


## Non-functional requirements - post-implementation additions

### NFR-08 - Robustness, trust boundaries and session safeguards

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-08.1** | The Express API shall validate request fields and reject malformed requests without exposing stack traces to the player. | Must | Protects the server boundary and gives predictable error responses. | Send missing/wrong-type/overlength values directly to the API. |
| **NFR-08.2** | The backend shall keep internal transition flags and rules out of its public gameplay-state object. | Must | Prevents the client from relying on internal story implementation details. | Inspect API response shape. |
| **NFR-08.3** | An expired or invalid session shall not cause the server to crash or alter another active session. | Must | Isolates failures between concurrent players. | Run concurrent sessions and invalid-ID cases. |

### NFR-09 - Interface quality and accessibility

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-09.1** | Scrollable chat, suggested replies and message input shall remain usable at 375px and 1280px widths, without essential controls being obscured. | Must | Covers added controls under the original viewport requirement. | Viewport screenshots at 375px and 1280px; test long messages. |
| **NFR-09.2** | Suggested-reply controls and restart controls shall be reachable and operable through the keyboard. | Must | Extends the original keyboard-access requirement to new features. | Tab, Enter and Space interaction audit. |
| **NFR-09.3** | The interface should respect the user’s reduced-motion setting for non-essential animations. | Should | Reduces motion-related discomfort. | Emulate prefers-reduced-motion and inspect feedback/ending animations. |

### NFR-10 - Testing, reproducibility and delivery quality

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **NFR-10.1** | The automated test suite shall check the three ending paths, invalid API input and representative dialogue transitions. | Must | Shows systematic regression testing of core behaviours. | Run npm test and record test names/results. |
| **NFR-10.2** | The automated test suite should verify that every authored suggested response is valid for its active dialogue context. | Should | Prevents future JSON edits from breaking navigation. | Run suggestionService.test.js and record coverage. |
| **NFR-10.3** | A clean checkout shall provide documented commands for installing, starting and testing both client and server independently. | Must | Allows markers and teammates to reproduce the software. | Test README instructions from a clean copy. |
| **NFR-10.4** | The final source ZIP shall contain the frontend and backend source and package manifests but exclude node_modules and transient build artifacts. | Must | Meets the submission specification while keeping the archive manageable. | Inspect final ZIP file list. |
| **NFR-10.5** | Significant functions, components and modules should have accurate JSDoc-style documentation explaining their purpose and parameters. | Should | Supports code comprehension and provides the level of documentation described in the top rubric band. | Review exported core functions and main components for appropriate JSDoc. |
| **NFR-10.6** | The submitted source should exclude unused imports, obsolete components and temporary scratch files. | Should | Reduces confusion and maintenance overhead. | Run lint and review source tree before packaging. |


## Coursework technology constraints - original specification

| ID | Requirement | Priority | Rationale | Verification |
| --- | --- | --- | --- | --- |
| **CON-01** | The application shall use React for its frontend | Must | Complies with the coursework’s required frontend technology. | Inspect source code, package manifests and feature demonstration. |
| **CON-02** | The application shall use Express for its backend | Must | Complies with the coursework’s required backend technology. | Inspect source code, package manifests and feature demonstration. |
| **CON-03** | The application shall be developed using JavaScript or TypeScript | Must | Restricts implementation to the permitted programming languages. | Inspect source code, package manifests and feature demonstration. |
| **CON-04** | The core conversational experience shall be controlled by structured data and application logic developed by our group. | Must | Ensures compliance with the coursework’s conversation implementation requirements. | Inspect source code, package manifests and feature demonstration. |
| **CON-05** | The application shall not depend on a generative AI model to produce its core conversational responses. | Must | Complies with the restriction on using LLMs for core conversation functionality. | Inspect source code, package manifests and feature demonstration. |

---

## Submission and process obligations (separate from product behaviour)

These requirements are drawn from the coursework brief and marking guidance; they should be checked as **submission evidence** rather than confused with chatbot features.

| ID | Obligation | Evidence to retain |
| --- | --- | --- |
| **SUB-01** | Submit one ZIP containing the complete React and Express source code. | Inspect archive structure: root README, `client/`, `server/`, manifests and required assets; omit `node_modules`. |
| **SUB-02** | Submit a video demonstration in MP4 format lasting **no more than six minutes**. | Final MP4 duration and legible demonstration of core interaction, design and endings. |
| **SUB-03** | Submit one group report PDF in the required template, **at most 12 pages excluding references**, with APA citations. | Final exported PDF, page count and reference audit. |
| **SUB-04** | Each team member submits an individual peer evaluation PDF. | Each person's Brightspace submission confirmation. |
| **SUB-05** | Acknowledge material AI use while ensuring no generative service produces the core conversational responses. | Report AI acknowledgement; code review of dialogue engine and Express integration. |
| **SUB-06** | Show meaningful teamwork and software-engineering process through GitHub history and report evidence. | Named contributions, commits, branch merges, issues, PRs/reviews where used. |
| **SUB-07** | Ensure a marker can reproduce the application locally from the delivered source. | Fresh install/start/test walkthrough and documented configuration. |

## Requirements decisions and known trade-offs

- **Not all natural-language inputs will be recognised.** The conversation is intentionally deterministic; supported intents, fallbacks and contextual suggestions define the supported interaction space.
- **FR-06.7 is a Could**, not a promised feature. In-memory sessions can be lost on server restart and browser refresh may not restore a previous conversation.
- **Historical source accessibility (FR-05.6)** is not automatically satisfied merely because scene messages contain `sourceIds`; check whether a player can actually access source details in the rendered interface.
- **Performance, usability and accessibility targets need measurements.** A successful build and many automated tests do not by themselves prove NFR-01.1, NFR-01.2, NFR-02.1, NFR-03.2 or NFR-07.2.
- **Version history:** Keep original IDs intact; add new IDs for scope changes; explain the rationale and evidence in the report rather than retroactively claiming every requirement was known initially.

## Approval and evidence

**Group review:** Pending  
**Final implementation evidence:** Pending completion of the linked checklist  
**Source of truth:** Coursework brief, group report requirements draft, current codebase and verified test outputs.
