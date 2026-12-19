// PROTOTYPE SAMPLE DATA - fictional products and sellers, not real listings.
const P=(id,name,category,price,stock,seller,emoji,hue,rating,desc,tag)=>({id,name,category,price,stock,sellerId:seller,emoji,hue,rating,desc,tag,sample:true,status:'active',createdAt:Date.now()-id.length*1e8})
export const CATEGORIES=['Phones','Fashion','Home','Beauty','Electronics','Groceries']
export const SEED={
 users:[{id:'s1',name:'Lagos Tech Hub',email:'sample1@nexora.demo',roles:['seller'],shop:{name:'Lagos Tech Hub',city:'Lagos'},sample:true},{id:'s2',name:'Adire Studio',email:'sample2@nexora.demo',roles:['seller'],shop:{name:'Adire Studio',city:'Abeokuta'},sample:true}],
 products:[P('p1','Sample Smartphone 128GB','Phones',185000,12,'s1','📱',235,4.6,'Sample listing. 6.5" display, dual SIM, 5000mAh battery.','Popular'),
 P('p2','Sample Wireless Earbuds','Electronics',24500,40,'s1','🎧',260,4.3,'Sample listing. 24-hour battery with charging case.','Offer'),
 P('p3','Hand-dyed Adire Fabric (6 yards)','Fashion',32000,18,'s2','🧵',275,4.8,'Sample listing. Indigo adire, hand-dyed in small batches.','Featured'),
 P('p4','Sample Ankara Shirt','Fashion',15500,25,'s2','👕',215,4.4,'Sample listing. Tailored fit cotton shirt.','New'),
 P('p5','Sample Standing Fan','Home',38000,9,'s1','🌀',225,4.1,'Sample listing. 3-speed oscillating fan.','Popular'),
 P('p6','Sample Shea Body Butter','Beauty',6500,60,'s2','🧴',285,4.7,'Sample listing. Unrefined shea, 250g.','Offer'),
 P('p7','Sample Laptop 14"','Electronics',420000,5,'s1','💻',240,4.5,'Sample listing. 16GB RAM, 512GB SSD.','Featured'),
 P('p8','Sample Rice 50kg','Groceries',78000,30,'s2','🍚',250,4.2,'Sample listing. Long-grain parboiled rice.','New')],
 orders:[],reviews:[{id:'r1',productId:'p1',user:'Sample buyer',rating:5,text:'Sample review for the prototype.'}],reports:[],favs:{},carts:{},session:null}
