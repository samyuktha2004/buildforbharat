// Site storage throws when the browser blocks it (cookies off) or it is full.
// Reads then give null and writes last this visit only: a blank page is worse than a forgotten setting.
export const local = {
  get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* blocked or full */ } },
  remove: (k: string) => { try { localStorage.removeItem(k) } catch { /* blocked */ } },
}
