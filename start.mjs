import {preview} from './frontend/node_modules/vite/dist/node/index.js'
import {fileURLToPath} from 'node:url'
import {existsSync} from 'node:fs'
process.chdir(fileURLToPath(new URL('./backend/',import.meta.url)))
if(!existsSync('.env'))await import('./backend/setup.mjs')
process.loadEnvFile('.env')
process.env.PORT='3051'
process.env.FRONTEND_ORIGIN='http://localhost:5180'
await import('./backend/server.mjs')
const web=await preview({root:'../frontend',configFile:false,preview:{port:5180,strictPort:true,host:'localhost',proxy:{'/api':'http://127.0.0.1:3051'}}})
web.printUrls()
console.log('Health check', (await fetch('http://localhost:5180/api/health')).status)
