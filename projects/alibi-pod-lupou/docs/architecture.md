# From a statement to a verdict

1. **Choose or edit a case.** The browser fills the two text fields. `resetReview` clears the previous verdict and cancels any pending browser request when either input changes. [Browser code](../public/app.js)
2. **Submit the pair.** The form sends `statement` and `evidence` to `POST /api/assess`. It disables the button while waiting. A late response can update the page only if it still belongs to the current input. [Submit handler](../public/app.js)
3. **Validate locally.** The start script loads the local `.env`. Express listens on loopback and serves files from `public/`. The request handler requires two nonempty strings of at most 4,000 characters each and a configured server-side API key. [Start script](../package.json) · [Server](../server.js) · [Request handler](../application.js)
4. **Compare the accounts.** `assessCase` sends the case fields as data to the OpenAI Responses API. Its instructions request an English verdict, an explanation, one open-ended question and a verbatim excerpt from each original text. The JSON schema limits the verdict to the three classroom outcomes. [Assessment and schema](../assessment.js)
5. **Verify and display the result.** `validateResponse` checks completion, JSON, the verdict and the presence of the explanation and question. It drops a quote that does not occur in its source. The browser renders the result as text and wraps each verified excerpt in a `mark` element. [Validation](../assessment.js) · [Highlighting](../public/app.js)

The response fields are `verdict`, `explanation`, `question`, `statementQuote` and `evidenceQuote`. An error response contains an `error` message. The originally published `POST /api/proverit` route still accepts its original field names and returns English content through the same assessment logic.

API and browser tests inject local assessments into `createApp`. A separate test exercises the SDK with a local transport response to verify the outgoing English instructions and source-language excerpts. [Run the tests](../README.md#test-without-an-api-key)
