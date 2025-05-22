import jwt from "jsonwebtoken";

// Usa un secret fisso per lo sviluppo - NON USARE IN PRODUZIONE
const SECRET = "ygo-simulator-secret-key-for-jwt-tokens";

export function signJWT(payload: object) {
  return jwt.sign(payload, SECRET, { expiresIn: "30d" }); // aumentato a 30 giorni per testing
}

export function verifyJWT(token: string) {
  try {
    const decoded = jwt.verify(token, SECRET) as any;
    console.log("Token verificato con successo:", decoded.email);
    return decoded;
  } catch (error: any) {
    console.error("Errore verifica JWT:", error.message);
    
    if (error.name === "TokenExpiredError") {
      throw new Error("Token scaduto");
    } else if (error.name === "JsonWebTokenError") {
      throw new Error("Token non valido");
    }
    
    throw error;
  }
} 