import { createApp } from "./application.js";

const port = Number(process.env.PORT || 3000);
createApp().listen(port, "127.0.0.1", () => {
  console.log(`Alibi Under the Lens is running at http://127.0.0.1:${port}`);
});
