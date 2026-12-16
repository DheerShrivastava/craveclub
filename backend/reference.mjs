import {randomInt} from 'node:crypto'
export function reference(o){
 const digits=randomInt(100).toString().padStart(2,'0')
 const letter=String.fromCharCode(97+randomInt(26))
 return digits+letter+o.name.toLowerCase().replace(/[^\p{L}\p{M}0-9]/gu,'')+o.phone.slice(-4)
}
