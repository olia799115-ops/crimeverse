export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const img = (p: string) => `${BASE}/img/${p}`;
