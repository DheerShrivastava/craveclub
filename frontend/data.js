// CraveClub menu, instagram.com/p/DfHDAl-DZeL/ — IDs persist in saved carts.
const menu=[
 [9,'Nutella Deep Dish Cookie','Cookies',250,'2 × 100 g','A gooey Nutella centre.',0],
 [10,'Kinder Bueno Deep Dish Cookie','Cookies',299,'2 × 100 g','Kinder cream and milk chocolate.',0],
 [11,'Biscoff White Chocolate Deep Dish Cookie','Cookies',299,'2 × 100 g','Biscoff and white chocolate filling.',0],
 [12,'Espresso Cream Cookie','Cookies',299,'3 × 70 g','',0],
 [13,'Dark Chocolate Brownies · Box of 4','Brownies',499,'325 g','55% dark couverture and chocolate chunks.',3],
 [14,'Dark Chocolate Brownies · Box of 9','Brownies',999,'650 g','55% dark couverture and chocolate chunks.',3],
 [15,'Assorted Brownies · Box of 4','Brownies',599,'375 g','Biscoff, Kinder Bueno and Nutella.',3],
 [16,'Assorted Brownies · Box of 9','Brownies',1199,'750 g','Biscoff, Kinder Bueno and Nutella.',3],
 [17,'Kinder Bueno Cookie Tin','Cookie Tins',1299,'500 g','Kinder cream, milk chocolate and Schoko-Bons.',0],
 [18,'Nutella Sea Salt Cookie Tin','Cookie Tins',799,'400 g','Nutella filling and sea salt.',0],
 [19,'Triple Chocolate Cookie Tin','Cookie Tins',999,'500 g','Dark cookie with milk and white chocolate.',0],
 [20,'Biscoff White Chocolate Cookie Tin','Cookie Tins',1199,'500 g','Biscoff spread and white chocolate.',0],
 ...[[21,'250 g',350],[22,'500 g',699],[23,'1 kg',1199]].map(([id,size,price])=>
   [id,'Chocolate Chip Butter Cake · '+size,'Butter Cake',price,size,'Belgian milk and dark chocolate chips.',0])
].map(([id,name,type,price,size,description,previewTile])=>({id,name,type,price,size,description,previewTile}))
const cakePhotos=['butter','batter','chips']
const photos={9:['nutella'],15:['assorted'],16:['assorted'],18:['sea-salt'],19:['triple'],21:cakePhotos,22:cakePhotos,23:cakePhotos}
const products=menu.map(p=>({...p,images:photos[p.id]?.map(name=>'/products/'+name+'.webp')}))
const reviews=[
 ['The cookies were still a little warm when I picked them up. We finished half the box on the way home.','Ananya S.'],
 ['The cherry cake made my sister’s birthday. Light sponge, just enough cream, and every single cherry was claimed.','Riya M.'],
 ['I ordered the strawberry cups for brunch and everyone asked where I got them.','Meera K.']
]
export {products,reviews}
