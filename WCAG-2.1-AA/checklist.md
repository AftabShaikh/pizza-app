# WebAIM's WCAG 2 Checklist

> Source: https://webaim.org/standards/wcag/checklist  
> This checklist presents recommendations for implementing accessibility principles and techniques for WCAG 2.1 AA conformance.

---

## Perceivable
*Web content is made available to the senses - sight, hearing, and/or touch*

### Guideline 1.1 — Provide text alternatives for any non-text content

#### [1.1.1 Non-text Content](https://www.w3.org/TR/WCAG22/#non-text-content) — Level A (WCAG 2.0)
- Images, image buttons, and image map hot spots have appropriate, equivalent alternative text.
- Images that do not convey content, are decorative, or contain content that is already conveyed in text are given empty alternative text (`alt=""`) or implemented as CSS backgrounds. All linked images have descriptive alternative text.
- Equivalent alternatives to complex images are provided in context or on a separate linked page.
- Form buttons have a descriptive value.
- Inputs have associated accessible names.
- Embedded multimedia is identified via accessible text.
- Frames and iframes are appropriately titled.

---

### Guideline 1.2 — Provide alternatives for time-based media

#### [1.2.1 Audio-only and Video-only (Prerecorded)](https://www.w3.org/TR/WCAG22/#audio-only-and-video-only-prerecorded) — Level A (WCAG 2.0)
- A descriptive transcript of relevant content is provided for non-live audio-only (audio podcasts, MP3 files, etc.).
- A descriptive transcript or audio description of relevant content is provided for non-live video-only, unless the video is decorative.

#### [1.2.2 Captions (Prerecorded)](https://www.w3.org/TR/WCAG22/#captions-prerecorded) — Level A (WCAG 2.0)
- Synchronized captions are provided for non-live video (YouTube videos, etc.).

#### [1.2.3 Audio Description or Media Alternative (Prerecorded)](https://www.w3.org/TR/WCAG22/#audio-description-or-media-alternative-prerecorded) — Level A (WCAG 2.0)
- A descriptive transcript or audio description is provided for non-live video. *(Only required if there is relevant visual content not presented in audio.)*

#### [1.2.4 Captions (Live)](https://www.w3.org/TR/WCAG22/#captions-live) — Level AA (WCAG 2.0)
- Synchronized captions are provided for live media that contains audio.

#### [1.2.5 Audio Description (Prerecorded)](https://www.w3.org/TR/WCAG22/#audio-description-prerecorded) — Level AA (WCAG 2.0)
- Audio descriptions are provided for non-live video. *(Only required if there is relevant visual content not presented in audio.)*

---

### Guideline 1.3 — Create content that can be presented in different ways without losing information or structure

#### [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships) — Level A (WCAG 2.0)
- Semantic markup is appropriately used to designate headings, regions/landmarks, lists, emphasized or special text, etc.
- Tables are used for tabular data and data cells are associated with their headers. Data table captions, if present, are associated to data tables.
- Text labels are associated with form inputs. Related form controls are grouped with fieldset/legend. ARIA labelling may be used when standard HTML is insufficient.

#### [1.3.2 Meaningful Sequence](https://www.w3.org/TR/WCAG22/#meaningful-sequence) — Level A (WCAG 2.0)
- The reading and navigation order (determined by code order) is logical and intuitive.

#### [1.3.3 Sensory Characteristics](https://www.w3.org/TR/WCAG22/#sensory-characteristics) — Level A (WCAG 2.0)
- Instructions do not rely upon shape, size, or visual location (e.g., "Click the square icon to continue").
- Instructions do not rely upon sound (e.g., "A beeping sound indicates you may continue.").

#### [1.3.4 Orientation](https://www.w3.org/TR/WCAG22/#orientation) — Level AA (WCAG 2.1)
- Orientation of web content is not restricted to only portrait or landscape, unless a specific orientation is necessary.

#### [1.3.5 Identify Input Purpose](https://www.w3.org/TR/WCAG22/#identify-input-purpose) — Level AA (WCAG 2.1)
- Input fields that collect certain types of user information have an appropriate `autocomplete` attribute defined.

---

### Guideline 1.4 — Make it easier for users to see and hear content

#### [1.4.1 Use of Color](https://www.w3.org/TR/WCAG22/#use-of-color) — Level A (WCAG 2.0)
- Color is not used as the sole method of conveying content or distinguishing visual elements.
- Color alone is not used to distinguish links from surrounding text unless the contrast ratio is at least 3:1 and an additional distinction is provided on hover/focus.

#### [1.4.2 Audio Control](https://www.w3.org/TR/WCAG22/#audio-control) — Level A (WCAG 2.0)
- A mechanism is provided to stop, pause, mute, or adjust volume for audio that automatically plays for more than 3 seconds.

#### [1.4.3 Contrast (Minimum)](https://www.w3.org/TR/WCAG22/#contrast-minimum) — Level AA (WCAG 2.0)
- Text and images of text have a contrast ratio of at least 4.5:1.
- Large text (at least 18pt/24px regular or 14pt/18.66px bold) has a contrast ratio of at least 3:1.

#### [1.4.4 Resize Text](https://www.w3.org/TR/WCAG22/#resize-text) — Level AA (WCAG 2.0)
- The page is readable and functional when the page is zoomed to 200%.

#### [1.4.5 Images of Text](https://www.w3.org/TR/WCAG22/#images-of-text) — Level AA (WCAG 2.0)
- If the same visual presentation can be made using text alone, an image is not used to present that text.

#### [1.4.10 Reflow](https://www.w3.org/TR/WCAG22/#reflow) — Level AA (WCAG 2.1)
- No loss of content or functionality occurs, and horizontal scrolling is avoided when content is presented at a width of 320 pixels (tested by setting browser to 1280px wide and zooming to 400%).

#### [1.4.11 Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast) — Level AA (WCAG 2.1)
- A contrast ratio of at least 3:1 is present for differentiating graphical objects (icons, chart components) and author-customized interface components (buttons, form controls, focus indicators).
- At least 3:1 contrast is maintained across various states (focus, hover, active) of interactive components.

#### [1.4.12 Text Spacing](https://www.w3.org/TR/WCAG22/#text-spacing) — Level AA (WCAG 2.1)
- No loss of content or functionality occurs when adapting: paragraph spacing to 2× font size, line height to 1.5× font size, word spacing to 0.16× font size, and letter spacing to 0.12× font size.

#### [1.4.13 Content on Hover or Focus](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus) — Level AA (WCAG 2.1)
- Additional content triggered on hover or focus can be dismissed without moving pointer/focus (e.g., via Esc key).
- The pointer can be moved to the new content without the content disappearing.
- New content remains visible until pointer/focus moves away, content is dismissed, or no longer relevant.

---

## Operable
*Interface forms, controls, and navigation are operable*

### Guideline 2.1 — Make all functionality available from a keyboard

#### [2.1.1 Keyboard](https://www.w3.org/TR/WCAG22/#keyboard) — Level A (WCAG 2.0)
- All page functionality is available using the keyboard (unless the functionality cannot be accomplished by any known keyboard means).
- Page-specified shortcut keys and accesskeys do not conflict with existing browser and screen reader shortcuts.

#### [2.1.2 No Keyboard Trap](https://www.w3.org/TR/WCAG22/#no-keyboard-trap) — Level A (WCAG 2.0)
- Keyboard focus is never locked or trapped at one particular page element. The user can navigate to and from all navigable elements using only a keyboard.

#### [2.1.4 Character Key Shortcuts](https://www.w3.org/TR/WCAG22/#character-key-shortcuts) — Level A (WCAG 2.1)
- If a keyboard shortcut uses printable character keys, the user can disable the key command, change it to a non-printable key (Ctrl, Alt, etc.), or the shortcut only activates when an associated component is focused.

---

### Guideline 2.2 — Provide users enough time to read and use content

#### [2.2.1 Timing Adjustable](https://www.w3.org/TR/WCAG22/#timing-adjustable) — Level A (WCAG 2.0)
- If a page or application has a time limit, the user is given options to turn off, adjust, or extend that time limit.

#### [2.2.2 Pause, Stop, Hide](https://www.w3.org/TR/WCAG22/#pause-stop-hide) — Level A (WCAG 2.0)
- Automatically moving, blinking, or scrolling content (carousels, marquees, animations) lasting more than 5 seconds can be paused, stopped, or hidden.
- Automatically updating content can be paused, stopped, hidden, or the user can control timing manually.

---

### Guideline 2.3 — Do not design content in a way that is known to cause seizures

#### [2.3.1 Three Flashes or Below Threshold](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold) — Level A (WCAG 2.0)
- No page content flashes more than 3 times per second unless sufficiently small and low contrast without too much red.

---

### Guideline 2.4 — Provide ways to help users navigate, find content, and determine where they are

#### [2.4.1 Bypass Blocks](https://www.w3.org/TR/WCAG22/#bypass-blocks) — Level A (WCAG 2.0)
- A link is provided to skip navigation and other page elements repeated across web pages.

#### [2.4.2 Page Titled](https://www.w3.org/TR/WCAG22/#page-titled) — Level A (WCAG 2.0)
- The web page has a descriptive and informative page title.

#### [2.4.3 Focus Order](https://www.w3.org/TR/WCAG22/#focus-order) — Level A (WCAG 2.0)
- The navigation order of links, form controls, etc. is logical and intuitive.

#### [2.4.4 Link Purpose (In Context)](https://www.w3.org/TR/WCAG22/#link-purpose-in-context) — Level A (WCAG 2.0)
- The purpose of each link can be determined from the link text alone, or from the link text and its context.
- Links with the same text that go to different locations are readily distinguishable.

#### [2.4.5 Multiple Ways](https://www.w3.org/TR/WCAG22/#multiple-ways) — Level AA (WCAG 2.0)
- Multiple ways are available to find other web pages on the site (at least two of: related pages list, table of contents, site map, site search, or list of all pages).

#### [2.4.6 Headings and Labels](https://www.w3.org/TR/WCAG22/#headings-and-labels) — Level AA (WCAG 2.0)
- Page headings and labels for form and interactive controls are informative.

#### [2.4.7 Focus Visible](https://www.w3.org/TR/WCAG22/#focus-visible) — Level AA (WCAG 2.0)
- There is a visible indicator for page elements when they receive keyboard focus.

#### [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) — Level AA (WCAG 2.2)
- When elements have keyboard focus, they are not entirely covered or hidden by page content.

---

### Guideline 2.5 — Make it easier for users to operate functionality through various inputs

#### [2.5.1 Pointer Gestures](https://www.w3.org/TR/WCAG22/#pointer-gestures) — Level A (WCAG 2.1)
- Multipoint or path-based gestures (pinching, swiping, dragging) are not essential, or the functionality can also be performed with a single point activation.

#### [2.5.2 Pointer Cancellation](https://www.w3.org/TR/WCAG22/#pointer-cancellation) — Level A (WCAG 2.1)
- Non-essential down-event activation is avoided when clicking, tapping, or long pressing. Complex interactions using `onmousedown` must have an associated `onmouseup` event that can be aborted or reversed.

#### [2.5.3 Label in Name](https://www.w3.org/TR/WCAG22/#label-in-name) — Level A (WCAG 2.1)
- If an interface component presents text (or images of text), the accessible name includes the visible text.

#### [2.5.4 Motion Actuation](https://www.w3.org/TR/WCAG22/#motion-actuation) — Level A (WCAG 2.1)
- Functionality triggered by device motion or user movement can be disabled and equivalent functionality is provided via standard controls.

#### [2.5.7 Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements) — Level AA (WCAG 2.2)
- Functionality that uses pointer dragging can also be achieved using a single pointer without dragging (unless dragging is essential).

#### [2.5.8 Target Size (Minimum)](https://www.w3.org/TR/WCAG22/#target-size-minimum) — Level AA (WCAG 2.2)
- Pointer input target sizes are at least 24×24 pixels (with specific exceptions for spacing, inline targets, etc.).

---

## Understandable
*Information and the operation of user interface must be understandable*

### Guideline 3.1 — Make text content readable and understandable

#### [3.1.1 Language of Page](https://www.w3.org/TR/WCAG22/#language-of-page) — Level A (WCAG 2.0)
- The language of the page is identified using the `lang` attribute (e.g., `<html lang="en">`).

#### [3.1.2 Language of Parts](https://www.w3.org/TR/WCAG22/#language-of-parts) — Level AA (WCAG 2.0)
- The language of page content in a different language is identified using the `lang` attribute.

---

### Guideline 3.2 — Make Web pages appear and operate in predictable ways

#### [3.2.1 On Focus](https://www.w3.org/TR/WCAG22/#on-focus) — Level A (WCAG 2.0)
- When a page element receives focus, it does not result in a substantial change to the page, spawning of a pop-up window, change of keyboard focus, or other disorienting change.

#### [3.2.2 On Input](https://www.w3.org/TR/WCAG22/#on-input) — Level A (WCAG 2.0)
- When a user inputs information or interacts with a control, it does not result in a substantial change unless the user is informed ahead of time.

#### [3.2.3 Consistent Navigation](https://www.w3.org/TR/WCAG22/#consistent-navigation) — Level AA (WCAG 2.0)
- Navigation links repeated on web pages do not change order when navigating through the site.

#### [3.2.4 Consistent Identification](https://www.w3.org/TR/WCAG22/#consistent-identification) — Level AA (WCAG 2.0)
- Elements with the same functionality across multiple web pages are consistently identified.

#### [3.2.6 Consistent Help](https://www.w3.org/TR/WCAG22/#consistent-help) — Level A (WCAG 2.2)
- Contact and self-help details or functionality are presented consistently when present on multiple web pages.

---

### Guideline 3.3 — Help users avoid and correct mistakes

#### [3.3.1 Error Identification](https://www.w3.org/TR/WCAG22/#error-identification) — Level A (WCAG 2.0)
- Required inputs or inputs requiring specific format, value, or length provide this information in the element's label.
- Form validation errors are efficient, intuitive, and accessible. The error is clearly identified with quick access to the problematic element.

#### [3.3.2 Labels or Instructions](https://www.w3.org/TR/WCAG22/#labels-or-instructions) — Level A (WCAG 2.0)
- Inputs are identified by labels or instructions that help users know what information to enter.

#### [3.3.3 Error Suggestion](https://www.w3.org/TR/WCAG22/#error-suggestion) — Level AA (WCAG 2.0)
- If an input error is detected, suggestions for fixing the input are provided in a timely and accessible manner.

#### [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data) — Level AA (WCAG 2.0)
- Submissions, changes, and deletions of legal, financial, or test data can be reversed, verified, or confirmed.

#### [3.3.7 Redundant Entry](https://www.w3.org/TR/WCAG22/#redundant-entry) — Level A (WCAG 2.2)
- Information a user must re-enter to complete a single-session process is auto-populated or available to select, unless re-entering is essential, poses security issues, or the info is no longer valid.

#### [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/TR/WCAG22/#accessible-authentication-minimum) — Level AA (WCAG 2.2)
- A cognitive function test is not required for any step in an authentication process unless it can be bypassed, completed with assistance, uses object recognition, or identifies non-text content provided by the user.

---

## Robust
*Content must be robust enough to be interpreted reliably by a wide variety of user agents, including assistive technologies*

### Guideline 4.1 — Maximize compatibility with current and future user agents

#### [4.1.1 Parsing](https://www.w3.org/TR/WCAG22/#parsing) — Level A (WCAG 2.0) *(Obsolete — removed from WCAG as of 2023)*
- This success criterion is no longer required. It previously required that significant HTML validation/parsing errors be avoided.

#### [4.1.2 Name, Role, Value](https://www.w3.org/TR/WCAG22/#name-role-value) — Level A (WCAG 2.0)
- Markup is used in a way that facilitates accessibility, including following HTML specifications and using forms, input labels, frame titles, etc. appropriately.
- ARIA is used appropriately to enhance accessibility when HTML is not sufficient.

#### [4.1.3 Status Messages](https://www.w3.org/TR/WCAG22/#status-messages) — Level AA (WCAG 2.1)
- If an important status message is presented and focus is not set to that message, the message must be announced to screen reader users via an ARIA alert or live region.

---

*Last updated: Jun 20, 2024 — Source: [WebAIM WCAG 2 Checklist](https://webaim.org/standards/wcag/checklist)*
