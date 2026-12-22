// The private key never leaves the browser. Only a short-lived signed claim is sent.
export async function sign(key: string, now = Date.now()) {
  const k = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(atob(key.trim()), (c) => c.charCodeAt(0)),
    { name: 'Ed25519' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign(
    'Ed25519',
    k,
    new TextEncoder().encode('deutsch-session-v1:' + now),
  )
  return now + '.' + btoa(String.fromCharCode(...new Uint8Array(sig)))
}
