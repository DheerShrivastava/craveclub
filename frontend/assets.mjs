import sharp from 'sharp'
for(const name of ['bakes','scrapbook'])await sharp(name+'.png').webp({quality:83}).toFile(name+'.webp')
