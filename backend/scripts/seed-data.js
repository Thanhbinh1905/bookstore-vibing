var SEEDED_ORDER_PREFIX = "QB-SEED-";

var categories = [
  {
    name: "Technical",
    slug: "technical",
    description: "Programming, software architecture, DevOps, cloud, data, and system design books.",
    sortOrder: 10,
  },
  {
    name: "Business",
    slug: "business",
    description: "Strategy, operations, startup execution, sales, and commercial thinking.",
    sortOrder: 20,
  },
  {
    name: "Self-help",
    slug: "self-help",
    description: "Personal growth, habits, focus, and better decision making for modern work.",
    sortOrder: 30,
  },
  {
    name: "Fiction",
    slug: "fiction",
    description: "Contemporary fiction, fantasy, literary works, and page-turning stories.",
    sortOrder: 40,
  },
  {
    name: "Children",
    slug: "children",
    description: "Illustrated books, bedtime stories, family reading, and early learning titles.",
    sortOrder: 50,
  },
  {
    name: "Education",
    slug: "education",
    description: "Language learning, references, study skills, and academic support titles.",
    sortOrder: 60,
  },
  {
    name: "Design",
    slug: "design",
    description: "Design thinking, UX, visual systems, branding, and creative craft.",
    sortOrder: 70,
  },
  {
    name: "Finance",
    slug: "finance",
    description: "Personal finance, investing, accounting literacy, and corporate finance.",
    sortOrder: 80,
  },
  {
    name: "History",
    slug: "history",
    description: "World history, biographies, turning points, and long-view context for readers.",
    sortOrder: 90,
  },
  {
    name: "Science",
    slug: "science",
    description: "Popular science, data-driven curiosity, and scientific literacy for everyone.",
    sortOrder: 100,
  },
  {
    name: "Wellness",
    slug: "wellness",
    description: "Mental health, nutrition, recovery, movement, and sustainable wellbeing.",
    sortOrder: 110,
  },
  {
    name: "Leadership",
    slug: "leadership",
    description: "People management, communication, culture design, and leadership judgment.",
    sortOrder: 120,
  },
];

var users = [
  {
    name: "Demo User",
    email: "user@qb-bookstore.local",
    password: "User123!",
    phone: "0901000101",
    address: "12 Nguyen Hue, Ben Nghe Ward, District 1, Ho Chi Minh City",
  },
  {
    name: "Linh Tran",
    email: "linh.tran@qb-bookstore.local",
    password: "User123!",
    phone: "0902000102",
    address: "88 Vo Van Tan, District 3, Ho Chi Minh City",
  },
  {
    name: "Minh Nguyen",
    email: "minh.nguyen@qb-bookstore.local",
    password: "User123!",
    phone: "0903000103",
    address: "21 Phan Dinh Phung, Phu Nhuan District, Ho Chi Minh City",
  },
  {
    name: "Thanh Le",
    email: "thanh.le@qb-bookstore.local",
    password: "User123!",
    phone: "0904000104",
    address: "55 Le Van Sy, Tan Binh District, Ho Chi Minh City",
  },
  {
    name: "Quynh Pham",
    email: "quynh.pham@qb-bookstore.local",
    password: "User123!",
    phone: "0905000105",
    address: "9 Tran Hung Dao, Hai Chau District, Da Nang",
  },
  {
    name: "Bao Hoang",
    email: "bao.hoang@qb-bookstore.local",
    password: "User123!",
    phone: "0906000106",
    address: "103 Nguyen Thi Minh Khai, Ninh Kieu District, Can Tho",
  },
  {
    name: "Hanh Vo",
    email: "hanh.vo@qb-bookstore.local",
    password: "User123!",
    phone: "0907000107",
    address: "7 Ly Thuong Kiet, Vung Tau City, Ba Ria - Vung Tau",
  },
  {
    name: "Tien Bui",
    email: "tien.bui@qb-bookstore.local",
    password: "User123!",
    phone: "0908000108",
    address: "31 Tran Phu, Nha Trang City, Khanh Hoa",
  },
  {
    name: "Khanh Do",
    email: "khanh.do@qb-bookstore.local",
    password: "User123!",
    phone: "0909000109",
    address: "4 Ngo Duc Ke, Quy Nhon City, Binh Dinh",
  },
  {
    name: "Trang Duong",
    email: "trang.duong@qb-bookstore.local",
    password: "User123!",
    phone: "0910000110",
    address: "102 Bach Dang, Hai Chau District, Da Nang",
  },
  {
    name: "Nam Phan",
    email: "nam.phan@qb-bookstore.local",
    password: "User123!",
    phone: "0911000111",
    address: "18 Tran Quoc Toan, Hoan Kiem District, Ha Noi",
  },
  {
    name: "Vy Truong",
    email: "vy.truong@qb-bookstore.local",
    password: "User123!",
    phone: "0912000112",
    address: "44 Kim Ma, Ba Dinh District, Ha Noi",
  },
];

var admins = [
  { name: "Demo Admin", email: "admin@qb-bookstore.local", password: "Admin123!", role: "Owner" },
  { name: "Demo Manager", email: "manager@qb-bookstore.local", password: "Manager123!", role: "Manager" },
  { name: "Demo Staff", email: "staff@qb-bookstore.local", password: "Staff123!", role: "Staff" },
];

var categoryConfigs = [
  {
    slug: "technical",
    publishers: ["O'Reilly Media", "Addison-Wesley", "Manning", "Pragmatic Bookshelf"],
    topics: [
      "TypeScript", "JavaScript", "Node.js", "React", "System Design", "Distributed Systems", "Docker", "Kubernetes", "Data Engineering", "Python", "Prompt Engineering", "API Design", "DevOps", "PostgreSQL", "MongoDB", "Microservices", "Testing"
    ],
    subtitles: [
      "Production Patterns", "Field Guide", "at Scale", "for Teams", "Workshop", "Playbook", "Handbook", "in Practice", "Essentials", "Deep Dive", "for Builders", "Blueprints", "Cookbook", "Masterclass", "Workflow", "from Zero to Pro", "Reference"
    ],
    authors: ["Ava Martin", "Daniel Cole", "Ethan Wright", "Mia Foster", "Noah Bennett", "Sophie Reed"],
    tags: [["engineering", "staff-pick"], ["backend", "best-seller"], ["architecture"], ["cloud", "operations"]],
    priceRange: [560000, 1280000],
    pagesRange: [220, 760],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "business",
    publishers: ["Harvard Business Review Press", "Portfolio", "Penguin Business", "Crown Business"],
    topics: [
      "Go-to-Market", "Operating Rhythm", "B2B Sales", "Customer Discovery", "Pricing Strategy", "Brand Positioning", "Negotiation", "Business Models", "Retail Operations", "Product Strategy", "Growth Loops", "Founder Finance", "Service Quality", "Marketplace Strategy", "Partnerships", "International Expansion", "Commercial Leadership"
    ],
    subtitles: [
      "for Ambitious Teams", "in Action", "that Scale", "without Chaos", "for the Modern Operator", "from Idea to Execution", "with Discipline", "for Founders", "that Actually Works", "for New Managers", "in Southeast Asia", "for Growing Companies", "from Scratch", "for Revenue Teams", "for Operators", "Under Pressure", "for Long-Term Advantage"
    ],
    authors: ["Grace Turner", "Liam Carter", "Hannah Brooks", "Leo Murphy", "Ella Cooper", "Oliver Gray"],
    tags: [["strategy", "best-seller"], ["startup"], ["management"], ["growth", "staff-pick"]],
    priceRange: [420000, 980000],
    pagesRange: [200, 460],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "self-help",
    publishers: ["Avery", "TarcherPerigee", "Hay House", "Random House"],
    topics: [
      "Focus", "Habits", "Decision Making", "Deep Work", "Calm Mind", "Resilience", "Personal Systems", "Career Clarity", "Morning Routines", "Boundaries", "Confidence", "Writing Practice", "Learning Faster", "Digital Discipline", "Energy Management", "Intentional Living", "Better Conversations"
    ],
    subtitles: [
      "for Busy Professionals", "that Stick", "Every Day", "for the Real World", "without Burnout", "for Creative People", "for a Better Week", "that Last", "Step by Step", "for Work and Life", "with Less Noise", "for Modern Life", "in 90 Days", "for Better Results", "at Your Own Pace", "for Sustainable Change", "with Practical Tools"
    ],
    authors: ["Nora Hayes", "Mason Price", "Zoe Carter", "Jack Turner", "Emily Ward", "Logan Ross"],
    tags: [["productivity", "best-seller"], ["habits"], ["mindset"], ["wellbeing", "staff-pick"]],
    priceRange: [320000, 760000],
    pagesRange: [180, 360],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "fiction",
    publishers: ["Riverhead Books", "Vintage", "HarperCollins", "Picador"],
    topics: [
      "The Last Archive", "Lanterns at Winter Bay", "A Map of Quiet Streets", "Cloud City Letters", "Midnight Orchard", "The Fourth Passenger", "When the River Returns", "The Seventh House", "Paper Boats in Autumn", "The Museum of Lost Summers", "Before the Stormlight", "A Thread of Salt", "Night Train to Solace", "The Borrowed Horizon", "Sea of Small Fires", "A City Built on Rain", "The House That Remembered"
    ],
    subtitles: [
      "A Novel", "Stories from the Edge of Home", "and Other Tales", "A Family Chronicle", "A Literary Mystery", "A Coming-of-Age Story", "A Winter Novel", "A Novel of Return", "A Contemporary Fable", "A Story of Memory", "A Quiet Epic", "A Novel of Second Chances", "A Journey in Fragments", "A Tale of Belonging", "A Novel of Hope", "A Story of Distance", "A Modern Classic"
    ],
    authors: ["Clara Bennett", "Julian Hart", "Isla Morgan", "Theo Sinclair", "Ruby Collins", "Finn Harper"],
    tags: [["literary"], ["contemporary", "staff-pick"], ["mystery"], ["fantasy", "best-seller"]],
    priceRange: [260000, 620000],
    pagesRange: [220, 520],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "children",
    publishers: ["Scholastic", "Walker Books", "Puffin", "Candlewick Press"],
    topics: [
      "Milo and the Moon Kite", "The Little Library Bus", "Nina's Forest Picnic", "Captain Tofu", "The Secret of Mango Street", "Goodnight Harbor", "Panda's Paper Airplane", "Benny Builds a Robot", "The Whale in the Window", "Princess of Tiny Planets", "Ruby and the Rain Drum", "The Colorful Treehouse", "Max and the Missing Map", "The Bakery on Cloud Hill", "Luna's First Garden", "Oliver and the Brave Umbrella", "A Song for Little Fox"
    ],
    subtitles: [
      "An Illustrated Story", "A Bedtime Adventure", "for Early Readers", "A Picture Book", "A Family Favorite", "An Imagination Tale", "A Gentle Story", "for Curious Kids", "A Bright Adventure", "A Read-Aloud Book", "A Story About Friendship", "An Early Chapter Book", "for Growing Minds", "A Small Big Adventure", "A Cozy Story", "for Ages 5+", "A Heartwarming Tale"
    ],
    authors: ["Maya Clark", "Henry Stone", "Ari Lane", "Bella Foster", "Theo Moss", "Lucy Scott"],
    tags: [["family-reading"], ["illustrated", "staff-pick"], ["early-reader"], ["best-seller", "bedtime"]],
    priceRange: [180000, 420000],
    pagesRange: [24, 160],
    language: "English",
    ageRange: "Children",
  },
  {
    slug: "education",
    publishers: ["Cambridge University Press", "Oxford University Press", "DK", "Pearson"],
    topics: [
      "English Grammar", "Academic Writing", "Study Skills", "World Atlas", "Biology Essentials", "Exam Strategy", "Critical Reading", "Math Review", "Public Speaking", "Research Methods", "Vocabulary Builder", "Learning How to Learn", "Geography Skills", "Project-Based Learning", "Science Revision", "Classroom Leadership", "University Readiness"
    ],
    subtitles: [
      "for Independent Learners", "Workbook", "for Secondary Students", "Step by Step", "for Better Scores", "Reference Guide", "for the Modern Classroom", "Practice Book", "for Teen Learners", "with Clear Examples", "Revision Companion", "for Self-Study", "Foundations", "in Action", "for Academic Success", "Toolkit", "for Lifelong Learning"
    ],
    authors: ["Sarah Young", "David Owen", "Lila Brooks", "Marcus Lee", "Rachel Bennett", "Tom Walker"],
    tags: [["study-skills"], ["reference"], ["exam-prep", "best-seller"], ["student", "staff-pick"]],
    priceRange: [240000, 680000],
    pagesRange: [140, 420],
    language: "English",
    ageRange: "Teen",
  },
  {
    slug: "design",
    publishers: ["A Book Apart", "Gestalten", "Rockport", "Princeton Architectural Press"],
    topics: [
      "Design Systems", "Typography", "Brand Narratives", "UX Research", "Visual Rhythm", "Content Design", "Color Thinking", "Illustration Workflow", "Service Design", "Motion Basics", "Creative Direction", "Portfolio Storytelling", "Wireframes", "Interface Writing", "Icon Craft", "Workshop Sketching", "Design Critique"
    ],
    subtitles: [
      "for Digital Teams", "from Idea to Interface", "for Better Products", "Playbook", "in Practice", "for Human-Centered Work", "with Case Studies", "for Creative Operators", "Essentials", "Toolkit", "for Startups", "with Modern Examples", "Reference", "that Converts", "for Better Interfaces", "Studio Notes", "for Designers"
    ],
    authors: ["Ivy Coleman", "Oscar Hayes", "Leah Brooks", "Eli Foster", "Hazel Reed", "Kai Turner"],
    tags: [["design-systems", "staff-pick"], ["ux"], ["branding"], ["visual-design", "best-seller"]],
    priceRange: [380000, 920000],
    pagesRange: [180, 380],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "finance",
    publishers: ["Wiley", "McGraw-Hill", "Portfolio", "Kogan Page"],
    topics: [
      "Personal Budgeting", "Long-Term Investing", "Financial Statements", "Cash Flow", "Startup Metrics", "Retirement Basics", "Risk Thinking", "Corporate Valuation", "Retail Margin", "Debt Management", "Behavioral Finance", "Financial Planning", "Market Cycles", "Small Business Finance", "Money Habits", "Capital Allocation", "Finance for Operators"
    ],
    subtitles: [
      "Made Practical", "for Busy People", "Essentials", "for Founders", "that Makes Sense", "Step by Step", "for New Managers", "Workbook", "in Plain Language", "for Families", "without Jargon", "Playbook", "for Growth", "Reference", "for Better Decisions", "Quick Guide", "for Real Life"
    ],
    authors: ["Ethan Wells", "Mila Grant", "Adam Brooks", "Eva Porter", "Nathan Reed", "Olivia Ross"],
    tags: [["investing", "best-seller"], ["accounting"], ["personal-finance"], ["operators", "staff-pick"]],
    priceRange: [340000, 880000],
    pagesRange: [180, 420],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "history",
    publishers: ["Penguin History", "Basic Books", "Allen Lane", "Vintage"],
    topics: [
      "Trade Routes", "Empires of Spice", "Cities of the Sea", "The Printing Age", "Revolutions", "Frontier Kingdoms", "The Long Peace", "Women in History", "Maps that Changed the World", "The Silk Road", "Industrial Turning Points", "History of Ideas", "The Great Expeditions", "Lives of Reformers", "Rivers and Civilizations", "History of Commerce", "Age of Discovery"
    ],
    subtitles: [
      "A Global History", "and the Making of the Modern World", "for Curious Readers", "A Reader's Guide", "from the Ground Up", "in 17 Chapters", "and Other Turning Points", "for Modern Thinkers", "A Narrative History", "Through Human Stories", "A Compact History", "A Richly Told Account", "from Archives to Action", "That Shaped Nations", "A People's History", "Across Continents", "Then and Now"
    ],
    authors: ["Harriet Cole", "Patrick Doyle", "Mina Lewis", "George Walker", "Anna Foster", "Samuel Clarke"],
    tags: [["history"], ["world-history", "staff-pick"], ["biography"], ["best-seller", "non-fiction"]],
    priceRange: [360000, 860000],
    pagesRange: [240, 560],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "science",
    publishers: ["Penguin Press", "W. W. Norton", "MIT Press", "National Geographic"],
    topics: [
      "Space Weather", "The Human Brain", "The Hidden Ocean", "Quantum Curiosity", "Climate Signals", "Bird Migration", "Microbes", "Time and Physics", "The Living Cell", "Science of Sleep", "Volcanoes", "Artificial Life", "The Mathematics of Everyday Life", "Weather Systems", "DNA Stories", "Energy Transitions", "Nature's Patterns"
    ],
    subtitles: [
      "Explained Clearly", "for Curious Minds", "A Popular Science Guide", "and Other Surprises", "in Plain English", "for Everyday Readers", "Through Real Stories", "without the Jargon", "A Field Guide", "for the Next Generation", "Step by Step", "Across the Planet", "for Modern Learners", "A Visual Companion", "A Reader's Journey", "That Shape Our World", "for Everyone"
    ],
    authors: ["Aiden Wells", "Violet Price", "Sophie Lane", "Luke Palmer", "Naomi Reed", "Ethan Scott"],
    tags: [["popular-science", "best-seller"], ["nature"], ["physics"], ["biology", "staff-pick"]],
    priceRange: [300000, 820000],
    pagesRange: [180, 460],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "wellness",
    publishers: ["Sounds True", "Balance", "Bluebird", "Rodale"],
    topics: [
      "Stress Recovery", "Mindful Eating", "Rest", "Strength and Mobility", "Anxiety Tools", "Digital Rest", "Breathwork", "Healthy Routines", "Sleep Reset", "Gentle Fitness", "Emotional Balance", "Walking for Health", "Body Awareness", "Healthy Workdays", "Calm for Parents", "Joyful Movement", "Holistic Wellness"
    ],
    subtitles: [
      "for Everyday Life", "without Extremes", "A Practical Guide", "Step by Step", "for Busy People", "in Small Habits", "that You Can Keep", "for Better Energy", "from Morning to Night", "with Science and Compassion", "A Gentle Toolkit", "for Sustainable Health", "in Real Homes", "for Modern Families", "with Care", "from Burnout to Balance", "for Long-Term Wellbeing"
    ],
    authors: ["Mila Hart", "James Porter", "Aria Turner", "Caleb Brooks", "Nina Reed", "Owen Foster"],
    tags: [["wellbeing"], ["mental-health", "staff-pick"], ["sleep"], ["best-seller", "habits"]],
    priceRange: [280000, 720000],
    pagesRange: [180, 360],
    language: "English",
    ageRange: "Adult",
  },
  {
    slug: "leadership",
    publishers: ["Harper Business", "Portfolio", "Page Two", "Jossey-Bass"],
    topics: [
      "Coaching Conversations", "Feedback", "Hiring Judgment", "Team Health", "Difficult Meetings", "Manager Onboarding", "High-Trust Teams", "Decision Quality", "Executive Presence", "Remote Leadership", "Conflict Navigation", "Career Ladders", "Leader Communication", "Leading Through Change", "Performance Rituals", "Coaching Managers", "Operational Leadership"
    ],
    subtitles: [
      "for Modern Managers", "in Practice", "that Builds Trust", "for Growing Teams", "without the Drama", "Playbook", "for Better Outcomes", "with Clarity", "for New Leaders", "Across Hybrid Teams", "A Practical Guide", "That Actually Helps", "Toolkit", "for Real Organizations", "with Better Habits", "for High Standards", "from the Front Line"
    ],
    authors: ["Emma Lewis", "Ryan Blake", "Julia Hart", "Evan Turner", "Stella Brooks", "Levi Carter"],
    tags: [["leadership", "staff-pick"], ["management"], ["communication"], ["best-seller", "teamwork"]],
    priceRange: [360000, 900000],
    pagesRange: [200, 420],
    language: "English",
    ageRange: "Adult",
  },
];

function formatNumber(number, size) {
  return String(number).padStart(size, "0");
}

function makeIsbn(index) {
  return `9781${formatNumber(index + 1, 9)}`;
}

function makeSlug(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pick(array, index) {
  return array[index % array.length];
}

function makePrice(range, index) {
  var min = range[0];
  var max = range[1];
  var steps = 17;
  var ratio = index / Math.max(steps - 1, 1);
  var raw = min + Math.round((max - min) * ratio);
  return Math.round(raw / 5000) * 5000;
}

function makePages(range, index) {
  var min = range[0];
  var max = range[1];
  var steps = 17;
  var ratio = index / Math.max(steps - 1, 1);
  return min + Math.round((max - min) * ratio);
}

function makePublishDate(categoryIndex, itemIndex) {
  var year = 2011 + ((categoryIndex * 3 + itemIndex) % 13);
  var month = ((itemIndex * 2 + categoryIndex) % 12) + 1;
  var day = ((itemIndex * 3 + categoryIndex) % 27) + 1;
  return `${year}-${formatNumber(month, 2)}-${formatNumber(day, 2)}`;
}

function buildBooks() {
  var generatedBooks = [];
  var globalIndex = 0;

  categoryConfigs.forEach(function (config, categoryIndex) {
    config.topics.forEach(function (topic, itemIndex) {
      var titleBase = config.slug === "fiction" || config.slug === "children"
        ? topic
        : `${topic}: ${pick(config.subtitles, itemIndex)}`;
      var title = config.slug === "fiction" || config.slug === "children"
        ? `${titleBase}`
        : titleBase;
      var isbn = makeIsbn(globalIndex);
      var description = `${title} is a curated ${config.slug} title for QB BookStore, written to feel like a live catalog entry with a clear angle, real-world positioning, and practical value for its target reader.`;
      var stock = 6 + ((globalIndex * 7) % 42);
      var cost = Math.round(makePrice(config.priceRange, itemIndex) * 0.58 / 5000) * 5000;

      generatedBooks.push({
        title: title,
        author: pick(config.authors, itemIndex),
        price: makePrice(config.priceRange, itemIndex),
        image_src: `https://picsum.photos/seed/${config.slug}-${makeSlug(topic)}/600/800`,
        book_detail_src: `https://openlibrary.org/search?isbn=${isbn}`,
        isbn_13: isbn,
        publisher: pick(config.publishers, itemIndex),
        publish_date: makePublishDate(categoryIndex, itemIndex),
        pages: makePages(config.pagesRange, itemIndex),
        categorySlug: config.slug,
        description: description,
        sku: `QB-${config.slug.toUpperCase()}-${formatNumber(itemIndex + 1, 3)}`,
        tags: pick(config.tags, itemIndex),
        attributes: {
          format: itemIndex % 4 === 0 ? "Hardcover" : itemIndex % 5 === 0 ? "eBook" : "Paperback",
          language: config.language,
          ageRange: config.ageRange,
          edition: itemIndex % 6 === 0 ? "Collector's Edition" : itemIndex % 3 === 0 ? "2nd Edition" : "",
          condition: "New",
        },
        stock: stock,
        lowStockThreshold: config.slug === "children" ? 10 : 7,
        cost: cost,
        active: globalIndex % 29 !== 0,
      });

      globalIndex += 1;
    });
  });

  return generatedBooks;
}

var books = buildBooks();

function daysAgo(numberOfDays) {
  var value = new Date();
  value.setDate(value.getDate() - numberOfDays);
  value.setHours(9 + (numberOfDays % 8), (numberOfDays * 7) % 60, 0, 0);
  return value;
}

function buildTimeline(userId, status, createdAt) {
  var events = [
    {
      status: "Pending",
      actorId: userId,
      actorRole: "Client",
      note: "Order received",
      createdAt: createdAt,
    },
  ];

  if (["Confirmed", "Shipping", "Completed"].includes(status)) {
    events.push({
      status: "Confirmed",
      actorId: "seed-manager",
      actorRole: "Manager",
      note: "Payment and stock confirmed",
      createdAt: new Date(createdAt.getTime() + 3 * 60 * 60 * 1000),
    });
  }

  if (["Shipping", "Completed"].includes(status)) {
    events.push({
      status: "Shipping",
      actorId: "seed-staff",
      actorRole: "Staff",
      note: "Parcel handed to carrier",
      createdAt: new Date(createdAt.getTime() + 26 * 60 * 60 * 1000),
    });
  }

  if (status === "Completed") {
    events.push({
      status: "Completed",
      actorId: "seed-staff",
      actorRole: "Staff",
      note: "Order delivered successfully",
      createdAt: new Date(createdAt.getTime() + 72 * 60 * 60 * 1000),
    });
  }

  if (status === "Cancelled") {
    events.push({
      status: "Cancelled",
      actorId: "seed-manager",
      actorRole: "Manager",
      note: "Cancelled due to customer request",
      createdAt: new Date(createdAt.getTime() + 8 * 60 * 60 * 1000),
    });
  }

  return events;
}

function buildSeedOrders(seedUsers, seedBooks) {
  var statuses = [
    "Completed", "Completed", "Completed", "Completed", "Completed", "Completed",
    "Shipping", "Shipping",
    "Confirmed", "Confirmed",
    "Pending",
    "Cancelled",
  ];
  var paymentMethods = ["Cash on delivery", "Bank transfer", "E-wallet"];
  var deliveryNotes = [
    "Call before delivery",
    "Office reception after 10am",
    "Gift wrap if possible",
    "Leave at front desk",
    "Weekend delivery preferred",
    "No note",
  ];
  var orders = [];

  for (var index = 0; index < 60; index += 1) {
    var user = seedUsers[index % seedUsers.length];
    var status = statuses[index % statuses.length];
    var itemCount = 1 + (index % 4);
    var items = [];

    for (var itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
      var book = seedBooks[(index * 7 + itemIndex * 13) % seedBooks.length];
      var quantity = 1 + ((index + itemIndex) % 3);
      items.push({
        bookID: String(book._id),
        title: book.title,
        author: book.author,
        imgSrc: book.image_src,
        price: book.price,
        orderQuantity: quantity,
      });
    }

    var totalMoney = items.reduce(function (sum, item) {
      return sum + item.price * item.orderQuantity;
    }, 0);
    var createdAt = daysAgo((index * 2) % 84);
    var timeline = buildTimeline(String(user._id), status, createdAt);
    var lastEvent = timeline[timeline.length - 1];

    orders.push({
      orderCode: `${SEEDED_ORDER_PREFIX}${formatNumber(index + 1, 4)}`,
      userID: user._id,
      orderBooks: items,
      totalMoney: totalMoney,
      status: status,
      paymentMethod: paymentMethods[index % paymentMethods.length],
      deliveryNote: deliveryNotes[index % deliveryNotes.length] === "No note" ? "" : deliveryNotes[index % deliveryNotes.length],
      shippingAddress: user.address,
      customerSnapshot: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
      timeline: timeline,
      createdAt: createdAt,
      updatedAt: lastEvent.createdAt,
    });
  }

  return orders;
}

module.exports = {
  SEEDED_ORDER_PREFIX: SEEDED_ORDER_PREFIX,
  categories: categories,
  books: books,
  users: users,
  admins: admins,
  buildSeedOrders: buildSeedOrders,
};
