import { Router } from "express";
import { db } from "../services/firebase.js";
import { customAlphabet } from "nanoid";

const router = Router();

// IDs cortos y legibles, por ej. "A7F9XZ"
const nanoid = customAlphabet("123456789ABCDEFGHJKLMNPQRSTUVWXYZ", 6);
const roomRef = (id) => db.ref(`rooms/${id}`);

// Crea una room nueva
router.post("/", async (req, res) => {
  try {
    const { owner, name } = req.body || {};
    const id = nanoid();
    const now = Date.now();

    const data = {
      createdAt: now,
      owner: owner || null,
      currentGame: {
        p1: { name: owner || name || "player1", choice: null, online: false, start: false },
        p2: { name: null, choice: null, online: false, start: false },
      },
      score: { p1: 0, p2: 0, draws: 0 },
    };

    await roomRef(id).set(data);
    res.status(201).json({ ok: true, id, url: `/api/rooms/${id}` });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Trae la room por id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const snap = await roomRef(id).get();

    if (!snap.exists()) {
      return res.status(404).json({ ok: false, error: "room not found" });
    }
    res.json({ ok: true, room: snap.val() });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

export default router;

// Unirse a una room (p1 o p2)
router.post("/:id/join", async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body || {};

    if (!name) {
      return res.status(400).json({ ok: false, error: "name requerido" });
    }

    const ref = roomRef(id);
    const snap = await ref.get();
    if (!snap.exists()) {
      return res.status(404).json({ ok: false, error: "room not found" });
    }

    const room = snap.val();

    // Elegimos el primer slot libre
    let playerSlot = null;
    if (!room.currentGame?.p1?.name) playerSlot = "p1";
    else if (!room.currentGame?.p2?.name) playerSlot = "p2";
    else return res.status(409).json({ ok: false, error: "room is full" });

    const updates = {};
    updates[`currentGame/${playerSlot}/name`] = name;
    updates[`currentGame/${playerSlot}/online`] = true;
    updates[`currentGame/${playerSlot}/choice`] = null;
    updates[`currentGame/${playerSlot}/start`] = false;

    await ref.update(updates);

    res.json({ ok: true, player: playerSlot });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});
