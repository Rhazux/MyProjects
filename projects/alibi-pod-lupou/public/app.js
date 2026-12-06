const byId = id => document.getElementById(id);
const form = byId("caseFile");
const statement = byId("statement"), evidence = byId("evidence");
const submitButton = form.querySelector("button");
const buttonLabel = submitButton.querySelector("span");
const result = byId("result"), picker = byId("example");
const original = { statement: statement.defaultValue, evidence: evidence.defaultValue };
const examples = {
  departure: original,
  identity: { ...original, evidence: original.evidence.replace("this witness", "an unidentified person") },
  time: { ...original, statement: "I left the library at 6:20 p.m." }
};
let activeRequest = null;
const sampleButton=byId("sampleVerdict");
function sampleCase(){return caseRecords.find(c=>c.input.statement===statement.value && c.input.evidence===evidence.value);}
function showAssessment(data, input){showResult("complete", data.verdict, data.explanation, data.question);highlight("Witness statement",input.statement,data.statementQuote);highlight("Evidence",input.evidence,data.evidenceQuote);}
function controls(){const sample=sampleCase();sampleButton.disabled=!sample||!!activeRequest;submitButton.hidden=!window.alibiLiveServer;if(!window.alibiLiveServer){byId("method").textContent=sample?"This example verdict is bundled and runs offline.":"Choose a library case to read its verdict. Custom assessments use the local server.";}}
sampleButton.onclick=()=>{const c=sampleCase();if(!c)return;showAssessment(c.response,c.input);byId("heading-verdict").textContent="Example verdict";result.scrollIntoView({block:"nearest"});};
controls();
if(!window.alibiLiveServer){const link=document.createElement("a");link.href="../../../index.html";link.className="back";link.textContent="← Playground";document.querySelector("main").prepend(link);}

function showResult(state, heading, explanation = "", question = "") {
  result.dataset.state = state;
  byId("heading-verdict").textContent="Verdict";
  byId("verdict").textContent = heading;
  byId("explanation").textContent = explanation;
  byId("explanation").hidden = !explanation;
  byId("question").textContent = question;
  byId("followUp").hidden = !question;
  byId("quotes").replaceChildren();
}

function highlight(title, text, quotes) {
  if (typeof quotes !== "string" || !quotes.trim()) return;
  const start = text.indexOf(quotes);
  if (start < 0) return;
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  const quote = document.createElement("blockquote");
  const mark = document.createElement("mark");
  caption.textContent = title;
  mark.textContent = quotes;
  quote.append(text.slice(0, start), mark, text.slice(start + quotes.length));
  figure.append(caption, quote);
  byId("quotes").append(figure);
}

function setBusy(busy) {
  submitButton.disabled = busy;
  controls();
  buttonLabel.textContent = busy ? "Checking statement…" : "Check statement";
}

function resetReview() {
  activeRequest?.abort();
  activeRequest = null;
  setBusy(false);
  for (const field of [statement, evidence]) field.removeAttribute("aria-invalid");
  showResult("ready", "Ready to check");
}

for (const field of [statement, evidence]) {
  field.addEventListener("input", () => { picker.value = ""; resetReview(); });
}
picker.addEventListener("change", () => {
  const example = examples[picker.value];
  if (example) {
    statement.value = example.statement;
    evidence.value = example.evidence;
  }
  resetReview();
});
submitButton.addEventListener("click", event => { if (event.detail > 1) event.preventDefault(); });

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (activeRequest || !window.alibiLiveServer) return;
  const emptyFields = [statement, evidence].filter(field => !field.value.trim());
  if (emptyFields.length) {
    emptyFields.forEach(field => field.setAttribute("aria-invalid", "true"));
    showResult("error", "Missing case details", "Enter both a witness statement and a piece of evidence.");
    emptyFields[0].focus();
    return;
  }

  const input = { statement: statement.value, evidence: evidence.value };
  const request = new AbortController();
  activeRequest = request;
  setBusy(true);
  showResult("pending", "Comparing the two accounts…");
  try {
    const response = await fetch("/api/assess", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input), signal: request.signal
    });
    const data = await response.json();
    if (activeRequest !== request) return;
    if (response.ok) {
      showAssessment(data,input);
    } else {
      showResult("error", "Could not check the statement", data.error);
    }
    result.scrollIntoView({ block: "nearest" });
  } catch {
    if (activeRequest === request) showResult("error", "The server did not respond", "Check that the local app is running and try again.");
  } finally {
    if (activeRequest === request) { activeRequest = null; setBusy(false); }
  }
});
