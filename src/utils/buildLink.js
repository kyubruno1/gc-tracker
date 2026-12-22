export function buildLink(code, location) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const base = local ? 'https://kyubruno1.github.io/gc-tracker/' : location.origin + location.pathname;
  return base + '#build=' + code;
}

export function readBuildHash(hash) {
  if (!hash.startsWith('#build=')) return null;
  const code = hash.slice(7);
  if (code.length > 32000 || !/^GCB3:[a-zA-Z0-9_-]+$/.test(code)) throw new Error('Link de build inválido.');
  return code;
}
