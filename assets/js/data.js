'use strict';

window.CrispyData = Object.freeze({
  CATEGORIES: [
    { id: 'pizza', label: 'Pizza', icon: './assets/images/icon-pizza.svg' },
    { id: 'burger', label: 'Burger', icon: './assets/images/icon-burger.svg' },
    { id: 'bread', label: 'Bread', icon: './assets/images/icon-bread.svg' },
    { id: 'seafoods', label: 'Seafoods', icon: './assets/images/icon-seafood.svg' },
    { id: 'coffee', label: 'Coffee', icon: './assets/images/icon-coffee.svg' },
    { id: 'chicken', label: 'Chicken', icon: './assets/images/icon-chicken.svg' }
  ],

  MENU_ITEMS: [
    {
      id: 'crispy-chicken-burger',
      name: 'Crispy Chicken Burger',
      category: 'burger',
      price: 12.5,
      image: './assets/images/menu-1.png',
      rating: 4.9,
      reviews: '5k',
      badge: 'Bestseller',
      description: 'Double-crunch buttermilk chicken fillet, crisp lettuce, pickles, and smoked garlic aioli on a toasted brioche bun.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: 'Regular', delta: 0 },
        { label: 'Double Fillet (+$3.50)', delta: 3.5 },
        { label: 'Combo w/ Fries (+$4.50)', delta: 4.5 }
      ]
    },
    {
      id: 'classic-hamburger',
      name: 'Classic Hamburger',
      category: 'burger',
      price: 11.5,
      image: './assets/images/menu-1.png',
      rating: 4.8,
      reviews: '3.2k',
      badge: 'Classic',
      description: 'Flame-seared burger with melted cheddar, fresh garden veggies, caramelized onions, and a soft brioche bun.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: 'Regular', delta: 0 },
        { label: 'Double Patty (+$3.50)', delta: 3.5 },
        { label: 'Combo w/ Fries (+$4.50)', delta: 4.5 }
      ]
    },
    {
      id: 'spicy-lava-burger',
      name: 'Spicy Lava Chicken Burger',
      category: 'burger',
      price: 13.5,
      image: './assets/images/icon-burger.svg',
      rating: 4.9,
      reviews: '2.4k',
      badge: 'Spicy',
      description: 'Extra-crispy spiced chicken breast glazed with chili honey, jalapeños, and melted pepper jack cheese.',
      spiceOptions: ['Medium', 'Hot', 'Extra Hot'],
      sizeOptions: [
        { label: 'Regular', delta: 0 },
        { label: 'Double Fillet (+$3.50)', delta: 3.5 },
        { label: 'Combo w/ Fries (+$4.50)', delta: 4.5 }
      ]
    },
    {
      id: 'cheesy-margherita-pizza',
      name: 'Classic Cheese Pizza',
      category: 'pizza',
      price: 16.0,
      image: './assets/images/menu-2.png',
      rating: 4.9,
      reviews: '5k',
      badge: 'Popular',
      description: 'Stone-baked crust with rich San Marzano tomato sauce, stretchy mozzarella, and fragrant garden herbs.',
      spiceOptions: ['Mild', 'Chili Flakes'],
      sizeOptions: [
        { label: 'Medium (10")', delta: 0 },
        { label: 'Large (13") (+$4.00)', delta: 4.0 }
      ]
    },
    {
      id: 'bbq-crispy-pizza',
      name: 'BBQ Crispy Chicken Pizza',
      category: 'pizza',
      price: 18.5,
      image: './assets/images/menu-2.png',
      rating: 4.9,
      reviews: '1.9k',
      badge: "Chef's Pick",
      description: 'Smoky barbecue base topped with diced crispy chicken, red onions, sweetcorn, and cheddar-mozzarella blend.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: 'Medium (10")', delta: 0 },
        { label: 'Large (13") (+$4.00)', delta: 4.0 }
      ]
    },
    {
      id: 'pepperoni-crunch-pizza',
      name: 'Pepperoni Crunch Pizza',
      category: 'pizza',
      price: 19.0,
      image: './assets/images/icon-pizza.svg',
      rating: 4.8,
      reviews: '1.4k',
      badge: 'New',
      description: 'Loaded with crispy pepperoni cups, aged mozzarella, oregano, and chili-infused olive oil.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: 'Medium (10")', delta: 0 },
        { label: 'Large (13") (+$4.00)', delta: 4.0 }
      ]
    },
    {
      id: 'baked-chicken-wings',
      name: 'Baked Chicken Wings',
      category: 'chicken',
      price: 14.5,
      image: './assets/images/menu-3.png',
      rating: 4.9,
      reviews: '5k',
      badge: 'Bestseller',
      description: 'Oven-baked chicken wings glazed in smoky honey-garlic sauce with a side of cooling house ranch.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: '6 Pieces', delta: 0 },
        { label: '12 Pieces (+$9.00)', delta: 9.0 }
      ]
    },
    {
      id: 'crispy-chicken-tenders',
      name: 'Crispy Chicken Tenders',
      category: 'chicken',
      price: 11.0,
      image: './assets/images/icon-chicken.svg',
      rating: 4.8,
      reviews: '2.8k',
      badge: 'Fan Favorite',
      description: 'Hand-breaded golden chicken tenderloins served with honey mustard and smoky barbecue dips.',
      spiceOptions: ['Original', 'Spicy'],
      sizeOptions: [
        { label: '5 Pieces', delta: 0 },
        { label: '8 Pieces (+$4.50)', delta: 4.5 }
      ]
    },
    {
      id: 'peri-peri-wings',
      name: 'Peri-Peri Spicy Wings',
      category: 'chicken',
      price: 15.5,
      image: './assets/images/menu-3.png',
      rating: 4.9,
      reviews: '1.7k',
      badge: 'Spicy',
      description: 'Flame-roasted peri-peri marinated chicken wings finished with fresh lime and cooling garlic mayo.',
      spiceOptions: ['Medium', 'Hot', 'Extra Hot'],
      sizeOptions: [
        { label: '6 Pieces', delta: 0 },
        { label: '12 Pieces (+$9.50)', delta: 9.5 }
      ]
    },
    {
      id: 'seafood-pizza',
      name: 'Seafood Pizza',
      category: 'seafoods',
      price: 22.0,
      image: './assets/images/menu-4.png',
      rating: 4.9,
      reviews: '5k',
      badge: 'Signature',
      description: 'Garlic-butter prawns, tender calamari rings, capers, and melted mozzarella on a crisp stone-baked crust.',
      spiceOptions: ['Mild', 'Medium', 'Hot'],
      sizeOptions: [
        { label: 'Medium (10")', delta: 0 },
        { label: 'Large (13") (+$5.00)', delta: 5.0 }
      ]
    },
    {
      id: 'crispy-seafood-basket',
      name: 'Crispy Calamari & Prawn Basket',
      category: 'seafoods',
      price: 17.5,
      image: './assets/images/icon-seafood.svg',
      rating: 4.8,
      reviews: '1.2k',
      badge: 'Fresh Catch',
      description: 'Lightly battered prawns and golden calamari rings served with zesty tartar sauce and lemon wedges.',
      spiceOptions: ['Mild', 'Chili Dust'],
      sizeOptions: [
        { label: 'Regular', delta: 0 },
        { label: 'Sharing Platter (+$8.00)', delta: 8.0 }
      ]
    },
    {
      id: 'cheesy-garlic-bread',
      name: 'Cheesy Garlic Bread',
      category: 'bread',
      price: 7.5,
      image: './assets/images/icon-bread.svg',
      rating: 4.8,
      reviews: '2.1k',
      badge: 'Classic',
      description: 'Warm artisan baguette brushed with roasted garlic herb butter and baked under golden mozzarella.',
      spiceOptions: ['Classic Garlic', 'Chili Garlic'],
      sizeOptions: [
        { label: '4 Slices', delta: 0 },
        { label: '8 Slices (+$4.00)', delta: 4.0 }
      ]
    },
    {
      id: 'toasted-brioche-sandwich',
      name: 'Grilled Chicken Brioche',
      category: 'bread',
      price: 9.5,
      image: './assets/images/icon-bread.svg',
      rating: 4.7,
      reviews: '980',
      badge: 'Fresh Baked',
      description: 'Buttery grilled brioche bread stuffed with herb chicken, caramelized onions, and aged cheddar.',
      spiceOptions: ['Mild', 'Medium'],
      sizeOptions: [
        { label: 'Single', delta: 0 },
        { label: 'With Crispy Fries (+$3.00)', delta: 3.0 }
      ]
    },
    {
      id: 'iced-caramel-latte',
      name: 'Iced Caramel Latte',
      category: 'coffee',
      price: 5.5,
      image: './assets/images/icon-coffee.svg',
      rating: 4.8,
      reviews: '1.6k',
      badge: 'Chilled',
      description: 'Double-shot roasted espresso poured over chilled milk, ice, and house-made salted caramel drizzle.',
      spiceOptions: ['Regular Sweet', 'Less Sweet'],
      sizeOptions: [
        { label: 'Regular (12 oz)', delta: 0 },
        { label: 'Large (16 oz) (+$1.50)', delta: 1.5 }
      ]
    },
    {
      id: 'fudge-brownie-espresso',
      name: 'Warm Fudge Brownie & Espresso',
      category: 'coffee',
      price: 8.0,
      image: './assets/images/icon-coffee.svg',
      rating: 4.9,
      reviews: '1.3k',
      badge: 'Sweet Treat',
      description: 'Rich warm dark-chocolate fudge brownie paired with a fresh shot of aromatic espresso.',
      spiceOptions: ['Espresso Shot', 'Vanilla Ice Cream'],
      sizeOptions: [
        { label: 'Single Pairing', delta: 0 },
        { label: 'Double Brownie (+$3.50)', delta: 3.5 }
      ]
    }
  ],

  BLOG_POSTS: [
    {
      id: 'double-dredge-secret',
      tag: 'Recipe',
      title: 'The Double-Dredge Secret Behind Our Crispy Crunch',
      date: 'May 12, 2026',
      readTime: '4 min read',
      image: './assets/images/hero-1.jpg',
      excerpt: 'How buttermilk brining, seasoned starch, and a brief rest before frying create shatter-crisp chicken every single time.',
      paragraphs: [
        'Great crispy chicken starts long before the fryer turns on. In our Piliyandala kitchen, every chicken fillet rests in spiced buttermilk for six hours so the meat stays juicy even at high heat.',
        'The signature craggy texture comes from spooning a splash of marinade straight into the seasoned flour mix, forming tiny crunchy clusters that cling to the chicken during the second dredge.'
      ],
      steps: [
        'Brine chicken fillets in buttermilk, smoked paprika, garlic powder, and salt for 4–6 hours.',
        'Whisk all-purpose flour with 25% cornstarch, black pepper, and cayenne; drizzle 2 tbsp buttermilk into the flour to create crags.',
        'Dredge firmly, rest on a wire rack for 10 minutes so the coating hydrates, then fry at 175°C until golden.'
      ],
      relatedCategory: 'burger'
    },
    {
      id: 'smoked-garlic-sauce',
      tag: 'Kitchen Tips',
      title: 'Crafting Our Signature Smoked Garlic Burger Sauce',
      date: 'April 28, 2026',
      readTime: '3 min read',
      image: './assets/images/menu-banner.jpg',
      excerpt: 'Balance richness, tang, and subtle smoky heat in five minutes with our house-favorite burger spread.',
      paragraphs: [
        'A crispy chicken burger needs a sauce that cuts through crunch without making the toasted brioche bun soggy. Our smoked garlic aioli balances creamy mayonnaise with finely minced pickled gherkins, roasted garlic, and fresh lime.',
        'Always toast the cut sides of your brioche bun with a light brush of butter first—it forms a crisp moisture barrier that holds sauces cleanly to the last bite.'
      ],
      steps: [
        'Roast a whole head of garlic wrapped in foil with olive oil for 30 minutes until sweet and spreadable.',
        'Whisk 4 cloves roasted garlic with 1/2 cup mayo, 1 tbsp finely diced pickles, 1 tsp Dijon mustard, and 1/2 tsp smoked paprika.',
        'Finish with fresh lime juice and chill for 20 minutes before spreading on warm toasted buns.'
      ],
      relatedCategory: 'chicken'
    },
    {
      id: 'stone-baked-crust',
      tag: 'Behind the Scenes',
      title: 'How We Prep Fresh Stone-Baked Dough Every Day',
      date: 'April 10, 2026',
      readTime: '5 min read',
      image: './assets/images/schedule-banner.jpg',
      excerpt: 'Inside our 24-hour cold fermentation routine for airy, blistered crusts on our Seafood and BBQ Chicken pizzas.',
      paragraphs: [
        'Instead of rushing dough with heavy yeast, we ferment every batch slowly in cold storage for 24 hours. Slow fermentation breaks down complex starches into natural sugars that caramelize into golden blisters.',
        'Right before service, each dough ball is hand-stretched—never rolled flat—so air pockets migrate toward the outer rim for a light, crisp bite.'
      ],
      steps: [
        'Combine high-protein flour, 65% cold water, sea salt, olive oil, and a pinch of instant yeast.',
        'Bulk rest 1 hour, divide into 240g dough balls, and cold-ferment for 24 hours.',
        'Bring to room temperature 90 minutes before baking on a blazing-hot stone at max oven heat.'
      ],
      relatedCategory: 'pizza'
    }
  ],

  PROMO_CODES: {
    CRISPY10: { code: 'CRISPY10', label: '10% off any order', percent: 10, minSubtotal: 0 },
    WEEKEND20: { code: 'WEEKEND20', label: '20% off orders over $40', percent: 20, minSubtotal: 40 }
  },

  FAQ_ITEMS: [
    {
      q: 'What are your opening hours?',
      a: 'We are open Monday through Friday from 4:00 PM to 12:00 AM, and Saturday from 7:00 AM to 12:00 PM. We are closed on Sundays.'
    },
    {
      q: 'Where do you deliver?',
      a: 'We deliver hot across Piliyandala, Gonamadiththa, Maharagama, Kesbewa, and Boralesgamuwa within 25–35 minutes. Orders of $30 or more qualify for free delivery.'
    },
    {
      q: 'Can I reserve a table for a large group or birthday?',
      a: 'Yes! Use the Make a Reservation section to book for up to 10+ guests and add your celebration details in the special requests field, or call +94 76 688 9001.'
    },
    {
      q: 'What promo codes can I use online?',
      a: 'Use CRISPY10 for 10% off any order, or WEEKEND20 for 20% off orders of $40 and above inside the Crispy Cart drawer.'
    },
    {
      q: 'How do I pay for online orders?',
      a: 'You can pay via Cash on Delivery, Card at the Door, or Pay at Counter when choosing Self-Pickup.'
    }
  ],

  TIME_SLOTS: {
    weekday: [
      '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
      '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM',
      '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM',
      '10:00 PM', '10:30 PM', '11:00 PM'
    ],
    saturday: [
      '07:00 AM', '07:30 AM', '08:00 AM', '08:30 AM',
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM'
    ]
  }
});
