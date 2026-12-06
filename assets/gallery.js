const search = document.getElementById("search"),
  buttons = [...document.querySelectorAll("[data-group]")],
  articles = [...document.querySelectorAll("article[data-category]")];
let category = "All";
function filter() {
  let count = 0;
  for (const item of articles) {
    item.hidden =
      !(category === "All" || item.dataset.category === category) ||
      !item.textContent
        .toLowerCase()
        .includes(search.value.trim().toLowerCase());
    if (!item.hidden) count++;
  }
  document.getElementById("results").textContent =
    count === 0
      ? "No projects match. Try another word or category."
      : count + " project" + (count === 1 ? "" : "s");
  buttons.forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.group === category),
  );
}
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      category = b.dataset.group;
      filter();
    }),
);
search.oninput = filter;
