import {existsSync} from 'node:fs'
import sharp from 'sharp'
for(const name of ['bakes','scrapbook','hero','products','mascot']){
 // Use the committed WebP when the original artwork is local only.
 if(!existsSync(name+'.png') && existsSync(name+'.webp'))continue
 const input=sharp(name+'.png')
 if(name==='mascot')input.resize(380)
 await input.webp({quality:['bakes','scrapbook'].includes(name)?83:86}).toFile(name+'.webp')
}

await sharp(existsSync('hero.png')?'hero.png':'hero.webp').resize(840).webp({quality:80}).toFile('hero-small.webp')
