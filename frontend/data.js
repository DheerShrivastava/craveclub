const products=[
 [0,'Choco Chunk','Cookies',95,'1 cookie','Classic cookie loaded with chocolate chunks.',0,'#ffdf7e'],
 [1,'Cherry Vanilla','Cakes',850,'500 g','Vanilla sponge, piped cream and cherries.',1,'#ffacb5'],
 [3,'Fudge Brownie','Brownies',125,'1 piece','Rich, dense and irresistibly chocolatey.',2,'#ffb17f'],
 [4,'Pink Velvet','Cupcakes',110,'1 cupcake','Soft cupcake with a swirl of pink frosting.',3,'#d7df99'],
 [5,'Chocolate Truffle','Cakes',180,'1 slice','Chocolate cake layered with silky ganache.',4,'#d7df99'],
 [6,'Red Velvet Crinkle','Cookies',85,'1 cookie','Soft red velvet with a dusting of sugar.',5,'#ffdf7e'],
 [2,'Strawberry Shortcake','Cake Cups',195,'1 cup','Strawberries, vanilla cake and cream.',6,'#ffacb5'],
 [7,'Classic Tiramisu','Cake Cups',220,'1 cup','Coffee, cream and a dusting of cocoa.',7,'#ffb17f'],
 [8,'Cinnamon Roll','Rolls',145,'1 roll','Soft cinnamon swirls with vanilla icing.',8,'#ffdf7e']
].map(([id,name,type,price,size,description,tile,tint,image])=>({id,name,type,price,size,description,tile,tint,image})).sort((a,b)=>a.id-b.id)
const reviews=[
 ['The cookies were still a little warm when I picked them up. We finished half the box on the way home.','Ananya S.'],
 ['The cherry cake made my sister’s birthday. Light sponge, just enough cream, and every single cherry was claimed.','Riya M.'],
 ['I ordered the strawberry cups for brunch and everyone asked where I got them.','Meera K.']
]
export {products,reviews}
