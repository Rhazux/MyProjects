function example() {
  return {
    version: 1,
    start: "a",
    nodes: [
      {
        id: "a",
        title: "The last collection",
        text: "A green postbox keeps watch where the canal meets the reeds. Its little door is locked. Across the towpath, someone has left a bicycle against a willow.",
        gift: "",
        choices: [
          { label: "Walk to the willow", to: "b", need: "" },
          { label: "Open the postbox", to: "d", need: "brass key" },
          { label: "Follow the canal", to: "c", need: "" },
        ],
      },
      {
        id: "b",
        title: "The willow",
        text: "A brass key hangs from the bicycle bell on a blue thread. You slip it into your pocket. On the other bank a narrowboat flashes a lantern.",
        gift: "brass key",
        choices: [
          { label: "Return to the postbox", to: "a", need: "" },
          { label: "Signal the boat", to: "e", need: "" },
        ],
      },
      {
        id: "c",
        title: "Downstream",
        text: "The last ribbon of evening folds under the bridge. You find a dry seat beside the lock and start a letter of your own.",
        gift: "",
        choices: [],
      },
      {
        id: "d",
        title: "Undelivered",
        text: "The key turns. Inside is a postcard addressed to you, dated tomorrow. You recognise the bend in the canal before you recognise the handwriting.",
        gift: "postcard",
        choices: [],
      },
      {
        id: "e",
        title: "A light in reply",
        text: "The narrowboat nudges the reeds. Its keeper offers a blank envelope and a ride as far as the paper mill.",
        gift: "envelope",
        choices: [],
      },
    ],
  };
}
const short = (s, max, empty = true) =>
  typeof s === "string" && s.length <= max && (empty || s.trim().length > 0);
function valid(book) {
  if (
    !book ||
    book.version !== 1 ||
    !Array.isArray(book.nodes) ||
    book.nodes.length < 1 ||
    book.nodes.length > 32
  )
    return false;
  const ids = new Set();
  for (const n of book.nodes) {
    if (
      !n ||
      !short(n.id, 28, false) ||
      !/^[a-zA-Z0-9_-]+$/.test(n.id) ||
      ids.has(n.id) ||
      !short(n.title, 64, false) ||
      !short(n.text, 1200) ||
      !short(n.gift, 28) ||
      !Array.isArray(n.choices) ||
      n.choices.length > 4
    )
      return false;
    ids.add(n.id);
  }
  return (
    ids.has(book.start) &&
    book.nodes.every((n) =>
      n.choices.every(
        (c) =>
          c && short(c.label, 80, false) && ids.has(c.to) && short(c.need, 28),
      ),
    )
  );
}
function initialState(book) {
  const page = book.nodes.find((n) => n.id === book.start);
  return { id: page.id, tokens: page.gift ? [page.gift] : [] };
}
function advance(book, state, index) {
  const node = book.nodes.find((n) => n.id === state.id),
    c = node?.choices[index];
  if (!c || (c.need && !state.tokens.includes(c.need))) return null;
  const target = book.nodes.find((n) => n.id === c.to);
  return {
    id: target.id,
    tokens: [
      ...new Set([...state.tokens, ...(target.gift ? [target.gift] : [])]),
    ],
  };
}
function removePassage(book, id) {
  if (id === book.start || !book.nodes.some((n) => n.id === id)) return false;
  book.nodes = book.nodes.filter((n) => n.id !== id);
  for (const n of book.nodes) n.choices = n.choices.filter((c) => c.to !== id);
  return true;
}
const workshop = { example, valid, advance, initialState, removePassage };
if (typeof module !== "undefined" && module.exports) module.exports = workshop;
