import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import authRoutes from "./auth/routes";
import { verifyJWT } from "./auth/jwt";
import { Lobby } from "./lobby";
import cors from "cors";

dotenv.config();

// Aggiungi tutti gli indirizzi validi per accedere all'applicazione
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://192.168.1.190:3000"
];

const app = express();
app.use(express.json());
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use("/api", authRoutes);

const server = http.createServer(app);
const io = new Server(server, { 
  cors: { 
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  } 
});

const lobby = new Lobby(io);

// Middleware di autenticazione per i socket
io.use((socket, next) => {
  try {
    const { token } = socket.handshake.auth as { token?: string };
    
    if (!token) {
      console.error("Socket connection attempted without token");
      return next(new Error("Token mancante"));
    }
    
    console.log("Token ricevuto:", token.substring(0, 10) + "..." + (token.length > 20 ? token.substring(token.length - 10) : ""));
    
    const user = verifyJWT(token);
    console.log(`Socket autenticato: ${user.email}`);
    (socket as any).user = user;
    next();
  } catch (e: any) {
    console.error("Socket auth error:", e.message);
    next(new Error("Autenticazione fallita"));
  }
});

io.on("connection", (socket) => {
  console.log(`Nuova connessione socket: ${socket.id}`);
  
  socket.on("disconnect", (reason) => {
    console.log(`Socket disconnesso ${socket.id}: ${reason}`);
  });
  
  socket.on("error", (err) => {
    console.error(`Socket error ${socket.id}:`, err);
  });
  
  lobby.handleConnection(socket);
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`WS+HTTP listening on ${PORT}`);
  console.log(`CORS configurato per:`, allowedOrigins.join(", "));
}); 