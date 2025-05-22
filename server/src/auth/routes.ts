import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { signJWT } from "./jwt";

const router = Router();

// Demo in-memory store; sostituire con DB
const users = new Map<string, { pwHash: string }>();

router.post("/register", async (req, res) => {
  try {
    const body = z
      .object({ email: z.string().email(), password: z.string().min(6) })
      .parse(req.body);
    if (users.has(body.email)) return res.status(400).json({ msg: "exists" });
    const hash = await bcrypt.hash(body.password, 10);
    users.set(body.email, { pwHash: hash });
    return res.sendStatus(201);
  } catch (e) {
    return res.status(400).json({ msg: "bad request" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const body = z
      .object({ email: z.string().email(), password: z.string() })
      .parse(req.body);
    const row = users.get(body.email);
    if (!row) return res.status(401).json({ msg: "invalid" });
    const ok = await bcrypt.compare(body.password, row.pwHash);
    if (!ok) return res.status(401).json({ msg: "invalid" });
    const token = signJWT({ email: body.email });
    return res.json({ token });
  } catch {
    return res.status(400).json({ msg: "bad request" });
  }
});

export default router; 