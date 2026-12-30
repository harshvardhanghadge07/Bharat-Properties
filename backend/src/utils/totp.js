import crypto from 'crypto'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function generateBase32Secret(byteLength = 20) {
  const bytes = crypto.randomBytes(byteLength)
  let bits = 0
  let value = 0
  let output = ''
  for (const byte of bytes) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  return output
}

function decodeBase32(input = '') {
  const clean = String(input).toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const out = []
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

function hotp(secretBase32, counter) {
  const key = decodeBase32(secretBase32)
  const buf = Buffer.alloc(8)
  buf.writeBigUInt64BE(BigInt(counter))
  const hmac = crypto.createHmac('sha1', key).update(buf).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  return String(code % 1_000_000).padStart(6, '0')
}

export function verifyTotp(secretBase32, token, window = 1, stepSeconds = 30) {
  if (!secretBase32 || !/^\d{6}$/.test(String(token || '').trim())) return false
  const candidate = String(token).trim()
  const counter = Math.floor(Date.now() / 1000 / stepSeconds)
  for (let delta = -window; delta <= window; delta += 1) {
    const expected = hotp(secretBase32, counter + delta)
    if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(candidate))) {
      return true
    }
  }
  return false
}

export function buildOtpAuthUri({ secret, accountName, issuer = 'Bharat Properties' }) {
  const label = encodeURIComponent(`${issuer}:${accountName}`)
  const encIssuer = encodeURIComponent(issuer)
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encIssuer}&algorithm=SHA1&digits=6&period=30`
}
