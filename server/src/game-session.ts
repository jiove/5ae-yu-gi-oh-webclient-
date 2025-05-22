import { BroadcastOperator, Socket } from "socket.io";
import type { DefaultEventsMap } from "socket.io/dist/typed-events";

import { startDuel, sendResponse } from "./engine";

export const sessionMeta = new Map<string, any>();
export function registerSessionMeta(roomId: string, meta: any) {
  sessionMeta.set(roomId, meta);
}
export function getSessionMeta(roomId: string) {
  return sessionMeta.get(roomId);
}

export class GameSession {
  constructor(
    private room: BroadcastOperator<DefaultEventsMap, any>,
    private players: [Socket, Socket],
    private roomId: string
  ) {
    // Avvia l'istanza del motore in modo asincrono senza rendere async il costruttore
    (async () => {
      try {
        const decks: [string, string] = [
          (this.players[0] as any).deck,
          (this.players[1] as any).deck,
        ];

        const { id: duelId, seed } = await startDuel(this.room, decks);
        // Notificare i due client dell'inizio duello e assegnare seed
        // (il motore interno ha già emesso "duel_start" sul room via engine, ma possiamo includere anche le info deck)
        this.players.forEach((s, idx) => {
          s.emit("duel_meta", {
            player: idx,
            seed,
            decks,
          });

          // Listener per richiesta di sincronizzazione (es. ricarica pagina)
          s.on("req_meta", () => {
            s.emit("duel_meta", {
              player: idx,
              seed,
              decks,
            });
          });
        });

        registerSessionMeta(this.roomId, { seed, decks });

        // Reindirizza i pacchetti azione al motore
        this.players.forEach((socket) => {
          socket.on("action", (pkt: unknown) => {
            sendResponse(duelId, pkt);
          });
        });
      } catch (err) {
        console.error("Errore avvio duello:", err);
        this.room.emit("error", { msg: "Impossibile avviare il duello" });
      }
    })();
  }
} 