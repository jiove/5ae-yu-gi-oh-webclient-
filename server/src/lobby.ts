import { Server, Socket } from "socket.io";
import { GameSession, getSessionMeta } from "./game-session";

export class Lobby {
  private waiting: Socket | null = null;
  constructor(private io: Server) {}

  handleConnection(socket: Socket) {
    socket.on("join_queue", (pkt) => this.joinQueue(socket, pkt));
    socket.on("disconnect", () => this.onDisconnect(socket));

    // join_room per riconnessioni/refresh
    socket.on("join_room", (pkt: any) => {
      const { roomId } = pkt || {};
      if (typeof roomId !== "string") return;
      socket.join(roomId);
      const meta = getSessionMeta(roomId);
      if (meta) {
        socket.emit("duel_meta", meta);
      }
    });
  }

  private joinQueue(socket: Socket, pkt: any) {
    if (!this.waiting) {
      this.waiting = socket;
      socket.emit("queue", { status: "waiting" });
      (socket as any).deck = pkt.deck;
    } else {
      const roomId = `room_${Date.now()}`;
      const p1 = this.waiting;
      const p2 = socket;

      // salva deck anche per il secondo giocatore
      (p2 as any).deck = pkt.deck;

      p1.join(roomId);
      p2.join(roomId);

      // verifica che entrambi i giocatori abbiano il link deck
      if (!(p1 as any).deck || !(p2 as any).deck) {
        p1.emit("error", { msg: "Deck mancante" });
        p2.emit("error", { msg: "Deck mancante" });
        return;
      }

      const gs = new GameSession(this.io.to(roomId), [p1, p2], roomId);
      // La GameSession al suo interno chiamerà registerSessionMeta
      p1.emit("queue", { status: "matched", roomId, player: 0 });
      p2.emit("queue", { status: "matched", roomId, player: 1 });
      this.waiting = null;
    }
  }

  private onDisconnect(socket: Socket) {
    if (this.waiting === socket) this.waiting = null;
  }
} 