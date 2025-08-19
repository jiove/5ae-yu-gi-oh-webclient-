"use client";
import { useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { twc } from "react-twc";
import { getSocket } from "@/lib/socket";
import dynamic from "next/dynamic";

export function OnlineGame({ roomId }: { roomId: string }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [status, setStatus] = useState("Connecting…");

  // Quando riceviamo meta (seed + decks) possiamo avviare gameLoader
  const [gameOpts, setGameOpts] = useState<{
    player1: { deck: string };
    player2: { deck: string };
    seed: [string, string, string, string];
  } | null>(null);

  // import dinamico del GameLoader (carico solo su client)
  const GameLoaderDyn = dynamic(
    () => import("@/game").then((m) => m.GameLoader),
    { ssr: false },
  );

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      setStatus("No token. Torna al login.");
      return;
    }
    const s = getSocket(token);
    setSocket(s);

    // Chiede al server di inserirci nella stanza (necessario dopo redirect)
    s.emit("join_room", { roomId });

    const onConnect = () => setStatus("Connesso – in attesa eventi…");
    const onDuelStart = (msg: any) => {
      setStatus("Duello iniziato!");
      setEvents((e) => [...e, { type: "start", msg }]);
    };
    const onMeta = (meta: any) => {
      setEvents((e) => [...e, { type: "meta", meta }]);
      setGameOpts({
        player1: { deck: meta.decks[0] },
        player2: { deck: meta.decks[1] },
        seed: meta.seed,
      });
    };
    const onEvent = (ev: any) =>
      setEvents((e) => [...e, { type: "event", ev }]);
    const onDisconnect = () => setStatus("Disconnesso");

    s.on("connect", onConnect);
    s.on("duel_start", onDuelStart);
    s.on("duel_meta", onMeta);
    s.on("duel_event", onEvent);
    s.on("disconnect", onDisconnect);

    // Se il socket era già connesso prima del mount non riceveremo l'evento "connect"
    if (s.connected) {
      onConnect();
      // se meta non è ancora arrivato (es. ricarica pagina veloce) chiedilo
      if (!gameOpts) {
        s.emit("req_meta");
      }
    }

    const timer = setTimeout(() => {
      if (!gameOpts) {
        s.emit("req_meta");
      }
    }, 2000);

    return () => {
      s.off("connect", onConnect);
      s.off("duel_start", onDuelStart);
      s.off("duel_meta", onMeta);
      s.off("duel_event", onEvent);
      s.off("disconnect", onDisconnect);
      clearTimeout(timer);
    };
  }, [roomId, gameOpts]);

  return (
    <div className="flex flex-col p-4 gap-2 text-white">
      <h2 className="font-bold">Room {roomId}</h2>
      {!gameOpts ? (
        <>
          <p className="text-sm text-zinc-400">{status}</p>
          <div className="text-xs max-h-64 overflow-auto bg-zinc-900 p-2 rounded-md">
            {events.map((e, i) => (
              <pre key={i}>{JSON.stringify(e, null, 2)}</pre>
            ))}
          </div>
          {socket && (
            <Button
              onClick={() => socket.emit("action", { type: "PING" })}
            >
              Invia PING
            </Button>
          )}
        </>
      ) : (
        <div className="flex-1 min-h-0">
          {/* Carico il gioco in 3D */}
          <GameLoaderDyn options={gameOpts} socket={socket} />
        </div>
      )}
    </div>
  );
}

const Button = twc.button`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs font-medium transition-colors bg-yellow-400 text-yellow-950 px-3 py-1`; 