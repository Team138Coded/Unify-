require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Product = require('./models/Product');

const SEED_PASSWORD = 'Unify@123';

// Royalty-free Unsplash photos (verified image CDN ids).
// Every photo shows objects only: flat-lays, craft details and dishes. No people.
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const vendors = [
  {
    owner: {
      name: 'Ayesha Khan',
      email: 'ayesha@unify.example',
      phone: '0301-2345678',
      city: 'Wah Cantt',
      deliveryAddress: 'House 12, Street 4, Model Town, Wah Cantt',
    },
    shop: {
      shopName: "Amma's Kitchen",
      description:
        'Home-style Punjabi cooking from our family kitchen in Wah Cantt. Karahi is slow-cooked in small batches, rotis are baked fresh, and every order is packed the same day it is made.',
      category: 'food',
      city: 'Wah Cantt',
      fullAddress: 'House 12, Street 4, Model Town, Wah Cantt',
      contactNumber: '0301-2345678',
      whatsappNumber: '0301-2345678',
      cnic: '37405-1234567-8',
      businessType: 'individual_home',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1565557623262-b51c2513a641'),
      isVerified: true,
      totalSales: 42,
    },
    products: [
      {
        name: 'Chicken Karahi (Half)',
        description:
          'Free-range chicken simmered in a black iron karahi with tomatoes, green chillies and hand-pounded spices. Serves 2–3 and comes with four tandoori rotis. Please order three hours ahead.',
        price: 1400,
        category: 'food',
        tags: ['chicken', 'karahi', 'dinner', 'home-cooked'],
        images: [img('photo-1585937421612-70a008356fbe')],
      },
      {
        name: 'Mutton Yakhni Pulao',
        description:
          'Fragrant basmati rice cooked in a slow-simmered mutton yakhni with whole spices, fried onions and green cardamom. A weekend favourite, served with raita and salad.',
        price: 1650,
        category: 'food',
        tags: ['mutton', 'pulao', 'rice', 'weekend'],
        images: [img('photo-1631515243349-e0cb75fb8d3a')],
      },
      {
        name: 'Gajar ka Halwa (500g)',
        description:
          'Winter carrots grated by hand and cooked down with full-cream milk, khoya and a little gur. No shortcuts, no food colour. Delivered in a reusable family tub.',
        price: 750,
        category: 'food',
        tags: ['dessert', 'halwa', 'winter', 'sweet'],
        images: [img('photo-1601050690597-df0568f70950')],
      },
    ],
  },
  {
    owner: {
      name: 'Bilal Ahmed',
      email: 'bilal@unify.example',
      phone: '+923215551234',
      city: 'Islamabad',
      deliveryAddress: 'Flat 3B, G-11 Markaz, Islamabad',
    },
    shop: {
      shopName: 'Islamabad Tiffin Co.',
      description:
        'Simple, balanced daily tiffins for students and office workers in Islamabad and Rawalpindi. Rotating weekly menus, less oil, and a daal bowl that actually tastes like home.',
      category: 'food',
      city: 'Islamabad',
      fullAddress: 'Flat 3B, G-11 Markaz, Islamabad',
      contactNumber: '+923215551234',
      whatsappNumber: '+923215551234',
      cnic: '61101-7654321-3',
      businessType: 'cottage_workshop',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1596797038530-2c107229654b'),
      isVerified: true,
      totalSales: 18,
    },
    products: [
      {
        name: 'Weekly Lunch Tiffin (5 days)',
        description:
          'Five weekday lunches delivered to your office or hostel gate between 12 and 2 pm. Each box has a curry, daal, seasonal sabzi, roti and salad. Menu is shared every Sunday on WhatsApp.',
        price: 4500,
        category: 'food',
        tags: ['tiffin', 'lunch', 'weekly', 'office'],
        images: [img('photo-1596797038530-2c107229654b')],
      },
      {
        name: 'Daal Makhani Family Bowl',
        description:
          'Black urad daal soaked overnight and finished with butter and cream. A generous 1.5 kg bowl that feeds four people with rice or roti. Free delivery inside Islamabad on orders above PKR 2,000.',
        price: 900,
        category: 'food',
        tags: ['daal', 'family', 'vegetarian', 'comfort-food'],
        images: [img('photo-1512058564366-18510be2db19')],
      },
      {
        name: 'Aloo Keema Parathas (4 pcs)',
        description:
          'Flaky parathas stuffed with spiced mince and potato, cooked fresh each morning. Perfect for breakfast or a quick iftar. Reheat on a tawa for 30 seconds.',
        price: 650,
        category: 'food',
        tags: ['breakfast', 'paratha', 'keema', 'frozen-friendly'],
        images: [img('photo-1601050690597-df0568f70950')],
      },
    ],
  },
  {
    owner: {
      name: 'Fatima Hussain',
      email: 'fatima@unify.example',
      phone: '0345-6789012',
      city: 'Multan',
      deliveryAddress: 'House 88, Gulgasht Colony, Multan',
    },
    shop: {
      shopName: 'Multan Threads',
      description:
        'Hand-embroidered kurtis and dupattas stitched by a small team of women artisans in Multan. Every piece is made to order in 7–10 days, with fabric and thread colours chosen by you.',
      category: 'embroidery',
      city: 'Multan',
      fullAddress: 'House 88, Gulgasht Colony, Multan',
      contactNumber: '0345-6789012',
      whatsappNumber: '0345-6789012',
      cnic: '36302-1122334-5',
      businessType: 'cottage_workshop',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1766418393788-dc829192ab5f'),
      isVerified: true,
      totalSales: 27,
    },
    products: [
      {
        name: 'Hand-Embroidered Chikankari Kurti',
        description:
          'White cotton kurti with fine chikankari work across the neckline and sleeves. Loose fit, side slits and a breathable mulmul lining. Custom sizes S–XL; allow 7–10 days for stitching.',
        price: 6800,
        category: 'embroidery',
        tags: ['kurti', 'chikankari', 'cotton', 'handmade'],
        images: [img('photo-1766418393788-dc829192ab5f'), img('photo-1771555739335-95ea325f29d2')],
      },
      {
        name: 'Mirror-Work Kurti',
        description:
          'Deep-green khaddar kurti with hand-set mirror work on the yoke and cuffs. Warm enough for winter evenings and fully lined so the mirrors never scratch. Dry clean only.',
        price: 8200,
        category: 'embroidery',
        tags: ['mirror-work', 'kurti', 'winter', 'khaddar'],
        images: [img('photo-1578353022142-09264fd64295')],
      },
      {
        name: 'Phulkari Dupatta',
        description:
          'Traditional Punjabi phulkari dupatta with silk floss embroidery on handwoven cotton. Each dupatta takes three artisans about ten days to complete. Colours can be customised.',
        price: 5400,
        category: 'embroidery',
        tags: ['dupatta', 'phulkari', 'punjabi', 'gift'],
        images: [img('photo-1650324371896-f0b4bc2238dd')],
      },
    ],
  },
  {
    owner: {
      name: 'Usman Tariq',
      email: 'usman@unify.example',
      phone: '0333-4567890',
      city: 'Gujrat',
      deliveryAddress: 'Ward 6, Jinnah Road, Gujrat',
    },
    shop: {
      shopName: 'Mitti Studio',
      description:
        'Small-batch terracotta and stoneware pottery thrown in Gujrat. Food-safe glazes, no lead, and every piece is fired twice in our own kiln. Wholesale orders for cafés welcome.',
      category: 'clay',
      city: 'Gujrat',
      fullAddress: 'Ward 6, Jinnah Road, Gujrat',
      contactNumber: '0333-4567890',
      whatsappNumber: '0333-4567890',
      cnic: '34101-9988776-1',
      businessType: 'cottage_workshop',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1510828998924-405b610a5eec'),
      isVerified: true,
      totalSales: 35,
    },
    products: [
      {
        name: 'Terracotta Chai Set (6 cups)',
        description:
          'Six hand-thrown kulhars with a matching serving pot, finished in a matte terracotta glaze. Holds 120 ml each and keeps chai warm for longer. Dishwasher safe, though hand washing is kinder.',
        price: 3200,
        category: 'clay',
        tags: ['chai', 'terracotta', 'kitchen', 'set'],
        images: [img('photo-1578749556568-bc2c40e68b61'), img('photo-1610701596007-11502861dcfa')],
      },
      {
        name: 'Hand-Thrown Planter Trio',
        description:
          'Three nesting planters in graduating sizes, each with a drainage hole and matching saucer. Unglazed outside, sealed inside so they will not sweat onto your shelves. Ideal for herbs and succulents.',
        price: 2600,
        category: 'clay',
        tags: ['planter', 'plants', 'terracotta', 'home'],
        images: [img('photo-1612196808214-b8e1d6145a8c')],
      },
      {
        name: 'Blue-Glazed Serving Bowl',
        description:
          'Wide stoneware bowl with a hand-painted cobalt rim. Food-safe, microwave-safe and big enough for a family salad or biryani. Each bowl varies slightly because the glaze is mixed by hand.',
        price: 1850,
        category: 'clay',
        tags: ['bowl', 'stoneware', 'glazed', 'dining'],
        images: [img('photo-1565193566173-7a0ee3dbe261')],
      },
    ],
  },
  {
    owner: {
      name: 'Zainab Raza',
      email: 'zainab@unify.example',
      phone: '0321-9876543',
      city: 'Lahore',
      deliveryAddress: 'House 21, Block C, Gulberg III, Lahore',
    },
    shop: {
      shopName: 'Zari & Co.',
      description:
        'Handmade jewelry and small crafts from Lahore. We work with brass, kundan stones, recycled glass beads and pressed flowers, assembling every piece in our Gulberg studio.',
      category: 'crafts',
      city: 'Lahore',
      fullAddress: 'House 21, Block C, Gulberg III, Lahore',
      contactNumber: '0321-9876543',
      whatsappNumber: '0321-9876543',
      cnic: '35202-4455667-2',
      businessType: 'registered_business',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1515168746408-0f924dbb5c39'),
      isVerified: true,
      totalSales: 51,
    },
    products: [
      {
        name: 'Kundan Jhumka Earrings',
        description:
          'Classic dome jhumkas with kundan stones and tiny pearl drops, set in gold-plated brass. Lightweight enough for all-day wear at 18 grams per earring. Comes in a cotton gift pouch.',
        price: 2450,
        category: 'crafts',
        tags: ['jhumka', 'earrings', 'kundan', 'wedding'],
        images: [img('photo-1663170551574-aa5128789226'), img('photo-1515168746408-0f924dbb5c39')],
      },
      {
        name: 'Handwoven Beaded Necklace',
        description:
          'Recycled glass beads woven by hand into a flexible collar necklace. Adjustable cotton cord with a brass clasp, so it sits comfortably over both kurtis and western necklines.',
        price: 3100,
        category: 'crafts',
        tags: ['necklace', 'beads', 'handwoven', 'statement'],
        images: [img('photo-1697713465161-d872b22723a2')],
      },
      {
        name: 'Resin & Pressed-Flower Pendant',
        description:
          'Real pansies and baby’s breath pressed into a clear resin pendant with a silver-plated chain. Each flower is grown in our rooftop garden, so no two pendants are ever the same.',
        price: 1650,
        category: 'crafts',
        tags: ['pendant', 'resin', 'flowers', 'gift'],
        images: [img('photo-1783509097857-bb6b7b32de29')],
      },
    ],
  },
  {
    owner: {
      name: 'Hamza Sheikh',
      email: 'hamza@unify.example',
      phone: '0300-1122334',
      city: 'Rawalpindi',
      deliveryAddress: 'Office 4, 2nd Floor, Saddar, Rawalpindi',
    },
    shop: {
      shopName: 'Pixel Qalam',
      description:
        'Freelance brand and graphic design from Rawalpindi. Logos, packaging and social kits for small Pakistani businesses, delivered in 5–7 working days with two rounds of revisions.',
      category: 'freelance',
      city: 'Rawalpindi',
      fullAddress: 'Office 4, 2nd Floor, Saddar, Rawalpindi',
      contactNumber: '0300-1122334',
      whatsappNumber: '0300-1122334',
      cnic: '37405-5566778-9',
      businessType: 'individual_home',
      verificationProofUrl: img('photo-1554224154-26032ffc0d07'),
      verificationStatus: 'verified',
      coverImage: img('photo-1716471330463-f475b00f0506'),
      isVerified: true,
      totalSales: 12,
    },
    products: [
      {
        name: 'Brand Identity Starter Kit',
        description:
          'Primary logo, secondary mark, colour palette, typography and a one-page brand sheet. Includes source files (AI, SVG, PNG) plus social profile assets. Two revision rounds included.',
        price: 25000,
        category: 'freelance',
        tags: ['branding', 'logo', 'identity', 'small-business'],
        images: [img('photo-1716471330463-f475b00f0506'), img('photo-1717079556888-c23cb91b450f')],
      },
      {
        name: 'Social Media Design Pack (15 posts)',
        description:
          'Fifteen editable Canva or Figma templates matched to your brand colours, sized for Instagram and Facebook. Includes a short handover call so your team can update them without a designer.',
        price: 12000,
        category: 'freelance',
        tags: ['social-media', 'templates', 'canva', 'figma'],
        images: [img('photo-1717079556888-c23cb91b450f')],
      },
      {
        name: 'Custom Logo Design',
        description:
          'A single focused logo with three initial concepts, vector files and a simple usage guide. Ideal for new shops that need a clean mark without a full identity system. Delivery in 5 days.',
        price: 8000,
        category: 'freelance',
        tags: ['logo', 'vector', 'design', 'startup'],
        images: [img('photo-1747405415037-5bb499d262e0'), img('photo-1764818958908-d5efcec563d1')],
      },
    ],
  },
];

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Add it to .env before seeding.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  let productCount = 0;

  for (const entry of vendors) {
    const { owner, shop, products } = entry;

    // Reuse the account when the seed runs again, otherwise create it.
    let user = await User.findOne({ email: owner.email });
    if (!user) user = new User({ email: owner.email });

    user.name = owner.name;
    user.role = 'vendor';
    user.phone = owner.phone;
    user.city = owner.city;
    user.deliveryAddress = owner.deliveryAddress;
    user.password = SEED_PASSWORD; // hashed by the pre-save hook
    await user.save();

    let vendor = await Vendor.findOne({ owner: user._id });
    if (!vendor) vendor = new Vendor({ owner: user._id });

    Object.assign(vendor, shop);
    await vendor.save();

    // Replace this shop's products so repeated seeds stay clean without
    // touching vendors or products created outside the seed.
    await Product.deleteMany({ vendor: vendor._id });
    const created = await Product.insertMany(
      products.map((product) => ({ ...product, vendor: vendor._id }))
    );

    productCount += created.length;
    console.log(`  ${shop.shopName} — ${shop.city} (${created.length} products)`);
  }

  console.log(`\nSeeded ${vendors.length} vendors and ${productCount} products.`);
  console.log(`Vendor sign-in password for every seeded shop: ${SEED_PASSWORD}`);
  console.log(`Example login: ${vendors[0].owner.email} / ${SEED_PASSWORD}`);

  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
