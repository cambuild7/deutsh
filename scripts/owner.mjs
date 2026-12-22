import { generateKeyPairSync } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const { privateKey, publicKey } = generateKeyPairSync('ed25519')
writeFileSync(
  '../Deutsch-login.txt',
  privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64') + '\n',
  { mode: 0o600, flag: 'wx' },
)
writeFileSync('lib/owner.json', JSON.stringify(publicKey.export({ format: 'jwk' })) + '\n')
