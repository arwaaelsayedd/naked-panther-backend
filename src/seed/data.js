// Sample content for a new store. Change it here, or later from the admin dashboard.
const myCategories=[
    {name:'Men',image:'cat-men.webp',subCategories:['T-shirts','Shirts','Jackets','Trousers']},
    {name:'Women',image:'cat-women.webp',subCategories:['Dresses','Tops','Coats','Skirts and trousers']}
];

// [name, category, subcategory, price, stock, season, newArrival, bestSeller, description]. The image has the same name as the slug.
const myProducts=[
    ['Night Run Tee','Men','T-shirts',450,40,'all',false,true,'A heavy cotton tee with a straight cut. It keeps its shape after many washes.'],
    ['Harbour Stripe Tee','Men','T-shirts',480,25,'summer',true,false,'Soft cotton with navy stripes. Light enough for hot days by the sea.'],
    ['Den Hoodie','Men','T-shirts',950,18,'winter',true,true,'Thick brushed fleece with a deep hood and a front pocket that holds both hands.'],
    ['Soft Linen Shirt','Men','Shirts',890,22,'summer',false,true,'Washed linen that breathes well. Wear it open over a tee or buttoned up.'],
    ['Rosewood Check Shirt','Men','Shirts',820,3,'winter',false,false,'Brushed flannel in a rosewood check. Warm, but not heavy.'],
    ['Shadow Bomber','Men','Jackets',2400,12,'winter',true,true,'A quiet bomber with a matte shell, a warm lining and two side pockets.'],
    ['Moss Field Jacket','Men','Jackets',2150,9,'all',false,false,'Strong cotton canvas in moss green. Good for wind and light rain.'],
    ['Long Wool Coat','Men','Jackets',3900,6,'winter',false,false,'A long double-breasted coat in a warm wool mix. It falls just above the knee.'],
    ['Easy Pleat Trousers','Men','Trousers',1150,20,'all',true,false,'Relaxed at the hip and narrow at the ankle, with one soft pleat on each side.'],
    ['Sand Summer Shorts','Men','Trousers',620,30,'summer',false,true,'Cotton twill shorts with a drawstring. They end just above the knee.'],
    ['Ghost Spot Slip Dress','Women','Dresses',1850,14,'summer',true,true,'A bias-cut slip dress with panther spots that show when the light moves.'],
    ['Evening Bias Dress','Women','Dresses',2300,8,'all',false,true,'A deep red dress with a fitted top and a full skirt. Made for long evenings.'],
    ['Lilac Day Dress','Women','Dresses',1650,0,'summer',false,false,'A light cotton dress in lilac with wide straps and side pockets.'],
    ['Ribbed Knit Top','Women','Tops',780,26,'winter',true,false,'Fine ribbed knit that sits close to the body. Easy to wear under a blazer.'],
    ['Cloud Cotton Tee','Women','Tops',420,45,'all',false,true,'A soft white tee with a relaxed cut. The one you will reach for every week.'],
    ['Winter Cable Knit','Women','Tops',1250,11,'winter',false,false,'A thick cable knit in warm ivory with ribbed cuffs.'],
    ['Camel Wrap Coat','Women','Coats',4200,5,'winter',true,true,'A double-breasted camel coat with wide lapels and deep pockets.'],
    ['Plum City Blazer','Women','Coats',2650,10,'all',true,false,'A sharp plum blazer with a soft shoulder. It works with jeans and with a dress.'],
    ['Midnight Pleated Skirt','Women','Skirts and trousers',1100,16,'all',false,false,'Midnight blue pleats that move as you walk. Elastic at the back.'],
    ['Ivory Wide Trousers','Women','Skirts and trousers',1280,2,'summer',true,false,'High waist, wide leg and a fabric that falls straight.']
];

const myFaqs=[
    ['How do I pay?','You pay in cash when the order arrives.'],
    ['Can I cancel my order?','Yes, while the order is still pending. Open your profile, find the order and press Cancel order.'],
    ['Why did a price in my cart change?','The cart always shows the price of today. If a price changed after you added the product, we show both prices and ask you before you order.'],
    ['Do I need an account to shop?','You can fill your cart without one. You need an account to place the order, and your cart will be waiting after you log in.'],
    ['When will my review show?','We read every review first. It shows on the product page after we accept it.']
];

const myPages=[
    ['terms-and-conditions','Terms and conditions','This is sample text. Replace it with your own terms before you open the store.\n\n## Orders\nAn order is confirmed when we start to prepare it. We may reject an order if a product is no longer available.\n\n## Prices\nYou pay the price that shows at checkout. Later price changes do not touch orders you already placed.\n\n## Cancelling\nYou can cancel an order yourself while it is pending.'],
    ['privacy','Privacy','This is sample text. Replace it with your own privacy policy before you open the store.\n\n## What we save\nWe save your name, email, addresses and orders, so we can deliver what you buy.\n\n## Passwords\nYour password is saved in a hashed form. Nobody in our team can read it.'],
    ['copyrights','Copyrights','This is sample text. Replace it with your own text before you open the store.\n\n## Our content\nThe name, the texts and the pictures on this website belong to Naked Panther.']
];

const myHome={
    tag:'See what is new',
    title:'The spots only show in the light',
    subtitle:'A black panther still has its pattern, you just have to look closely. We make clothes the same way: quiet at first, with details that reward you.'
};

const myAbout={
    title:'Clothes that stay quiet',
    description:'Naked Panther makes men\'s and women\'s clothes with no logos on the outside.\n\nWe start with the fabric, cut it simply and put the interesting part where only you will notice it: a lining, a pocket, a pattern that shows when you move.\n\nEvery piece has a season, so you know when it will feel right.',
    stats:[{label:'Pieces in the store',value:'20'},{label:'Seasons we design for',value:'2'},{label:'Logos on the outside',value:'0'}]
};

const mySocialLinks=[
    {platform:'instagram',url:'https://www.instagram.com/',isActive:true},
    {platform:'facebook',url:'https://www.facebook.com/',isActive:true},
    {platform:'tiktok',url:'https://www.tiktok.com/',isActive:false}
];

module.exports={myCategories,myProducts,myFaqs,myPages,myHome,myAbout,mySocialLinks};
