import express from "express";
import cors from "cors";
import { db } from "./services/firebase.js"; // inicializa Firebase y exporta la DB

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "ppt-online-api" });
});

// Endpoint de test: escribe y lee "ping" en la RTDB
app.get("/db-ping", async (_req, res) => {
  try {
    const ts = Date.now();
    await db.ref("ping").set(ts);          // escribe
    const snap = await db.ref("ping").get(); // lee
    res.json({ ok: true, value: snap.val() });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

import roomsRouter from "./routes/rooms.js";

app.use("/api/rooms", roomsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
