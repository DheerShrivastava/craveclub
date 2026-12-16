const products=[
 ['Choco Chunk','Cookies',95,'1 cookie'],
 ['Cherry Vanilla','Cakes',850,'500 g'],
 ['Strawberry Shortcake','Cake Cups',195,'1 cup'],
 ['Fudge Brownie','Brownies',125,'1 piece'],
 ['Pink Velvet','Cupcakes',110,'1 cupcake'],
 ['Chocolate Truffle','Cakes',180,'1 slice'],
 ['Red Velvet Crinkle','Cookies',85,'1 cookie'],
 ['Classic Tiramisu','Cake Cups',220,'1 cup'],
 ['Cinnamon Roll','Rolls',145,'1 roll']
].map(([name,type,price,size],id)=>({name,type,price,size,id}))
const reviews=[
 ['The cookies were still a little warm when I picked them up. We finished half the box on the way home.','Ananya S.'],
 ['The cherry cake made my sister’s birthday. Light sponge, just enough cream, and every single cherry was claimed.','Riya M.'],
 ['I ordered the strawberry cups for brunch and everyone asked where I got them.','Meera K.']
]
export {products,reviews}
