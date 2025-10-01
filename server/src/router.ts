import { app } from "./express";

app.use("/", (_, res) => res.json({ ok: true }));
