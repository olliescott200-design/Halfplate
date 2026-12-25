// Halfplate listings — REAL venues, built from menus and guides.
// Only facts stated in the linked source are included. Anything unknown is left null
// and the site shows it as "to confirm". No ratings yet: those come from diners.
//
// Venue fields
//   id, name, suburb, street (null if not confirmed), cuisine, photoKey
//   lat, lng            approximate (suburb-level) unless noted; used only for the map
//   features            { half, lunch, each, deal }  true only if the source says so
//   tip                 written from the source's facts
//   meals: [{ name, note, price (null = to confirm), full (full-size price or null), when (null = any time) }]
//   source: { label, url, checked }   where the facts came from and when we checked

const SUBURBS = ["Melbourne CBD","North Melbourne","West Melbourne","Carlton","Fitzroy","Brunswick East","Richmond","South Melbourne","St Kilda","Footscray","Altona","Balwyn","Truganina"];

const VENUES = [
 { id:"town-hall-hotel-north-melbourne", name:"Town Hall Hotel", suburb:"North Melbourne", street:"33 Errol St", cuisine:"Pub", photoKey:"pub",
   lat:-37.8031, lng:144.9493, features:{ half:true, each:true },
   tip:"Half serves of the pub classics are printed right on the menu, about $6 under the full plate. Tacos are $8 each, so two make a small meal.",
   meals:[
     { name:"Half chicken parma", note:"Half serve", price:23, full:29 },
     { name:"Half chicken schnitzel", note:"Half serve", price:22, full:28 },
     { name:"Half fish and chips", note:"Half serve", price:22, full:28 },
     { name:"Half bangers and mash", note:"Half serve", price:22, full:28 },
     { name:"Half nachos", note:"Half serve, vegetarian, gluten-free", price:16, full:21 },
     { name:"Taco", note:"Each, on corn tortilla", price:8, full:null } ],
   source:{ label:"Town Hall Hotel menu", url:"https://townienorthmelb.com/", checked:"30 Nov 2026" } },

 { id:"curry-vault", name:"Curry Vault", suburb:"Melbourne CBD", street:"18–20 Bank Pl", cuisine:"Indian", photoKey:"indian",
   lat:-37.8160, lng:144.9590, features:{ half:true, each:true },
   tip:"Get the half tandoori chicken instead of the full, or six momos instead of ten.",
   meals:[
     { name:"Tandoori chicken", note:"Half", price:16.90, full:28.90 },
     { name:"Chicken momo", note:"6 pieces", price:13.90, full:22.90 },
     { name:"Vegetable samosa", note:"2 pieces", price:11.90, full:null, side:true } ],
   source:{ label:"Curry Vault menu", url:"https://curryvault.com.au/", checked:"30 Nov 2026" } },

 { id:"saigon-square", name:"Saigon Square", suburb:"Melbourne CBD", street:"Basement, 111 Lonsdale St", cuisine:"Vietnamese", photoKey:"pho",
   lat:-37.8115, lng:144.9680, features:{ half:true },
   tip:"There's a small pho on the menu. Ask for it by name.",
   meals:[ { name:"Pho", note:"Small bowl", price:10.99, full:null } ],
   source:{ label:"Urban List, best pho in Melbourne (Apr 2026)", url:"https://www.theurbanlist.com/melbourne/a-list/melbournes-best-pho", checked:"30 Nov 2026" } },

 { id:"gertrude-hotel", name:"Gertrude Hotel", suburb:"Fitzroy", street:"148 Gertrude St", cuisine:"Pub", photoKey:"pubroom",
   lat:-37.8060, lng:144.9800, features:{ half:true, lunch:true, deal:true },
   tip:"The workers' lunch includes a half chicken parma with fries. Thursday and Friday lunch only.",
   meals:[ { name:"Half chicken parma with fries", note:"Workers' lunch", price:21, full:null, when:"Thu–Fri, 12–3pm" } ],
   source:{ label:"Eat Drink Cheap, Fitzroy lunch specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/lunch-specials-fitzroy", checked:"30 Nov 2026" } },

 { id:"the-clyde-hotel", name:"The Clyde Hotel", suburb:"Carlton", street:null, cuisine:"Pub", photoKey:"pub",
   lat:-37.7960, lng:144.9660, features:{ half:true },
   tip:"Time Out says the parma comes in a half serve if you ask. Price not published.",
   meals:[ { name:"Half chicken parma", note:"Half serve on request", price:null, full:null } ],
   source:{ label:"Time Out, best parmas in Melbourne (Jun 2024)", url:"https://www.timeout.com/melbourne/restaurants/the-best-parmas-in-melbourne", checked:"30 Nov 2026" } },

 { id:"easeys-limerick-castle", name:"Easeys at the Limerick Castle", suburb:"North Melbourne", street:"Errol St", cuisine:"Burgers", photoKey:"pub",
   lat:-37.8015, lng:144.9488, features:{},
   tip:"A single cheeseburger is a proper small meal here. Easeys trades Wednesday to Monday.",
   meals:[ { name:"Single cheeseburger", note:"One patty", price:16, full:null, when:"Wed–Mon" } ],
   source:{ label:"Time Out, cheap pub meals (Nov 2026)", url:"https://www.timeout.com/melbourne/news/these-spots-serve-some-of-melbournes-cheapest-meals-all-under-25-daily-112826", checked:"30 Nov 2026" } },

 { id:"altona-sports-club", name:"Altona Sports Club", suburb:"Altona", street:null, cuisine:"Club bistro", photoKey:"pubroom",
   lat:-37.8680, lng:144.8300, features:{ half:true },
   tip:"Order the schnitzel from the bar menu, not the bistro. Time Out says the bar meals run a touch smaller.",
   meals:[ { name:"Chicken schnitzel", note:"Bar menu, smaller than the bistro serve", price:20, full:null } ],
   source:{ label:"Time Out, cheap pub meals (Nov 2026)", url:"https://www.timeout.com/melbourne/news/these-spots-serve-some-of-melbournes-cheapest-meals-all-under-25-daily-112826", checked:"30 Nov 2026" } },

 { id:"grosvenor-hotel-st-kilda", name:"Grosvenor Hotel", suburb:"St Kilda", street:null, cuisine:"Pub", photoKey:"pub",
   lat:-37.8650, lng:144.9850, features:{ lunch:true, deal:true },
   tip:"The margherita is $18 on the weekday workers' lunch menu, against $25 otherwise.",
   meals:[ { name:"Margherita pizza", note:"Workers' lunch menu", price:18, full:25, when:"Weekday lunch" } ],
   source:{ label:"Time Out, cheap pub meals (Nov 2026)", url:"https://www.timeout.com/melbourne/news/these-spots-serve-some-of-melbournes-cheapest-meals-all-under-25-daily-112826", checked:"30 Nov 2026" } },

 { id:"pho-hung-vuong-saigon", name:"Pho Hung Vuong Saigon", suburb:"Footscray", street:"128 Hopkins St", cuisine:"Vietnamese", photoKey:"pho",
   lat:-37.8002, lng:144.8995, features:{ half:true },
   tip:"Pho comes in small, medium and large. Go small.",
   meals:[ { name:"Pho", note:"Small bowl (also medium, large)", price:null, full:null } ],
   source:{ label:"Urban List, best pho in Melbourne (Apr 2026)", url:"https://www.theurbanlist.com/melbourne/a-list/melbournes-best-pho", checked:"30 Nov 2026" } },

 { id:"super-bowl-pho", name:"Super Bowl Pho & Bun Bo Hue", suburb:"Richmond", street:"Victoria St", cuisine:"Vietnamese", photoKey:"pho",
   lat:-37.8110, lng:145.0010, features:{ half:true },
   tip:"Despite the name, bowls start at small and go up to the 'super bowl'.",
   meals:[ { name:"Pho", note:"Small bowl", price:null, full:null } ],
   source:{ label:"The World Loves Melbourne, best pho (updated Jun 2026)", url:"https://www.theworldlovesmelbourne.com/top-10-lists/570-best-pho-in-melbourne.html", checked:"30 Nov 2026" } },

 { id:"gopals", name:"Gopal's", suburb:"Melbourne CBD", street:"139 Swanston St", cuisine:"Indian vegetarian", photoKey:"indian",
   lat:-37.8150, lng:144.9665, features:{ each:true },
   tip:"There's a 'Not So Hungry' option on the menu, plus samosas sold singly.",
   meals:[
     { name:"Not So Hungry meal", note:"Smaller meal option (size not stated)", price:10, full:null },
     { name:"Samosa", note:"Each", price:3.50, full:null, side:true } ],
   source:{ label:"MELBZ, CBD cheap eats (prices as printed 4 Oct 2026)", url:"https://melbz.com.au/melbourne-cbd/cheap-eats-v2/", checked:"30 Nov 2026" } },

 { id:"jai-ho-richmond", name:"Jai Ho", suburb:"Richmond", street:null, cuisine:"Indian", photoKey:"indian",
   lat:-37.8190, lng:144.9980, features:{ half:true, each:true },
   tip:"Half tandoori chicken is four pieces for $15. Lamb cutlets come as two pieces too.",
   meals:[
     { name:"Tandoori chicken", note:"Half, 4 pieces", price:15, full:30 },
     { name:"Kashmiri lamb cutlets", note:"2 pieces", price:18, full:36 } ],
   source:{ label:"Jai Ho Richmond menu", url:"https://jaihoindianrestaurant.com.au/richmond/menu/", checked:"30 Nov 2026" } },

 { id:"namaste-melbourne", name:"Namaste Melbourne", suburb:"Truganina", street:"2 Corundum Lane", cuisine:"Indian", photoKey:"indian",
   lat:-37.8160, lng:144.7400, features:{ half:true },
   tip:"Tandoori chicken and the tandoori mix platter both come as halves.",
   meals:[
     { name:"Tandoori chicken", note:"Half", price:14.98, full:25.98 },
     { name:"Tandoori mix platter", note:"Half", price:18.99, full:32.98 } ],
   source:{ label:"Namaste Melbourne menu", url:"https://namastemelbourne.com.au/menu", checked:"30 Nov 2026" } },

 { id:"le-taj", name:"Le Taj", suburb:"West Melbourne", street:"70–74 Rosslyn St", cuisine:"Indian", photoKey:"indian",
   lat:-37.8065, lng:144.9470, features:{ half:true, lunch:true },
   tip:"Tandoori chicken comes as a half (four pieces) and rice comes small. Thali is lunch-only.",
   meals:[
     { name:"Tandoori chicken", note:"Half, 4 pieces", price:null, full:null },
     { name:"Saffron basmati rice", note:"Small", price:null, full:null },
     { name:"Thali", note:"Lunch only", price:null, full:null, when:"Thu–Fri, 12–2pm" } ],
   source:{ label:"Le Taj menu", url:"https://letaj.com.au/menu/", checked:"30 Nov 2026" } },

 { id:"avatar-indian-cuisine", name:"Avatar Indian Cuisine", suburb:"Balwyn", street:"291 Whitehorse Rd", cuisine:"Indian", photoKey:"indian",
   lat:-37.8125, lng:145.0820, features:{ half:true },
   tip:"Tandoori chicken comes half or full. Prices are on their online ordering page.",
   meals:[ { name:"Tandoori chicken", note:"Half", price:null, full:null } ],
   source:{ label:"Avatar Indian Cuisine menu", url:"https://avatarindiancuisine.com.au/menu", checked:"30 Nov 2026" } },

 { id:"taquito-carlton", name:"Taquito", suburb:"Carlton", street:"350 Drummond St", cuisine:"Mexican", photoKey:"tacos",
   lat:-37.7955, lng:144.9705, features:{ each:true, deal:true },
   tip:"$5 tacos all day Monday. Order two and stop there.",
   meals:[ { name:"Tacos", note:"$5 tacos (Monday special)", price:5, full:null, when:"Mon, 12–9pm" } ],
   source:{ label:"Eat Drink Cheap, taco specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/tacos-specials-brunswick", checked:"30 Nov 2026" } },

 { id:"oxford-scholar-hotel", name:"The Oxford Scholar Hotel", suburb:"Melbourne CBD", street:"427 Swanston St", cuisine:"Pub", photoKey:"tacos",
   lat:-37.8080, lng:144.9640, features:{ each:true, deal:true },
   tip:"Friday nights, tacos are $6 each. Mix and match from six kinds.",
   meals:[ { name:"Tacos", note:"Each, mix and match", price:6, full:null, when:"Fri, 4–9pm" } ],
   source:{ label:"Eat Drink Cheap, CBD taco specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/tacos-specials-melbourne+cbd", checked:"30 Nov 2026" } },

 { id:"mesa-verde", name:"Mesa Verde", suburb:"Melbourne CBD", street:"Level 6, 252 Swanston St", cuisine:"Mexican", photoKey:"tacos",
   lat:-37.8118, lng:144.9648, features:{ each:true, deal:true },
   tip:"Tuesday evenings, select tacos are $5 each.",
   meals:[ { name:"Select tacos", note:"Each", price:5, full:null, when:"Tue, 4–9pm" } ],
   source:{ label:"Eat Drink Cheap, CBD taco specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/tacos-specials-melbourne+cbd", checked:"30 Nov 2026" } },

 { id:"transport-public-bar", name:"Transport Public Bar", suburb:"Melbourne CBD", street:"Federation Square", cuisine:"Bar", photoKey:"tacos",
   lat:-37.8178, lng:144.9688, features:{ each:true, deal:true },
   tip:"Two tacos for $10 on Tuesdays is about the right size for a light meal.",
   meals:[ { name:"Two tacos", note:"2 for $10", price:10, full:null, when:"Tue, 11am–9pm" } ],
   source:{ label:"Eat Drink Cheap, CBD taco specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/tacos-specials-melbourne+cbd", checked:"30 Nov 2026" } },

 { id:"railway-hotel-south-melbourne", name:"Railway Hotel", suburb:"South Melbourne", street:"280 Ferrars St", cuisine:"Pub", photoKey:"tacos",
   lat:-37.8340, lng:144.9560, features:{ each:true, deal:true },
   tip:"Tacos are $6 during the evening special. Check which night before you go.",
   meals:[ { name:"Tacos", note:"$6 tacos", price:6, full:null, when:"Evening special, 5–9pm" } ],
   source:{ label:"Eat Drink Cheap, taco specials (Nov 2026)", url:"https://eatdrinkcheap.com.au/melbourne/tacos-specials-brunswick", checked:"30 Nov 2026" } }
];

// Stock photos by type (Unsplash). They show the kind of food, not the venue itself.
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70`;
const PHOTO = {
  pub: U("1466978913421-dad2ebd01d17"), pubroom: U("1783447036642-90a65ff85a0f"), indian: U("1762922425226-8cfe6987e7b0"),
  pho: U("1711633648895-f5df0336ff55"), tacos: U("1683062332605-4e1209d75346")
};
VENUES.forEach(v => { v.photo = PHOTO[v.photoKey]; });
const SITE_PHOTOS = { hero: U("1796333735148-8f86c3aaf0ce"), interior: U("1783447036642-90a65ff85a0f"), people: U("1466978913421-dad2ebd01d17"), skewers: U("1746564738966-bad354e75a88"), pho: PHOTO.pho, tacos: PHOTO.tacos, indian: PHOTO.indian };

// Lists build themselves from the listings above.
const LISTS = [
  { id:"half-serves-at-the-pub", title:"Half parmas and other pub half serves", kicker:"Pubs", dek:"Pubs that put a half serve on the menu, or will do one if you ask.", photo:SITE_PHOTOS.people,
    pick: v => v.features.half && /Pub|Club/.test(v.cuisine) },
  { id:"tacos-by-the-each", title:"Tacos by the each: order two and stop", kicker:"Tacos", dek:"Places that sell tacos one at a time, including the weeknight specials.", photo:SITE_PHOTOS.tacos,
    pick: v => v.meals.some(m => /taco/i.test(m.name)) },
  { id:"half-tandoori-and-small-curries", title:"Half tandoori and smaller Indian plates", kicker:"Indian", dek:"Half chickens, small counts of momos and samosas sold singly.", photo:SITE_PHOTOS.indian,
    pick: v => /Indian/.test(v.cuisine) },
  { id:"small-pho", title:"Where to get a small bowl of pho", kicker:"Vietnamese", dek:"Most pho shops do one big size. These don't.", photo:SITE_PHOTOS.pho,
    pick: v => v.meals.some(m => /pho/i.test(m.name)) }
];
