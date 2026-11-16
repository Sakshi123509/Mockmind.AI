---
category: ROLE
roleTag: FRONTEND
topic: FRONTEND interview
---

## [FRONTEND] HTML and accessibility: Why should semantic HTML elements be preferred over generic div elements? (easy)
Question: Why should semantic HTML elements be preferred over generic div elements?

Expected answer: Semantic elements describe the meaning and role of content, such as navigation, main content, articles, and buttons. They help browsers, assistive technologies, and search engines understand page structure. A real button also provides keyboard interaction and expected behavior without recreating it manually. Using semantic HTML improves accessibility and usually makes code easier to maintain. I use div and span when no more meaningful element fits.

Must mention:
- Meaningful document structure
- Assistive technology support
- Built-in keyboard behavior
- Maintainability

Common mistakes:
- Using div elements for every control
- Choosing elements only for their default appearance

Follow-up questions:
- What is the difference between button and anchor?
- When should you use main, nav, and article?

Tags: html, semantic-html, accessibility


## [FRONTEND] HTML and accessibility: What is the purpose of labels and accessible names in forms? (medium)
Question: What is the purpose of labels and accessible names in forms?

Expected answer: A form control needs an accessible name so users of assistive technology can understand its purpose. A label element connected with the control's id provides a reliable name and also creates a larger clickable target. Placeholder text should not replace a label because it can disappear when the user types and may have insufficient contrast. For complex controls, additional descriptions and error messages can be associated programmatically. I also ensure keyboard focus and validation feedback are clear.

Must mention:
- Explicit label association
- Accessible name
- Placeholder is not a label
- Description and error association
- Keyboard usability

Common mistakes:
- Using placeholder as the only label
- Providing visual error text that is not associated with the field

Follow-up questions:
- How does aria-describedby work?
- What makes a form error message accessible?

Tags: html, forms, wcag


## [FRONTEND] CSS: Explain the CSS box model. (easy)
Question: Explain the CSS box model.

Expected answer: Every element is laid out as a box consisting of content, padding, border, and margin. With the default content-box sizing, the declared width applies to the content area, and padding and border are added outside it. With border-box, the declared width includes content, padding, and border. Many projects use box-sizing: border-box globally because it makes sizing more predictable. Margin creates space outside the border, while padding creates space inside it.

Must mention:
- Content, padding, border, margin
- content-box behavior
- border-box behavior
- Margin versus padding

Common mistakes:
- Saying margin is part of the element's declared width
- Confusing padding with margin

Follow-up questions:
- How does box-sizing affect width calculations?
- Do vertical margins always add together?

Tags: css, box-model, layout


## [FRONTEND] CSS: How do Flexbox and CSS Grid differ? (medium)
Question: How do Flexbox and CSS Grid differ?

Expected answer: Flexbox is primarily designed for arranging items along one dimension, either a row or a column. Grid is designed for two-dimensional layouts where rows and columns are controlled together. Flexbox is useful for navigation bars, aligned controls, and distributing items in a component. Grid is useful for page layouts and card arrangements with coordinated rows and columns. They can be combined rather than treated as competing technologies.

Must mention:
- One-dimensional Flexbox
- Two-dimensional Grid
- Appropriate use cases
- Can be combined

Common mistakes:
- Claiming Grid cannot align items in one dimension
- Using complex floats for modern layout without a reason

Follow-up questions:
- How do flex-grow and flex-shrink work?
- What is the difference between auto-fit and auto-fill?

Tags: css, flexbox, grid


## [FRONTEND] CSS: How does CSS specificity determine which rule wins? (medium)
Question: How does CSS specificity determine which rule wins?

Expected answer: Specificity is one part of the cascade that helps determine which declaration applies when multiple rules target the same element. In general, inline styles outrank ID selectors, which outrank class, attribute, and pseudo-class selectors, which outrank element selectors. Origin, importance, cascade layers, and source order also affect the final result. I avoid escalating specificity unnecessarily because it makes styles harder to override. A consistent class strategy keeps CSS maintainable.

Must mention:
- Cascade includes more than specificity
- Selector specificity levels
- Importance and layers
- Source order as tie-breaker
- Avoid specificity escalation

Common mistakes:
- Treating source order as the only rule
- Using !important as the default fix

Follow-up questions:
- How is :where() specificity treated?
- What is the effect of !important?

Tags: css, specificity, cascade


## [FRONTEND] JavaScript and DOM: What is event delegation and why is it useful? (medium)
Question: What is event delegation and why is it useful?

Expected answer: Event delegation attaches one event listener to a common ancestor instead of adding separate listeners to many child elements. When an event bubbles up, the ancestor can inspect the event target and decide which child interaction occurred. This can reduce listener setup and also work for child elements added later. I use it for repeated list items or dynamic menus, while checking the target carefully. It is not suitable for every event because not all events bubble in the same way.

Must mention:
- Event bubbling
- Listener on common ancestor
- Inspect event target
- Dynamic children support
- Event-specific limitations

Common mistakes:
- Confusing event target with currentTarget
- Assuming every event bubbles

Follow-up questions:
- What is the difference between target and currentTarget?
- How can you stop event propagation?

Tags: javascript, dom, event-delegation


## [FRONTEND] Browser rendering: What happens when a browser renders a web page? (hard)
Question: What happens when a browser renders a web page?

Expected answer: The browser first parses HTML to build the DOM and parses CSS to build the CSSOM. These structures are combined to determine the render tree, after which layout calculates element geometry and paint produces visual output. The browser then composites layers for display. JavaScript can affect this process by changing the DOM or styles, and some operations can trigger layout or paint again. I optimize by reducing unnecessary work and loading critical resources efficiently.

Must mention:
- DOM and CSSOM
- Render tree
- Layout and paint
- Compositing
- JavaScript can trigger rendering work

Common mistakes:
- Saying the browser always completes all HTML before fetching CSS
- Treating layout, paint, and compositing as the same operation

Follow-up questions:
- What causes layout thrashing?
- How can CSS or JavaScript block rendering?

Tags: browser, rendering, critical-rendering-path


## [FRONTEND] React and TypeScript: Why use TypeScript in a frontend application? (medium)
Question: Why use TypeScript in a frontend application?

Expected answer: TypeScript adds static type checking to JavaScript and can catch many mistakes during development. It improves editor support, makes component props and API data shapes clearer, and helps teams refactor with more confidence. Types are removed during compilation, so they do not validate untrusted runtime data by themselves. For API responses, I still validate data at runtime when correctness or safety requires it. I try to model real domain concepts rather than using any everywhere.

Must mention:
- Static checking
- Better tooling and refactoring
- Types do not validate runtime data
- Runtime validation for external input
- Avoid overuse of any

Common mistakes:
- Claiming TypeScript prevents all runtime errors
- Assuming interfaces exist in production JavaScript

Follow-up questions:
- What is the difference between type and interface?
- How would you type an optional component prop?

Tags: typescript, frontend, static-types


## [FRONTEND] State management: How do you decide where state should live in a React application? (medium)
Question: How do you decide where state should live in a React application?

Expected answer: I keep state as close as possible to the components that use it. If sibling components need the same value, I lift it to their nearest common parent. For data shared across distant parts of the app, context or a dedicated state-management solution may be appropriate. Server state often benefits from a data-fetching library because caching, loading, and synchronization are different concerns from local UI state. I avoid globalizing state that only one component needs.

Must mention:
- Local state by default
- Lift to common ancestor
- Context or store for cross-tree state
- Server state is a separate concern
- Avoid unnecessary global state

Common mistakes:
- Putting every value in a global store
- Using context as an automatic replacement for all state tools

Follow-up questions:
- When can context cause unnecessary re-renders?
- How is server state different from UI state?

Tags: react, state-management, context


## [FRONTEND] Performance: What are Core Web Vitals? (medium)
Question: What are Core Web Vitals?

Expected answer: Core Web Vitals are user-focused metrics used to assess loading performance, interactivity, and visual stability. The key metrics are Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift. They help identify whether the main content appears quickly, interactions respond promptly, and the page avoids unexpected movement. I would measure real-user data where possible and use lab tools to investigate issues. Optimization should target the actual bottleneck rather than applying random techniques.

Must mention:
- LCP
- INP
- CLS
- Field and lab measurement
- Optimize measured bottlenecks

Common mistakes:
- Using outdated metric names as current Core Web Vitals
- Assuming a high Lighthouse score guarantees good field experience

Follow-up questions:
- What can cause a poor CLS score?
- How can images affect LCP and CLS?

Tags: web-performance, core-web-vitals, frontend


## [FRONTEND] APIs and fetch: How should frontend code handle API request states? (medium)
Question: How should frontend code handle API request states?

Expected answer: I represent at least loading, success, and error states so the interface communicates what is happening. I check the HTTP response status because fetch does not reject its promise for ordinary HTTP error statuses such as 404. I handle network failures and parsing errors, and I avoid showing sensitive server details to users. If a component unmounts or a newer request replaces an older one, I consider cancellation with AbortController or another stale-response strategy. The UI should also provide a retry path when appropriate.

Must mention:
- Loading, success, error states
- Check response.ok or status
- Network and parsing errors
- AbortController or stale response handling
- User-friendly error and retry

Common mistakes:
- Assuming fetch rejects on 404 or 500
- Ignoring race conditions between requests

Follow-up questions:
- How does AbortController work?
- How would you handle a 401 response globally?

Tags: fetch, http, api-error-handling


## [FRONTEND] SEO and rendering: What are the differences between CSR and SSR? (medium)
Question: What are the differences between CSR and SSR?

Expected answer: In client-side rendering, the browser receives a relatively small HTML shell and JavaScript builds much of the page. In server-side rendering, the server generates HTML for the requested page and sends it to the browser. SSR can improve initial content availability and help crawlers that rely on HTML, but it adds server work and hydration complexity. CSR can be effective for highly interactive applications, especially after the app has loaded. The best choice depends on SEO needs, performance goals, infrastructure, and user experience.

Must mention:
- CSR renders primarily in browser
- SSR sends server-rendered HTML
- Hydration considerations
- Trade-offs in performance and complexity
- Choose based on product needs

Common mistakes:
- Claiming SSR always makes an application faster
- Claiming search engines can never process client-rendered content

Follow-up questions:
- What is hydration?
- What is static site generation?

Tags: seo, ssr, csr

