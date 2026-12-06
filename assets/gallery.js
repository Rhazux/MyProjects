const search = document.getElementById("search"),
  buttons = [...document.querySelectorAll("[data-group]")],
  articles = [...document.querySelectorAll("article[data-category]")];
const latest = document.getElementById("latest");
let category = "All";
function filter() {
  let count = 0;
  for (const item of articles) {
    item.hidden =
      (latest.checked && item.dataset.edition !== "discovery") ||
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
latest.checked = new URLSearchParams(location.search).get("latest") === "1";
latest.onchange = () => {
  if (location.protocol === "https:" || location.protocol === "http:") {
    const url = new URL(location.href);
    if (latest.checked) url.searchParams.set("latest", "1");
    else url.searchParams.delete("latest");
    history.replaceState(null, "", url);
  }
  filter();
};
filter();
