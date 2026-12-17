/* ============================================================
   MOUBAN — product & combo catalogue
   Edit names, prices, weights, photos and copy here.
   Prices are plain numbers in BDT; the shop formats them.
   Photo helper: px(pexelsId, width) keeps CDN URLs short and
   lets the browser request a sensibly sized image.
   ============================================================ */

const px = (id, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/* ---------- shop categories (order controls the tabs) ------- */
const CATEGORIES = [
  { id: "Honey", name: "Honey", nameBn: "মধু", icon: "hexagon", photo: px(5634211, 700), blurb: "Raw, unheated, single-source." },
  { id: "Ghee", name: "Ghee", nameBn: "ঘি", icon: "cooking-pot", photo: px(20689436, 700), blurb: "Slow-simmered deshi butter." },
  { id: "Oil", name: "Cold-pressed Oil", nameBn: "তেল", icon: "droplet", photo: px(36381366, 700), blurb: "Kachi ghani, nothing added." },
  { id: "Dates", name: "Dates", nameBn: "খেজুর", icon: "cherry", photo: px(35166629, 700), blurb: "Hand-sorted, soft and plump." },
  { id: "Nuts & Seeds", name: "Nuts & Seeds", nameBn: "বাদাম ও বীজ", icon: "nut", photo: px(5507656, 700), blurb: "Fresh-crop, no polishing." },
  { id: "Rice & Pulses", name: "Rice & Pulses", nameBn: "চাল ও ডাল", icon: "wheat", photo: px(17052142, 700), blurb: "Farmer-milled, aromatic." },
  { id: "Spices", name: "Spices", nameBn: "মসলা", icon: "flame", photo: px(6220710, 700), blurb: "Stone-ground in small lots." },
  { id: "Tea", name: "Herbal Tea", nameBn: "চা", icon: "coffee", photo: px(5389613, 700), blurb: "Garden-fresh, hand-blended." },
];

/* ---------- products (20) ---------------------------------- */
const PRODUCTS = [
  {
    id: "sundarbans-wildflower-honey",
    name: "Sundarbans Wildflower Honey",
    nameBn: "সুন্দরবনের ফুলের মধু",
    category: "Honey",
    variants: [
      { weight: "250g", price: 380, oldPrice: 420 },
      { weight: "500g", price: 650, oldPrice: 720 },
      { weight: "1kg", price: 1250 },
    ],
    images: [px(5634211), px(4921856), px(5634208)],
    origin: "Sundarbans, Khulna",
    benefits: ["Raw and unheated — natural enzymes stay alive", "Single-source from khalsha flower blooms", "Unfiltered, with pollen and propolis intact", "No sugar syrup, no added colour"],
    howToUse: "Take one teaspoon in warm (not boiling) water each morning, or spoon it over toast, yogurt and porridge. Honey naturally crystallises in cool weather — that is a sign of purity, not spoilage.",
    storage: "Keep the jar sealed in a cool, dry place away from direct sun. Use a dry spoon every time; moisture is honey's only enemy.",
    purity: "Real honey dissolves slowly in water, forms a fine thread when poured, and crystallises evenly. Our batch notes and lab report are available on WhatsApp.",
    labTested: true,
    description: "Collected from apiaries on the edge of the Sundarbans during the khalsha and wildflower season, this honey is bottled exactly as the bees made it. Each harvest tastes of the forest — warm, malty and faintly floral.",
    rating: 4.9,
    reviews: 214,
    badge: "Best seller",
    featured: true,
    pairWith: "kashmiri-almonds",
  },
  {
    id: "mustard-blossom-honey",
    name: "Mustard Blossom Honey",
    nameBn: "সরিষা ফুলের মধু",
    category: "Honey",
    variants: [
      { weight: "250g", price: 340 },
      { weight: "500g", price: 620 },
      { weight: "1kg", price: 1180 },
    ],
    images: [px(13246534), px(35042439), px(5634208)],
    origin: "Satkhira, Khulna",
    benefits: ["Light, creamy and mild — good for children", "Collected from winter mustard fields", "Slow crystallising, easy to spread", "Supports small beekeepers in Satkhira"],
    howToUse: "A gentle everyday honey for tea, toast and dahi. Whisk a spoon into mustard-oil-free salad dressings or drizzle over pancakes.",
    storage: "Store below 25°C, away from sunlight. Crystallisation is natural — warm the jar in water under 45°C to loosen it.",
    purity: "Poured onto a plate, a drop should hold its shape instead of spreading instantly. A drop in water should sink and need stirring to dissolve.",
    labTested: true,
    description: "Mustard flowers open across the winter plains in a single bright week. Our beekeepers move hives into the fields for that window and bottle the pale, creamy honey the bees bring back.",
    rating: 4.8,
    reviews: 96,
    badge: "Winter harvest",
    featured: false,
    pairWith: "sundarbans-wildflower-honey",
  },
  {
    id: "black-seed-honey",
    name: "Black Seed Blossom Honey",
    nameBn: "কালোজিরা ফুলের মধু",
    category: "Honey",
    variants: [
      { weight: "250g", price: 520 },
      { weight: "500g", price: 950 },
    ],
    images: [px(5865194), px(34944360), px(4921856)],
    origin: "Sundarbans, Khulna",
    benefits: ["Pungent, mineral-rich single-flower honey", "Small apiary run, only 80 jars a season", "Traditionally taken for immunity", "Raw, unstrained and unfiltered"],
    howToUse: "A quarter to half teaspoon is enough — the flavour is strong. Take it straight or stir into warm water with a pinch of black pepper.",
    storage: "Keep sealed; the aroma is powerful. A cool, dark cupboard is ideal.",
    purity: "Black seed honey is darker and sharper than wildflower honey. Our jars carry the harvest date, the apiary name and a batch code.",
    labTested: true,
    description: "Black seed (kalojeera) flowers appear briefly in the forest edges, and the honey that comes from them is dark, heady and mineral-edged. We bottle fewer than eighty jars each season.",
    rating: 4.9,
    reviews: 64,
    badge: "Small batch",
    featured: false,
    pairWith: "deshi-cow-ghee",
  },
  {
    id: "deshi-cow-ghee",
    name: "A2 Deshi Cow Ghee",
    nameBn: "দেশি গরুর ঘি",
    category: "Ghee",
    variants: [
      { weight: "250g", price: 750 },
      { weight: "500g", price: 1450, oldPrice: 1580 },
      { weight: "1kg", price: 2800 },
    ],
    images: [px(20689436), px(5471921), px(7966386)],
    origin: "Pabna, Rajshahi",
    benefits: ["Hand-churned from A2 deshi cow butter", "Bilona method, 500 ml milk per 25 g ghee", "Granular texture, warm nutty aroma", "No colouring, no vegetable fat"],
    howToUse: "Use a dry spoon. A teaspoon is enough for rice, dal or a pan of vegetables; the smoking point is high, so it also works for finishing rotis and kebabs.",
    storage: "No refrigeration needed if kept sealed and dry. Use within 9 months of opening; a dry spoon keeps it fresher for longer.",
    purity: "Place a spoonful in your palm — real ghee melts completely from body heat within seconds. It should smell of toasted milk, never of vanilla or perfume.",
    labTested: true,
    description: "Milk from Pabna's deshi cows is cultured overnight, churned by hand, then simmered slowly for close to five hours. The result is a grainy, golden ghee with the smell of a kitchen at dawn.",
    rating: 4.9,
    reviews: 188,
    badge: "Lab tested",
    featured: true,
    pairWith: "sundarbans-wildflower-honey",
  },
  {
    id: "bilona-goat-ghee",
    name: "Bilona Goat Ghee",
    nameBn: "বিলোনা ছাগলের ঘি",
    category: "Ghee",
    variants: [
      { weight: "250g", price: 950 },
      { weight: "500g", price: 1800 },
    ],
    images: [px(20689447), px(20689436), px(5471921)],
    origin: "Rajshahi",
    benefits: ["Rare, pale-gold ghee from grazing goats", "Hand-churned in clay pots", "Lighter aroma than cow ghee", "Made to order, never stockpiled"],
    howToUse: "Excellent for slow-cooked meat, khichuri and parathas. Use a little less than cow ghee — the flavour is more delicate but carries further.",
    storage: "Store sealed in a cool, dark place. Refrigerate in humid months if you prefer a firmer texture.",
    purity: "It should melt clear, not leave a waxy film on the palm. Goat ghee is paler; a deep yellow colour would be a warning sign.",
    labTested: true,
    description: "A small Rajshahi dairy makes this ghee in clay pots from the milk of grazing goats. It is paler and finer than our cow ghee, and we only bottle what is ready that week.",
    rating: 4.8,
    reviews: 57,
    badge: "Made to order",
    featured: false,
    pairWith: "panch-phoron",
  },
  {
    id: "kachi-ghani-mustard-oil",
    name: "Kachi Ghani Mustard Oil",
    nameBn: "কাচি ঘানি সরিষার তেল",
    category: "Oil",
    variants: [
      { weight: "500ml", price: 260 },
      { weight: "1L", price: 480, oldPrice: 520 },
      { weight: "2L", price: 940 },
    ],
    images: [px(36381366), px(31275834), px(8469437)],
    origin: "Manikganj, Dhaka",
    benefits: ["Cold-pressed in a wooden kachi ghani", "Sharp, fresh, traditional pungency", "No refining, no hexane, no blending", "Pressed within 48 hours of the seed lot"],
    howToUse: "Perfect for everyday bhorta, fish curry and achhar. Heat until it just shimmers before frying; do not let it smoke heavily.",
    storage: "Keep tightly sealed in a dark bottle. A cool shelf away from the stove is enough; refrigeration thickens it slightly.",
    purity: "Fresh mustard oil is clear amber with a sharp smell. Put a drop on your palm and rub — it should warm and absorb, not sit greasy.",
    labTested: true,
    description: "We buy mustard seed directly from Manikganj growers and press it the same week in a wooden ghani. Nothing is refined, so the oil keeps its bite and its colour.",
    rating: 4.8,
    reviews: 312,
    badge: "Best seller",
    featured: true,
    pairWith: "masoor-dal",
  },
  {
    id: "cold-pressed-sesame-oil",
    name: "Cold-Pressed Sesame Oil",
    nameBn: "কোল্ড প্রেসড তিলের তেল",
    category: "Oil",
    variants: [
      { weight: "500ml", price: 420 },
      { weight: "1L", price: 790 },
    ],
    images: [px(4910221), px(8490090), px(25745506)],
    origin: "Khulna",
    benefits: ["Nutty, unrefined til oil", "Cold-pressed below 40°C", "Good for high-heat cooking and skin", "One ingredient: sesame seed"],
    howToUse: "Use for stir-fries, bhorta and marinades, or finish soups with a drizzle. Also traditional for winter body massage.",
    storage: "Store away from light; use within 8 months of opening. Sepia glass bottles are not just for show.",
    purity: "Cold-pressed til oil has a toasted-nut aroma. If it smells flat or looks water-clear, it has been refined.",
    labTested: true,
    description: "Hulled sesame seeds from Khulna are pressed slowly so the oil stays below 40°C. It comes out amber, fragrant and entirely unrefined.",
    rating: 4.7,
    reviews: 88,
    badge: "Cold pressed",
    featured: false,
    pairWith: "panch-phoron",
  },
  {
    id: "medjool-dates",
    name: "Medjool Dates",
    nameBn: "মেজদুল খেজুর",
    category: "Dates",
    variants: [
      { weight: "250g", price: 690 },
      { weight: "500g", price: 1290, oldPrice: 1390 },
      { weight: "1kg", price: 2450 },
    ],
    images: [px(35166629), px(31779629), px(4157763)],
    origin: "Jordan Valley",
    benefits: ["Jumbo grade, soft caramel flesh", "Hand-sorted in the valley", "No syrup or sugar coating", "Naturally rich in fibre and potassium"],
    howToUse: "Eat two or three as a snack, stuff with almonds, or chop into porridge and salads. Remove the stone first.",
    storage: "Refrigerate after opening to keep the flesh firm; bring to room temperature before serving for the best texture.",
    purity: "A genuine Medjool is large, wrinkled but glossy, and the flesh is opaque amber. If the skin looks wet or the dates smell fermented, reject the pack.",
    labTested: true,
    description: "Grown in the Jordan Valley and packed the week they land in Dhaka. These are jumbo-grade Medjool dates — thick, soft and almost buttery, with a stone that lifts out cleanly.",
    rating: 4.9,
    reviews: 141,
    badge: "Jumbo grade",
    featured: true,
    pairWith: "kashmiri-almonds",
  },
  {
    id: "ajwa-dates",
    name: "Ajwa Dates",
    nameBn: "আজওয়া খেজুর",
    category: "Dates",
    variants: [
      { weight: "250g", price: 850 },
      { weight: "500g", price: 1600 },
      { weight: "1kg", price: 3050 },
    ],
    images: [px(3939170), px(4157763), px(31779629)],
    origin: "Al Madinah, Saudi Arabia",
    benefits: ["Dark, velvety Ajwa from Madinah", "Naturally dry, never syrup-soaked", "Smaller, denser and less sweet than Medjool", "Packed in sealed food-grade pouches"],
    howToUse: "Traditionally eaten in threes with water. Their dry texture makes them easy to carry for travel and Ramadan iftar boxes.",
    storage: "Keep in a sealed pouch in the fridge. Ajwa dries out faster than softer varieties if left open.",
    purity: "Ajwa are almost black, matte and compact. If the pack is sticky or the dates are unusually shiny, they have been soaked.",
    labTested: true,
    description: "Dark, dense Ajwa from the date gardens of Madinah. They are drier and more restrained than Medjool, with a deep, almost cocoa-like sweetness.",
    rating: 4.9,
    reviews: 97,
    badge: "Madinah",
    featured: false,
    pairWith: "vietnamese-cashews",
  },
  {
    id: "kashmiri-almonds",
    name: "Kashmiri Almonds",
    nameBn: "কাশ্মীরি কাঠবাদাম",
    category: "Nuts & Seeds",
    variants: [
      { weight: "250g", price: 480 },
      { weight: "500g", price: 900 },
      { weight: "1kg", price: 1750 },
    ],
    images: [px(4397851), px(35339669), px(39290160)],
    origin: "Kashmir Valley",
    benefits: ["Sweet, thin-skinned Kashmiri crop", "No oil, no salt, no polishing", "Fresh-crop, packed in small lots", "Good source of protein and vitamin E"],
    howToUse: "Soak eight almonds overnight, peel and eat in the morning. Or toast lightly and chop over yogurt and dates.",
    storage: "Keep in an airtight jar; almonds absorb kitchen smells. Refrigerate for longer than three months.",
    purity: "Kashmiri almonds are smaller and sweeter than California almonds, with a papery skin that slips off after soaking. Our packs list the crop month.",
    labTested: true,
    description: "Small, sweet almonds from the Kashmir valley, sorted by hand and packed without oil or salt. They are noticeably more fragrant than the usual bulk almonds.",
    rating: 4.8,
    reviews: 123,
    badge: "Fresh crop",
    featured: false,
    pairWith: "medjool-dates",
  },
  {
    id: "vietnamese-cashews",
    name: "Vietnamese Cashews",
    nameBn: "ভিয়েতনামি কাজুবাদাম",
    category: "Nuts & Seeds",
    variants: [
      { weight: "250g", price: 420 },
      { weight: "500g", price: 780 },
      { weight: "1kg", price: 1500 },
    ],
    images: [px(9811624), px(36631827), px(4499222)],
    origin: "Binh Phuoc, Vietnam",
    benefits: ["W180 grade — large, whole kernels", "Lightly roasted, unsalted", "Crunchy without being hard", "No artificial whiteners"],
    howToUse: "Snack as is, or grind into cashew cream for curries and desserts. Roast for four minutes to refresh the crunch.",
    storage: "Airtight at room temperature for three weeks; refrigerate to keep them crisp for months.",
    purity: "Whole kernels should be ivory, not chalk-white. A strong bleach smell means the nuts were chemically whitened.",
    labTested: true,
    description: "Binh Phuoc cashews, W180 grade, roasted light and left unsalted. Big, clean kernels that snap rather than crumble.",
    rating: 4.8,
    reviews: 167,
    badge: "W180 grade",
    featured: false,
    pairWith: "ajwa-dates",
  },
  {
    id: "roasted-pistachios",
    name: "Roasted Pistachios",
    nameBn: "রোস্টেড পেস্তাবাদাম",
    category: "Nuts & Seeds",
    variants: [
      { weight: "250g", price: 680 },
      { weight: "500g", price: 1290 },
    ],
    images: [px(6086412), px(1799307)],
    origin: "Gaziantep, Türkiye",
    benefits: ["Slow-roasted with a whisper of sea salt", "Naturally split shells", "Vivid green kernels, no dye", "Packed in a resealable pouch"],
    howToUse: "Eat as a snack, crush over kheer and ice cream, or fold into pilaf at the end of cooking.",
    storage: "Reseal after opening; humidity softens the shell. Best within six weeks.",
    purity: "Real pistachios have uneven, naturally split shells. Uniform wide-open shells often mean mechanical cracking after soaking.",
    labTested: true,
    description: "Turkish pistachios with a deep green kernel and a thin, naturally split shell. Roasted slowly and lightly salted so the nut flavour leads.",
    rating: 4.9,
    reviews: 74,
    badge: "Slow roasted",
    featured: false,
    pairWith: "medjool-dates",
  },
  {
    id: "pumpkin-chia-mix",
    name: "Pumpkin & Chia Seed Mix",
    nameBn: "কুমড়ার বীজ ও চিয়া মিক্স",
    category: "Nuts & Seeds",
    variants: [
      { weight: "250g", price: 390 },
      { weight: "500g", price: 720 },
    ],
    images: [px(39808530), px(27468397), px(5529414)],
    origin: "Dinajpur & Bolivia",
    benefits: ["Two seeds, one jar — no fillers", "High fibre, plant protein and magnesium", "Raw, unsalted and sun-dried", "Resealable kraft pouch"],
    howToUse: "Stir a tablespoon into yogurt, smoothies or breakfast oats. Chia needs ten minutes in liquid to swell.",
    storage: "Keep dry and sealed; chia absorbs moisture from the air quickly.",
    purity: "Pumpkin seeds should be flat, green and clean-smelling. Chia should be glossy grey-black, not dusty.",
    labTested: true,
    description: "A 50/50 blend of Dinajpur pumpkin seeds and Bolivian chia — raw, unsalted and packed in a kraft pouch that actually reseals.",
    rating: 4.7,
    reviews: 52,
    badge: "High fibre",
    featured: false,
    pairWith: "sundarbans-wildflower-honey",
  },
  {
    id: "kataribhog-rice",
    name: "Kataribhog Aromatic Rice",
    nameBn: "কাটারিভোগ চাল",
    category: "Rice & Pulses",
    variants: [
      { weight: "1kg", price: 145 },
      { weight: "5kg", price: 680 },
      { weight: "10kg", price: 1300 },
    ],
    images: [px(36346840), px(6086556), px(17052142)],
    origin: "Dinajpur",
    benefits: ["New-harvest, small-grain aromatic rice", "Milled without polishing", "Cooks light and separate", "Bought directly from Dinajpur farmers"],
    howToUse: "Rinse twice, soak twenty minutes, then cook with 1.5 parts water. Excellent for polao, biryani and plain steamed rice.",
    storage: "Keep in a dry container with a lid. A few dried red chillies in the jar keep weevils away.",
    purity: "Kataribhog has a fine, short grain and a popcorn-like aroma even before cooking. Heavy fragrance from a closed bag can mean artificial essence.",
    labTested: true,
    description: "Kataribhog is the rice of winter polao — short-grained, perfumed, and light when cooked. We buy paddy from Dinajpur growers and mill it in small lots.",
    rating: 4.9,
    reviews: 203,
    badge: "New harvest",
    featured: false,
    pairWith: "deshi-cow-ghee",
  },
  {
    id: "binni-rice",
    name: "Binni Rice",
    nameBn: "বিন্নি চাল",
    category: "Rice & Pulses",
    variants: [
      { weight: "1kg", price: 165 },
      { weight: "5kg", price: 780 },
    ],
    images: [px(4110257), px(6103071), px(6086556)],
    origin: "Naogaon",
    benefits: ["Traditional sticky-sweet binni grain", "Unpolished, high in fibre", "Ideal for payesh and pitha", "Grown without routine spraying"],
    howToUse: "Soak for two hours before cooking. It turns soft and slightly sticky — exactly right for payesh, firni and bhapa pitha.",
    storage: "Store dry and sealed. Refrigerate in monsoon months to protect from humidity.",
    purity: "Look for a reddish-brown bran layer and a rounded grain. Perfectly white binni has been polished and has lost its character.",
    labTested: true,
    description: "A Naogaon heirloom rice with a soft, almost sticky bite. It is the grain your grandmother would have used for payesh.",
    rating: 4.8,
    reviews: 61,
    badge: "Heirloom",
    featured: false,
    pairWith: "deshi-cow-ghee",
  },
  {
    id: "masoor-dal",
    name: "Deshi Masoor Dal",
    nameBn: "দেশি মসুর ডাল",
    category: "Rice & Pulses",
    variants: [
      { weight: "500g", price: 110 },
      { weight: "1kg", price: 210 },
      { weight: "2kg", price: 400 },
    ],
    images: [px(14177776), px(11369845), px(34940649)],
    origin: "Faridpur",
    benefits: ["Small, sweet deshi masoor", "No artificial colour or polish", "Cooks quickly, holds shape", "Sun-dried and hand-cleaned"],
    howToUse: "Rinse, then simmer with turmeric and a pinch of salt until soft. Finish with a mustard-oil tempering of onion, garlic and dried chilli.",
    storage: "Airtight jar in a dry cupboard. Use within a year; older dal takes longer to soften.",
    purity: "Deshi masoor is salmon-orange, not a uniform chemical red. Rub a few lentils in a white cloth — no colour should transfer.",
    labTested: true,
    description: "Small Faridpur masoor, sun-dried and cleaned without any colour or polish. It cooks down into a sweet, thick dal in under twenty minutes.",
    rating: 4.8,
    reviews: 156,
    badge: "Farm direct",
    featured: false,
    pairWith: "kachi-ghani-mustard-oil",
  },
  {
    id: "sundarbans-turmeric",
    name: "Sundarbans Turmeric Powder",
    nameBn: "সুন্দরবনের হলুদ গুঁড়া",
    category: "Spices",
    variants: [
      { weight: "100g", price: 130 },
      { weight: "250g", price: 300 },
      { weight: "500g", price: 560 },
    ],
    images: [px(6220710), px(29672336), px(15623115)],
    origin: "Satkhira, Khulna",
    benefits: ["High-curcumin Sundarbans root", "Stone-ground in small batches", "No rice flour, no colouring", "Deep ochre colour, earthy aroma"],
    howToUse: "Add early in cooking so the rawness cooks out — a quarter teaspoon per two servings is plenty. A pinch in warm milk is a winter habit.",
    storage: "Keep in a tightly closed dark jar; turmeric fades in sunlight. Use within a year.",
    purity: "Put half a teaspoon in water — pure turmeric settles slowly and leaves a clear yellow stain. Chalky sediment suggests filler.",
    labTested: true,
    description: "Turmeric grown on the brackish edge of the Sundarbans, where the root develops a particularly high curcumin content. We grind it on stone in small lots.",
    rating: 4.9,
    reviews: 118,
    badge: "High curcumin",
    featured: false,
    pairWith: "kachi-ghani-mustard-oil",
  },
  {
    id: "panch-phoron",
    name: "Panch Phoron",
    nameBn: "পাঁচ ফোড়ন",
    category: "Spices",
    variants: [
      { weight: "100g", price: 120 },
      { weight: "250g", price: 270 },
    ],
    images: [px(32281706), px(32281630), px(11135641)],
    origin: "Natore",
    benefits: ["The classic five-seed Bengali blend", "Whole seeds, freshly mixed", "No fillers, no ground powder", "Packed in a resealable pouch"],
    howToUse: "Temper a tablespoon in hot mustard oil until the nigella pops, then add vegetables or dal. Whole seeds, so a little goes a long way.",
    storage: "Keep in an airtight jar away from the stove. Whole spices hold their aroma for about a year.",
    purity: "You should see five distinct seeds — nigella, cumin, fennel, fenugreek and radhuni. If the mix looks dusty, it has been sitting too long.",
    labTested: true,
    description: "Nigella, cumin, fennel, fenugreek and radhuni in the classic Bengali ratio, mixed the week you order it.",
    rating: 4.8,
    reviews: 49,
    badge: "Stone mixed",
    featured: false,
    pairWith: "masoor-dal",
  },
  {
    id: "sylhet-green-tea",
    name: "Sylhet Green Tea",
    nameBn: "সিলেটের গ্রিন টি",
    category: "Tea",
    variants: [
      { weight: "100g", price: 340 },
      { weight: "250g", price: 780 },
    ],
    images: [px(28448494), px(34344554), px(33526960)],
    origin: "Srimangal, Sylhet",
    benefits: ["First-flush leaves from Srimangal gardens", "Pan-fired, never over-oxidised", "Light grassy cup with no bitterness", "Loose leaf, no teabag dust"],
    howToUse: "Brew 2 g in water at 80°C for two minutes. Anything hotter turns green tea bitter; re-steep the same leaves twice.",
    storage: "Keep sealed away from light and strong smells. Tea absorbs everything around it.",
    purity: "Good green tea is olive-green and smells of cut grass. Dusty, brown leaves mean old stock.",
    labTested: true,
    description: "A fresh, pan-fired green tea from the Srimangal gardens — grassy and gentle, with none of the bitterness of supermarket green tea.",
    rating: 4.7,
    reviews: 66,
    badge: "First flush",
    featured: false,
    pairWith: "sundarbans-wildflower-honey",
  },
  {
    id: "tulsi-ginger-tea",
    name: "Tulsi Ginger Herbal Tea",
    nameBn: "তুলসী আদা হারবাল চা",
    category: "Tea",
    variants: [
      { weight: "100g", price: 290 },
      { weight: "250g", price: 650 },
    ],
    images: [px(5389613), px(1793034), px(13431501)],
    origin: "Sylhet & Madhupur",
    benefits: ["Caffeine-free evening blend", "Whole tulsi leaf and sun-dried ginger", "Soothes the throat in winter", "No added flavour or sweetener"],
    howToUse: "One teaspoon per cup, steep five minutes in just-boiled water. Add honey once the cup has cooled a little.",
    storage: "Sealed pouch in a cool cupboard; use within nine months for the brightest aroma.",
    purity: "You should be able to identify whole leaf pieces and ginger dice. Fine uniform dust is a sign of a cheap blend.",
    labTested: true,
    description: "Tulsi grown in Madhupur, sun-dried ginger from Sylhet, and nothing else. A soft, warming cup for the end of the day.",
    rating: 4.8,
    reviews: 83,
    badge: "Caffeine free",
    featured: false,
    pairWith: "sundarbans-wildflower-honey",
  },
];

/* ---------- combos (4) ------------------------------------- */
const COMBOS = [
  {
    id: "combo-breakfast",
    name: "Healthy Breakfast Pack",
    nameBn: "সুস্থ সকালবেলার প্যাক",
    items: [
      { productId: "sundarbans-wildflower-honey", weight: "500g" },
      { productId: "kashmiri-almonds", weight: "500g" },
      { productId: "medjool-dates", weight: "500g" },
    ],
    price: 2590,
    oldPrice: 2840,
    image: px(5719608),
    description: "Honey, almonds and Medjool dates — the three jars we reach for every morning.",
  },
  {
    id: "combo-kitchen",
    name: "Deshi Kitchen Essentials",
    nameBn: "দেশি রান্নাঘরের প্যাক",
    items: [
      { productId: "kachi-ghani-mustard-oil", weight: "1L" },
      { productId: "deshi-cow-ghee", weight: "500g" },
      { productId: "sundarbans-turmeric", weight: "250g" },
    ],
    price: 2050,
    oldPrice: 2230,
    image: px(20689447),
    description: "Mustard oil, A2 cow ghee and high-curcumin turmeric — a Bengali kitchen in three jars.",
  },
  {
    id: "combo-dates-nuts",
    name: "Dates & Nuts Gift Box",
    nameBn: "খেজুর ও বাদামের উপহার",
    items: [
      { productId: "medjool-dates", weight: "500g" },
      { productId: "vietnamese-cashews", weight: "500g" },
      { productId: "roasted-pistachios", weight: "250g" },
    ],
    price: 2490,
    oldPrice: 2750,
    image: px(35339143),
    description: "A wrapped kraft box with Medjool dates, cashews and pistachios. Gift note included.",
  },
  {
    id: "combo-ritual",
    name: "Ghee & Honey Ritual",
    nameBn: "ঘি ও মধুর রুটিন",
    items: [
      { productId: "deshi-cow-ghee", weight: "500g" },
      { productId: "sundarbans-wildflower-honey", weight: "500g" },
      { productId: "tulsi-ginger-tea", weight: "100g" },
    ],
    price: 2190,
    oldPrice: 2390,
    image: px(11842181),
    description: "Ghee for the pan, honey for the cup, tulsi tea for the last hour of the day.",
  },
];

/* ---------- subscription picks ----------------------------- */
const SUBSCRIPTION_IDS = [
  "sundarbans-wildflower-honey",
  "deshi-cow-ghee",
  "kachi-ghani-mustard-oil",
  "kataribhog-rice",
  "medjool-dates",
  "sylhet-green-tea",
];

/* ---------- social proof ----------------------------------- */
const REVIEWS = [
  {
    name: "Nusrat Jahan",
    city: "Dhanmondi, Dhaka",
    avatar: "https://i.pravatar.cc/96?img=45",
    rating: 5,
    quote: "The Sundarbans honey crystallised in winter and I panicked — then I read the card inside the box. It tastes like the forest, not like sugar syrup.",
    product: "Sundarbans Wildflower Honey",
  },
  {
    name: "Tanvir Ahmed",
    city: "Chattogram",
    avatar: "https://i.pravatar.cc/96?img=12",
    rating: 5,
    quote: "Ordered ghee and mustard oil on WhatsApp at 11pm. They confirmed in ten minutes and the parcel reached Chattogram the next evening.",
    product: "Deshi Kitchen Essentials",
  },
  {
    name: "Farhana Kabir",
    city: "Uttara, Dhaka",
    avatar: "https://i.pravatar.cc/96?img=32",
    rating: 5,
    quote: "The Medjool dates are genuinely jumbo — my mother-in-law assumed they were imported from a fancy store. The gift box was beautifully packed.",
    product: "Dates & Nuts Gift Box",
  },
  {
    name: "Rashed Hasan",
    city: "Sylhet",
    avatar: "https://i.pravatar.cc/96?img=68",
    rating: 4,
    quote: "Third month of the subscription. Same quality each time, and they message before charging. Small things, done properly.",
    product: "Monthly subscription",
  },
];

/* ---------- journal teasers --------------------------------- */
const ARTICLES = [
  {
    title: "How to test honey at home (without burning it)",
    excerpt: "Three tests that actually tell you something — and the two popular myths that do not.",
    category: "Purity",
    read: "4 min read",
    image: px(4921856),
    href: "/#purity",
  },
  {
    title: "Why your ghee should smell of milk, not perfume",
    excerpt: "A short guide to reading colour, grain and aroma before you buy your next jar.",
    category: "Kitchen",
    read: "3 min read",
    image: px(20689436),
    href: "/#purity",
  },
  {
    title: "A winter pantry in five jars",
    excerpt: "Mustard oil, turmeric, masoor dal and the two things worth paying more for.",
    category: "Seasonal",
    read: "5 min read",
    image: px(32281706),
    href: "/#shop",
  },
];

/* ---------- helpers (used by every page) -------------------- */
function groupBD(value) {
  const n = Math.round(Number(value) || 0);
  const s = String(n);
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

function money(value) {
  return `${CONFIG.currency}${groupBD(value)}`;
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

function getCombo(id) {
  return COMBOS.find((c) => c.id === id) || null;
}

function variantOf(product, weight) {
  if (!product) return null;
  return product.variants.find((v) => v.weight === weight) || product.variants[0];
}

function minPrice(product) {
  return Math.min(...product.variants.map((v) => v.price));
}

function maxPrice(product) {
  return Math.max(...product.variants.map((v) => v.price));
}

function comboPayload(combo) {
  const lines = combo.items.map((item) => {
    const p = getProduct(item.productId);
    const v = variantOf(p, item.weight);
    return { product: p, variant: v };
  });
  return { combo, lines };
}

function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

function imageAtSize(url, width) {
  return url.replace(/w=\d+/, `w=${width}`);
}
