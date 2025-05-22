"use client";

import { useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { useRouter } from "next/navigation";
import { twc } from "react-twc";
import { getSocket, disconnectSocket } from "@/lib/socket";

export default function OnlinePage() {
  const router = useRouter();

  // First hook to ensure stable order
  const [mounted, setMounted] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);

  const [deck, setDeck] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const [socket, setSocket] = useState<Socket | null>(null);

  // mount
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setToken(localStorage.getItem("jwt"));
    }
  }, []);

  // when token present, connect socket (singleton)
  useEffect(() => {
    if (!token) return;
    
    try {
      const s = getSocket(token);
      setSocket(s);

      const onConnect = () => {
        setStatus("Connesso al server");
        setSocketConnected(true);
      };
      
      const onQueue = (pkt: any) => {
        setIsLoading(false);
        if (pkt.status === "waiting") setStatus("In coda…");
        if (pkt.status === "matched") {
          setStatus("Partita trovata! Redirigo…");
          router.push(`/play/${pkt.roomId}`);
        }
      };
      
      const onDisconnect = () => {
        setStatus("Disconnesso dal server");
        setSocketConnected(false);
      };

      const onConnectError = (err: Error) => {
        console.error("Errore connessione socket:", err);
        setIsLoading(false);
        setSocketConnected(false);
        // Se l'errore è di autenticazione, pulisci il token
        if (err.message.includes("auth") || err.message.includes("Token") || 
            err.message.includes("Autenticazione")) {
          setStatus("Errore di autenticazione: " + err.message);
          // Non chiamare logout automaticamente per permettere all'utente di vedere il messaggio di errore
        } else {
          setStatus(`Errore: ${err.message}`);
        }
      };

      s.on("connect", onConnect);
      s.on("queue", onQueue);
      s.on("disconnect", onDisconnect);
      s.on("connect_error", onConnectError);
      s.on("error", (err) => {
        setIsLoading(false);
        setStatus(`Errore: ${err.message || "Errore sconosciuto"}`);
      });

      return () => {
        s.off("connect", onConnect);
        s.off("queue", onQueue);
        s.off("disconnect", onDisconnect);
        s.off("connect_error", onConnectError);
        s.off("error");
        // non disconnettiamo lo socket per mantenerlo nella stanza
      };
    } catch (error) {
      console.error("Errore configurazione socket:", error);
      setStatus("Errore nella connessione al server");
    }
  }, [token, router]);

  async function handleAuth(endpoint: "login" | "register") {
    setIsLoading(true);
    setStatus(`${endpoint === "login" ? "Login" : "Registrazione"} in corso...`);
    
    try {
      const currentHost = window.location.hostname;
      const serverUrl = currentHost === 'localhost' || currentHost === '127.0.0.1' 
        ? 'http://localhost:4000' 
        : `http://${currentHost}:4000`;
      
      const res = await fetch(`${serverUrl}/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      if (res.ok) {
        if (endpoint === "login") {
          const json = await res.json();
          localStorage.setItem("jwt", json.token);
          setToken(json.token);
          setStatus("Login effettuato con successo");
        } else {
          alert("Registrato! Ora effettua login.");
          setStatus("Registrazione completata");
        }
      } else {
        const errorText = await res.text();
        alert("Errore: " + errorText);
        setStatus(`Errore: ${errorText}`);
      }
    } catch (error) {
      console.error("Errore di rete:", error);
      alert(`Errore di connessione al server. Verifica che il server sia in esecuzione.`);
      setStatus("Errore di connessione");
    } finally {
      setIsLoading(false);
    }
  }

  function joinQueue() {
    if (!socket) {
      setStatus("Errore: Socket non disponibile");
      return;
    }
    
    if (!deck) {
      setStatus("Errore: Inserisci un deck valido");
      return;
    }
    
    setIsLoading(true);
    setStatus("Connessione in corso...");
    
    try {
      const s = socket ?? getSocket(token!);
      s.emit("join_queue", { deck });
    } catch (error) {
      console.error("Errore join queue:", error);
      setStatus("Errore nell'entrare in coda");
      setIsLoading(false);
    }
  }

  function logout() {
    if (socket) {
      disconnectSocket();
    }
    localStorage.removeItem("jwt");
    setToken(null);
    setStatus(null);
    setSocketConnected(false);
  }

  function resetAuth() {
    localStorage.removeItem("jwt");
    // forza ricarica della pagina per ripartire da zero
    window.location.reload();
  }

  return (
    <div className="w-full max-w-md mx-auto p-4 flex flex-col gap-6 bg-zinc-800 rounded-md">
      <h1 className="text-xl font-bold text-center">Lobby Online</h1>

      {!token ? (
        <>
          <Input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
          />
          <div className="flex gap-2">
            <Button 
              onClick={() => handleAuth("register")} 
              disabled={isLoading || !email || !password}
            >
              {isLoading ? 'Caricamento...' : 'Registrati'}
            </Button>
            <Button 
              onClick={() => handleAuth("login")} 
              disabled={isLoading || !email || !password}
            >
              {isLoading ? 'Caricamento...' : 'Login'}
            </Button>
          </div>
          {status && (
            <p className="text-center text-sm text-zinc-300">{status}</p>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Link YDKE</label>
            <Input
              placeholder="ydke://..."
              value={deck}
              onChange={(e) => setDeck(e.target.value)}
            />
            <span className={`text-xs ${deck ? 'text-green-400' : 'text-red-400'}`}>
              {deck ? '✓ Deck valido' : 'Inserisci un deck valido'}
            </span>
          </div>
          
          <Button 
            onClick={joinQueue} 
            disabled={isLoading || !socketConnected}
            className={!socketConnected ? 'opacity-50 cursor-not-allowed' : ''}
          >
            {isLoading ? 'Caricamento...' : 'Entra in coda 1v1'}
          </Button>
          
          <div className="flex items-center gap-2 justify-center">
            <div className={`w-3 h-3 rounded-full ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <p className="text-center text-sm text-zinc-300">
              {status || (socketConnected ? 'Connesso' : 'Non connesso')}
            </p>
          </div>
          
          {!socketConnected && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-center text-zinc-400">
                Se hai problemi di autenticazione, prova a resettare il token:
              </p>
              <Button 
                onClick={resetAuth}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Reset Autenticazione
              </Button>
            </div>
          )}
          
          <p className="text-xs text-center text-zinc-500">
            {socketConnected ? 
              'Server online. Pronto per giocare.' : 
              'Controlla che il server sia in esecuzione su http://localhost:4000'}
          </p>
          
          <Button 
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            Logout
          </Button>
        </>
      )}
    </div>
  );
}

const Button = twc.button`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-yellow-400 text-yellow-950 shadow hover:bg-yellow-400/90 h-9 px-4 py-2 w-full ${(props: any) => props.className ?? ''}`;

const Input = twc.input`flex h-9 w-full rounded-md border border-zinc-600 bg-transparent px-3 py-1 text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm`; 