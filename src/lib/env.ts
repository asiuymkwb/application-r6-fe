const backendUrlRaw = (import.meta.env.VITE_BACKEND_URL ?? "").toString().trim();

// Fallback semplice per evitare URL undefined quando .env è scritto male.
const backendUrl = backendUrlRaw.length > 0 ? backendUrlRaw : "http://localhost:8000";

const myEnv = {
  backendApiUrl: `${backendUrl}/api`,
  backendUrl,
};

export default myEnv;
