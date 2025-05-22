export function uuid(): string {
  if (typeof globalThis !== "undefined") {
    const g: any = globalThis as any;
    if (g.crypto && typeof g.crypto.randomUUID === "function") {
      return g.crypto.randomUUID();
    }
    if (g.crypto && typeof g.crypto.getRandomValues === "function") {
      // Polyfill RFC 4122 v4 using getRandomValues
      // https://stackoverflow.com/a/2117523/979492
      return ([1e7] as any + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c: any) => (
        (c ^ (g.crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
      ));
    }
  }
  // Fallback pseudo-random (not cryptographically secure)
  return (
    Math.random().toString(16).slice(2) +
    Date.now().toString(16) +
    Math.random().toString(16).slice(2)
  ).slice(0, 32);
} 