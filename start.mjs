import {preview} from './frontend/node_modules/vite/dist/node/index.js'
import {fileURLToPath} from 'node:url'
import {existsSync} from 'node:fs'
process.chdir(fileURLToPath(new URL('./backend/',import.meta.url)))
if(!existsSync('.env'))await import('./backend/setup.mjs')
process.loadEnvFile('.env')
const port=Number(process.env.PREVIEW_PORT||5180)
process.env.PORT=process.env.PREVIEW_API_PORT||'3052'
process.env.FRONTEND_ORIGIN='http://127.0.0.1:'+port
await import('./backend/server.mjs')
const web=await preview({root:'../frontend',configFile:false,preview:{port,strictPort:true,host:'127.0.0.1',proxy:{'/api':'http://127.0.0.1:'+process.env.PORT}}})
web.printUrls()
console.log('Health check', (await fetch(process.env.FRONTEND_ORIGIN+'/api/health')).status)
