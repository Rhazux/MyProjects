import { vytvorAplikaci } from "./aplikace.js";

const port = Number(process.env.PORT || 3000);
vytvorAplikaci().listen(port, "127.0.0.1", () => {
  console.log(`Alibi pod lupou běží na http://127.0.0.1:${port}`);
});
