import {randomBytes,scryptSync} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const secret=randomBytes(18).toString('base64url'),salt=randomBytes(16).toString('hex')
writeFileSync('.env','ADMIN_USER=owner\nADMIN_HASH='+salt+':'+scryptSync(secret,salt,64).toString('hex')+'\n',{flag:'wx',mode:0o600})
writeFileSync('credentials.local','Username: owner\nPassword: '+secret+'\n',{flag:'wx',mode:0o600})
