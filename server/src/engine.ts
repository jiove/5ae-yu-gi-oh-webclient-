// engine.ts
// Wrapper di alto livello per interfacciarsi con ocgcore-wasm
// Fornisce funzioni startDuel, processDuel e sendResponse.
// TODO: caricare database carte + script reali.
// Per ora si usa un cardReader minimo che ritorna null.

import type { BroadcastOperator } from "socket.io";
import type { DefaultEventsMap } from "socket.io/dist/typed-events";
import * as ydke from "ydke";

// Ocgcore non ha type definitions, quindi si usa `any`
// eslint-disable-next-line @typescript-eslint/no-var-requires
const createCore = require("ocgcore-wasm").default as (opts: any) => Promise<any>;
const {
  OcgDuelMode,
  OcgProcessResult,
} = require("ocgcore-wasm") as any;

// Singleton
let coreLibPromise: Promise<any> | null = null;
async function getCore() {
  if (!coreLibPromise) {
    coreLibPromise = createCore({ sync: true });
  }
  return coreLibPromise;
}

interface DuelContext {
  handle: any;
  room: BroadcastOperator<DefaultEventsMap, any>;
}

const duels = new Map<number, DuelContext>();
let nextId = 1;

// loop
let loopStarted = false;
function startLoop() {
  if (loopStarted) return;
  loopStarted = true;
  setInterval(() => {
    processAllDuels().catch((e) => console.error("processAllDuels", e));
  }, 20); // ~50 FPS
}

function parseDeckLink(link: string) {
  if (!link || typeof link !== "string") {
    throw new Error("Deck link mancante");
  }
  if (!link.startsWith("ydke://")) {
    link = `ydke://${link}`;
  }
  return ydke.parseURL(link);
}

export async function startDuel(
  room: BroadcastOperator<DefaultEventsMap, any>,
  decks: [string, string]
): Promise<{ id: number; seed: [string, string, string, string] }> {
  const lib = await getCore();

  // generate seed – quattro bigint random
  const seed: [bigint, bigint, bigint, bigint] = [
    BigInt(Date.now()),
    BigInt(Math.floor(Math.random() * 2 ** 32)),
    BigInt(Math.floor(Math.random() * 2 ** 32)),
    BigInt(Math.floor(Math.random() * 2 ** 32)),
  ];

  const handle = lib.createDuel({
    flags: OcgDuelMode.MODE_MR5,
    seed,
    team1: { drawCountPerTurn: 1, startingDrawCount: 5, startingLP: 8000 },
    team2: { drawCountPerTurn: 1, startingDrawCount: 5, startingLP: 8000 },
    cardReader: (_code: number) => null, // TODO
    scriptReader: (_name: string) => "", // TODO
    errorHandler: (type: number, text: string) => {
      console.error("OCG Error", type, text);
    },
  });

  if (!handle) throw new Error("failed to create duel");

  // carica deck
  decks.forEach((link, idx) => {
    const parsed = parseDeckLink(link);
    const all = [
      ...parsed.main,
      ...parsed.extra,
      ...parsed.side,
    ] as unknown as number[];
    all.forEach((code) => lib.duelNewCard(handle, BigInt(code), idx));
  });

  await lib.startDuel(handle);

  const id = nextId++;
  duels.set(id, { handle, room });

  // assicuriamo che il loop di processing sia in esecuzione
  startLoop();

  // Notifica le socket nella stanza che il duello è stato creato (seed come string[])
  const seedStr = seed.map((b) => b.toString());
  room.emit("duel_start", { seed: seedStr });

  // Ritorna id + seed serializzabile (string)
  return {
    id,
    seed: seedStr as [string, string, string, string],
  };
}

export async function processAllDuels() {
  const lib = await getCore();
  for (const [id, ctx] of duels) {
    const status = await lib.duelProcess(ctx.handle);
    const msgs: unknown = lib.duelGetMessage(ctx.handle);
    if (msgs && (msgs as any).length) {
      const safe = deBigInt(msgs);
      ctx.room.emit("duel_event", safe);
    }
    if (status === OcgProcessResult.END) {
      duels.delete(id);
    }
  }
}

export async function sendResponse(duelId: number, data: unknown) {
  const lib = await getCore();
  const ctx = duels.get(duelId);
  if (!ctx) return;
  lib.duelSetResponse(ctx.handle, data);
}

function deBigInt(value: any): any {
  if (typeof value === "bigint") return value.toString();
  if (Array.isArray(value)) return value.map(deBigInt);
  if (value && typeof value === "object") {
    const out: any = {};
    for (const k in value) out[k] = deBigInt(value[k]);
    return out;
  }
  return value;
} 