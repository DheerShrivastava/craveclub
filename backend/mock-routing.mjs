// Isolated test backend only. Never submit customer data to a routing service in tests.
process.env.GEOAPIFY_API_KEY='mock'
const local=global.fetch
global.fetch=(url,...args)=>{
 if(!String(url).startsWith('https://api.geoapify.com/'))return local(url,...args)
 const properties=url.includes('geocode')?{lat:19.186,lon:72.846,result_type:'street',postcode:'400064',formatted:'Test lane'}:{distance:5200}
 return Response.json({features:[{properties}]})
}
