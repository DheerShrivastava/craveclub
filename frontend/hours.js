export function accepting(time=Date.now()){
 const hour=new Date(time+330*60000).getUTCHours()
 return hour>=10&&hour<20
}
