import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

// Funzione helper per ottenere l'indirizzo del server basato sull'host corrente
function getServerUrl() {
  if (typeof window === 'undefined') return 'http://localhost:4000';
  
  const currentHost = window.location.hostname;
  // Se siamo su localhost, usiamo localhost anche per il server
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    return 'http://localhost:4000';
  }
  
  // Altrimenti usiamo lo stesso IP ma porta diversa
  return `http://${currentHost}:4000`;
}

export function getSocket(token?: string): Socket {
  if (socket && socket.connected) return socket;
  
  if (!token)
    throw new Error(
      "getSocket: nessun socket esistente e token non fornito; effettua login prima."
    );
  
  // Disconnetti eventuali socket esistenti per evitare connessioni duplicate
  if (socket) {
    socket.disconnect();
  }
  
  // Ottieni l'URL del server corretto
  const serverUrl = getServerUrl();
  console.log("Connessione al server:", serverUrl);
  
  // Crea una nuova connessione con timeout e eventi di debug
  socket = io(serverUrl, { 
    auth: { token },
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 10000
  });
  
  // Aggiungi gestori eventi per debug
  socket.on("connect_error", (err) => {
    console.error("Errore di connessione socket:", err.message);
    alert("Errore di connessione al server: " + err.message);
  });
  
  socket.on("error", (err) => {
    console.error("Errore socket:", err);
  });
  
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
} 