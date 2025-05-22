"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSocket } from "@/lib/socket";

// Componenti UI
const Button = ({
  onClick,
  disabled,
  className,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium 
      transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-100 
      disabled:pointer-events-none disabled:opacity-50 bg-yellow-400 text-yellow-950 shadow 
      hover:bg-yellow-400/90 h-9 px-4 py-2 w-full ${className || ""}`}
  >
    {children}
  </button>
);

const Input = ({
  type = "text",
  value,
  onChange,
  placeholder,
  disabled,
}: {
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
}) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    disabled={disabled}
    className="flex h-9 w-full rounded-md border border-zinc-600 bg-transparent px-3 py-1 text-white 
      shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium 
      placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-100 
      disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
  />
);

export function LoginForm() {
  const router = useRouter();
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [deck, setDeck] = useState("");
  
  // Verifica se c'è un token JWT salvato
  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);
  
  // Gestisce autenticazione (login o registrazione)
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
          setIsLoggedIn(true);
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
  
  // Gestisce l'entrata in coda
  function joinQueue() {
    if (!deck) {
      setStatus("Errore: Inserisci un deck valido");
      return;
    }
    
    setIsLoading(true);
    setStatus("Entrando in coda...");
    
    try {
      const token = localStorage.getItem("jwt");
      if (!token) {
        throw new Error("Token mancante");
      }
      
      const socket = getSocket(token);
      
      // Gestori eventi una tantum
      socket.once("connect", () => {
        socket.emit("join_queue", { deck });
      });
      
      socket.once("queue", (pkt) => {
        if (pkt.status === "waiting") {
          setStatus("In coda...");
        }
        if (pkt.status === "matched") {
          setStatus("Partita trovata! Reindirizzamento...");
          router.push(`/play/${pkt.roomId}`);
        }
      });
      
      socket.once("connect_error", (err) => {
        setStatus(`Errore di connessione: ${err.message}`);
        setIsLoading(false);
      });
    } catch (error) {
      console.error("Errore join queue:", error);
      setStatus(`Errore: ${error instanceof Error ? error.message : "sconosciuto"}`);
      setIsLoading(false);
    }
  }
  
  // Gestisce il logout
  function logout() {
    localStorage.removeItem("jwt");
    setIsLoggedIn(false);
    setStatus(null);
  }
  
  // Se l'utente è già loggato, mostra il form per entrare in coda
  if (isLoggedIn) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <label className="text-sm">Link YDKE Deck</label>
          <Input
            value={deck}
            onChange={(e) => setDeck(e.target.value)}
            placeholder="ydke://..."
            disabled={isLoading}
          />
        </div>
        
        <Button 
          onClick={joinQueue}
          disabled={isLoading || !deck}
        >
          {isLoading ? "Caricamento..." : "Entra in coda 1v1"}
        </Button>
        
        {status && (
          <p className="text-center text-sm text-zinc-300">{status}</p>
        )}
        
        <div className="flex gap-2">
          <Button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            Logout
          </Button>
          
          <Button
            onClick={() => {
              localStorage.removeItem("jwt");
              window.location.reload();
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Reset Auth
          </Button>
        </div>
      </div>
    );
  }
  
  // Altrimenti mostra il form di login/registrazione
  return (
    <div className="flex flex-col gap-3">
      <Input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        disabled={isLoading}
      />
      
      <Input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        disabled={isLoading}
      />
      
      <div className="flex gap-2">
        <Button
          onClick={() => handleAuth("register")}
          disabled={isLoading || !email || !password}
        >
          {isLoading ? "Caricamento..." : "Registrati"}
        </Button>
        
        <Button
          onClick={() => handleAuth("login")}
          disabled={isLoading || !email || !password}
        >
          {isLoading ? "Caricamento..." : "Login"}
        </Button>
      </div>
      
      {status && (
        <p className="text-center text-sm text-zinc-300">{status}</p>
      )}
    </div>
  );
} 