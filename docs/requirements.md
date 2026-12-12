### REQUIREMENTS

## Context of Use

Users: The application is intended for students, history enthusiasts and users interested in narrative-driven experiences. No prior knowledge of Che Guevara or the Cuban Revolution is required.
Tasks: Users assume the role of a fictional undercover intelligence operative. They must communicate with Che Guevara, gather mission information, maintain their cover and respond to situations that challenge their loyalty. Their conversational decisions influence the narrative and its outcome.
Environment: The application is accessed through a web browser on desktop or mobile devices. Users interact primarily through a text-based conversation interface, supported by mission information, progress indicators and contextual feedback.
Constraints: Development must use React and Express, with team-developed conversational logic and structured data rather than an LLM providing the core dialogue. The experience must remain achievable within the project's development timeframe.
Success Criteria: Users should understand their mission, recognise how their conversational actions affect progression and reach a coherent ending. The experience should communicate historically grounded information while distinguishing fictional narrative events from documented history. The interface should remain accessible, responsive and consistent throughout the interaction.

### Functional Requirements

ID
Description
Priority
Rationale
FR-01.1
The system shall display a text input field for users to enter messages.
Must
Enables users to communicate with the chatbot.
FR-01.2
The system shall allow users to submit a message using the Enter key.
Must
Provides a quick and convenient way to submit messages.
FR-01.3
The system shall provide a Send button for submitting messages.
Must
Provides a clear method of submitting messages.
FR-01.4
The system shall display submitted user messages in the conversation area.
Must
Allows users to see and confirm their submitted messages.
FR-01.5
The system shall display chatbot responses in the conversation area.
Must
Allows users to read the chatbot’s responses.
FR-01.6
The system shall display conversation messages in chronological order.
Must
Ensures users can follow the conversation in the correct sequence.
FR-01.7
The system should clear the text input field after successful message submission.
Should
Makes entering subsequent messages easier.
FR-02.1
The system shall reject messages containing only whitespace characters.
Must
Prevents invalid messages containing only whitespace.
FR-02.2
The system shall normalise letter casing before performing intent recognition.
Must
Ensures intent recognition works regardless of capitalisation.
FR-02.3
The system shall remove leading and trailing whitespace before processing submitted text.
Must
Improves input consistency and intent recognition reliability.
FR-02.4
The system shall reject submitted messages exceeding 500 characters.
Must
Prevents excessively long inputs and limits unnecessary processing.
FR-02.5
The backend shall reject message requests containing a non-string message value.
Must
Prevents invalid data types from disrupting backend processing.
FR-02.6
The interface should display a visible processing indicator while awaiting a backend response.
Should
Provides feedback that the system is processing a message.
FR-03.1
The system shall identify supported conversational intents from submitted text using predefined matching rules.
Must
Enables the chatbot to interpret user questions without generative AI.
FR-03.2
The system shall recognise multiple predefined phrasings associated with the same intent.
Must
Allows users to express the same question in different ways.
FR-03.3
The system shall retrieve the dialogue response associated with a recognised intent.
Must
Ensures recognised questions receive their intended responses.
FR-03.4
The system shall return a fallback response when no supported intent is recognised.
Must
Provides useful feedback when a question cannot be understood.
FR-03.5
The system should request clarification when multiple supported intents cannot be distinguished.
Should
Reduces incorrect responses when user intentions are ambiguous.
FR-03.6
The system could recognise a predefined set of common greetings.
Could
Supports natural conversation openings and improves user engagement.
FR-04.1
The system shall maintain the current conversation topic during an active session.
Must
Enables the chatbot to maintain context throughout a conversation.
FR-04.2
The system shall update the current topic when a recognised question introduces a different supported topic.
Must
Allows conversations to transition between historical topics.
FR-04.3
The system shall select a context-specific response for predefined follow-up intents based on the current conversation topic.
Must
Enables relevant responses to follow-up questions based on context.
FR-04.4
The system shall preserve previously displayed messages when a conversation topic changes.
Must
Maintains conversation continuity when users change topics.
FR-04.5
The system should track which supported historical topics have been discussed during the current session.
Should
Supports tracking conversational progress and previously explored topics.
FR-04.6
The system could select alternative predefined responses when a user repeats a previously recognised intent.
Could
Reduces repetitive responses and improves conversational variety.
FR-05.1
The system shall provide predefined dialogue covering Che Guevara’s early life.
Must
Provides historical context about Che Guevara’s upbringing and early experiences.
FR-05.2
The system shall provide predefined dialogue covering Che Guevara’s participation in the Cuban Revolution.
Must
Covers a significant period of Che Guevara’s historical involvement.
FR-05.3
The system shall provide predefined dialogue covering Che Guevara’s political beliefs.
Must
Helps users understand the political ideas influencing his actions.
FR-05.4
The system shall provide predefined dialogue covering significant controversies surrounding Che Guevara’s actions and legacy.
Must
Encourages a balanced understanding of his controversial historical legacy.
FR-05.5
The system shall display a notice identifying the chatbot’s dialogue as a historical reconstruction.
Must
Distinguishes a simulated dialogue from authentic historical statements.
FR-05.6
The system should provide users with access to historical sources supporting its dialogue content.
Should
Allows users to verify information and explore historical sources.
FR-06.1
The system shall display an introductory chatbot message when a new conversation starts.
Must
Introduces users to the chatbot and establishes the conversation.
FR-06.2
The system shall provide a function for restarting the conversation.
Must
Allows users to begin a new conversation when desired.
FR-06.3
The system shall clear the displayed conversation history when the user restarts the conversation.
Must
Ensures previous messages do not remain visible after restarting.
FR-06.4
The system shall reset the current conversational context and gameplay state (suspicion, trust, collected intelligence) when the user restarts the conversation.
Must
Prevents previous conversational context from influencing new sessions.
FR-06.5
The system shall display an error message when a backend request fails.
Must
Informs users when technical problems prevent successful communication.
FR-06.6
The system should prevent duplicate submissions while awaiting a response to the current request.
Should
Prevents repeated requests and duplicate messages during processing.
FR-06.7
The system could preserve the conversation history after a browser refresh.
Could
Allows users to continue conversations after refreshing the browser.
FR-06.8
The system should allow users to submit a new message after a failed backend request without refreshing the page.
Should
Supports recovery from temporary errors.
FR-07.1
The system shall display a mission briefing before the conversational experience begins. 
Must
Establishes the player’s role and objective.
FR-07.2
The system shall maintain the player's current narrative stage during an active session. 
Must
Enables progression through the story. 
FR-07.3
The system shall maintain a suspicion value for the current session. 
Must
Tracks the risk of exposure. 
FR-07.4
The system shall update suspicion when a predefined suspicious interaction is recognised. 
Must
Makes player actions affect the mission. 
FR-07.5
The system shall record intelligence objectives completed by the player. 
Must
Tracks progress towards mission completion. 
FR-07.6
The system shall maintain a trust value during the current session. 
Must
Supports relationship-dependent dialogue. 
FR-07.7
The system shall select predefined dialogue according to the current narrative state. 
Must
Enables context-sensitive interaction. 
FR-07.8
The system shall determine the player's ending from predefined narrative conditions. 
Must
Provides meaningful consequences. 
FR-07.9
The system shall display an ending corresponding to the player's final narrative state. 
Must
Provides a conclusion to the experience. 
FR-07.10
The system shall provide a historical debrief following the ending. 
Must
Distinguishes historical facts from fictional events. 


### Non-Functional Requirements

ID
Description
Priority
Rationale
NFR-01.1
The system shall return a chatbot response within 1 second for at least 95% of valid requests during local testing.
Must
Ensures users receive timely conversational feedback.
NFR-01.2
The frontend should become interactive within 3 seconds of initial page load under normal local testing conditions.
Should
Minimises delays before users can begin interacting.
NFR-02.1
At least 80% of participants in a usability test with a minimum of five users shall successfully submit a question and restart the conversation without assistance.
Must
Measures whether essential interactions are understandable.
NFR-02.2
The conversation interface shall remain usable without horizontal scrolling at viewport widths of 375px and 1280px.
Must
Ensures usability on mobile and desktop screen sizes.
NFR-03.1
All essential chatbot controls shall be operable using keyboard-only navigation.
Must
Supports users who cannot operate a mouse.
NFR-03.2
Text and interactive interface elements shall meet the applicable WCAG 2.2 AA colour contrast requirements.
Must
Improves readability for users with visual impairments.
NFR-03.3
All interactive controls shall display a visible keyboard focus indicator.
Must
Helps keyboard users identify their current position.
NFR-04.1
The application shall not expose private API keys or other secrets in frontend source code or committed configuration files.
Must
Prevents accidental disclosure of sensitive configuration information.
NFR-04.2
User-submitted text shall be rendered as text rather than executable HTML or JavaScript.
Must
Reduces the risk of script injection through chatbot messages.
NFR-05.1
The backend shall remain operational after processing malformed or unsupported conversation requests.
Must
Prevents individual invalid requests from crashing the chatbot.
NFR-06.1
The project shall separate frontend components, backend routes, conversation-processing logic and structured dialogue data into distinct modules.
Must
Makes the system easier to understand, modify and maintain.
NFR-06.2
The project shall pass its configured ESLint checks without errors before final submission.
Must
Encourages consistent coding practices and identifies common programming mistakes.
NFR-07.1
All factual historical claims included in the chatbot’s dialogue shall be supported by at least one identifiable historical source.
Must
Promotes historical accuracy and supports the credibility of the educational experience.
NFR-07.2
All historical dialogue content shall be reviewed by at least one team member other than its original author before final submission.
Must
Reduces the risk of factual inaccuracies and unbalanced historical interpretations.

### Constraints

ID
Description
Priority
Rationale
CON-01
The application shall use React for its frontend
Must
Complies with the coursework’s required frontend technology.
CON-02
The application shall use Express for its backend
Must
Complies with the coursework’s required backend technology.
CON-03
The application shall be developed using JavaScript or TypeScript
Must
Restricts implementation to the permitted programming languages.
CON-04
The core conversational experience shall be controlled by structured data and application logic developed by our group.
Must
Ensures compliance with the coursework’s conversation implementation requirements.
CON-05
The application shall not depend on a generative AI model to produce its core conversational responses.
Must
Complies with the restriction on using LLMs for core conversation functionality.