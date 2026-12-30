// Structured security event logger (JSON lines, never logs secrets/tokens/passwords)
export function logSecurityEvent(event, details = {}) {
  const safe = {}
  for (const [k, v] of Object.entries(details)) {
    if (/password|secret|token|authorization|cookie|key/i.test(k)) continue
    safe[k] = v
  }
  const entry = {
    ts: new Date().toISOString(),
    type: 'SECURITY_EVENT',
    event,
    ...safe,
  }
  console.warn(JSON.stringify(entry))
}
