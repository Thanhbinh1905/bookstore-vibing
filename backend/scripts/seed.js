require("dotenv").config();

var bcryptjs = require("bcryptjs");
var mongoose = require("mongoose");

var Books = require("../models/booksModel");
var Categories = require("../models/categoriesModel");
var Users = require("../models/usersModel");
var Admins = require("../models/adminsModel");

var mongoUrl = process.env.MONGODB_CONNECTION_URL || "mongodb://localhost:27017/qb_bookstore";

var categories = [
  {
    name: "Technical",
    slug: "technical",
    description: "Programming, software architecture, DevOps, data, and system design books.",
    sortOrder: 10,
  },
  {
    name: "Business",
    slug: "business",
    description: "Strategy, startups, management, and commercial thinking.",
    sortOrder: 20,
  },
  {
    name: "Self-help",
    slug: "self-help",
    description: "Personal growth, productivity, habits, and decision making.",
    sortOrder: 30,
  },
  {
    name: "Fiction",
    slug: "fiction",
    description: "Novels, classics, fantasy, and contemporary storytelling.",
    sortOrder: 40,
  },
  {
    name: "Children",
    slug: "children",
    description: "Books for early readers, family reading, and young learners.",
    sortOrder: 50,
  },
  {
    name: "Education",
    slug: "education",
    description: "Learning resources, references, and academic support titles.",
    sortOrder: 60,
  },
];

var books = [
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    price: 875000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780132350884",
    isbn_13: "9780132350884",
    publisher: "Prentice Hall",
    publish_date: "2008-08-01",
    pages: 464,
    categorySlug: "technical",
    tags: ["software-engineering", "staff-pick"],
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt, David Thomas",
    price: 1000000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780135957059",
    isbn_13: "9780135957059",
    publisher: "Addison-Wesley",
    publish_date: "2019-09-13",
    pages: 352,
    categorySlug: "technical",
    tags: ["software-engineering", "best-seller"],
  },
  {
    title: "Design Patterns",
    author: "Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides",
    price: 1125000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780201633610-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780201633610",
    isbn_13: "9780201633610",
    publisher: "Addison-Wesley",
    publish_date: "1994-10-31",
    pages: 395,
    categorySlug: "technical",
    tags: ["architecture", "classic"],
  },
  {
    title: "Refactoring",
    author: "Martin Fowler",
    price: 1200000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780134757599-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780134757599",
    isbn_13: "9780134757599",
    publisher: "Addison-Wesley",
    publish_date: "2018-11-20",
    pages: 448,
    categorySlug: "technical",
    tags: ["software-engineering"],
  },
  {
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    price: 750000,
    image_src: "https://covers.openlibrary.org/b/isbn/9781491924464-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9781491924464",
    isbn_13: "9781491924464",
    publisher: "O'Reilly Media",
    publish_date: "2020-01-28",
    pages: 280,
    categorySlug: "technical",
    tags: ["javascript", "beginner-friendly"],
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    price: 625000,
    image_src: "https://covers.openlibrary.org/b/isbn/9781593279509-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9781593279509",
    isbn_13: "9781593279509",
    publisher: "No Starch Press",
    publish_date: "2018-12-04",
    pages: 472,
    categorySlug: "technical",
    tags: ["javascript", "beginner-friendly"],
  },
  {
    title: "MongoDB: The Definitive Guide",
    author: "Shannon Bradshaw, Eoin Brazil, Kristina Chodorow",
    price: 825000,
    image_src: "https://covers.openlibrary.org/b/isbn/9781491954461-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9781491954461",
    isbn_13: "9781491954461",
    publisher: "O'Reilly Media",
    publish_date: "2019-12-09",
    pages: 514,
    categorySlug: "technical",
    tags: ["database", "mongodb"],
  },
  {
    title: "Node.js Design Patterns",
    author: "Mario Casciaro, Luciano Mammino",
    price: 1050000,
    image_src: "https://covers.openlibrary.org/b/isbn/9781839214110-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9781839214110",
    isbn_13: "9781839214110",
    publisher: "Packt Publishing",
    publish_date: "2020-07-29",
    pages: 660,
    categorySlug: "technical",
    tags: ["nodejs", "architecture"],
  },
  {
    title: "The Lean Startup",
    author: "Eric Ries",
    price: 700000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780307887894",
    isbn_13: "9780307887894",
    publisher: "Crown Business",
    publish_date: "2011-09-13",
    pages: 336,
    categorySlug: "business",
    tags: ["startup", "best-seller"],
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    price: 650000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780735211292",
    isbn_13: "9780735211292",
    publisher: "Avery",
    publish_date: "2018-10-16",
    pages: 320,
    categorySlug: "self-help",
    tags: ["habits", "productivity", "best-seller"],
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    price: 475000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780547928227",
    isbn_13: "9780547928227",
    publisher: "Mariner Books",
    publish_date: "2012-09-18",
    pages: 300,
    categorySlug: "fiction",
    tags: ["fantasy", "classic"],
  },
  {
    title: "Charlotte's Web",
    author: "E. B. White",
    price: 325000,
    image_src: "https://covers.openlibrary.org/b/isbn/9780061124952-L.jpg",
    book_detail_src: "https://openlibrary.org/isbn/9780061124952",
    isbn_13: "9780061124952",
    publisher: "HarperCollins",
    publish_date: "2012-04-10",
    pages: 192,
    categorySlug: "children",
    tags: ["classic", "family-reading"],
  },
];

var users = [
  {
    name: "Demo User",
    email: "user@qb-bookstore.local",
    password: "User123!",
  },
];

var admins = [
  {
    name: "Demo Admin",
    email: "admin@qb-bookstore.local",
    password: "Admin123!",
    role: "Owner",
  },
  {
    name: "Demo Manager",
    email: "manager@qb-bookstore.local",
    password: "Manager123!",
    role: "Manager",
  },
  {
    name: "Demo Staff",
    email: "staff@qb-bookstore.local",
    password: "Staff123!",
    role: "Staff",
  },
];

function hashPassword(password) {
  return bcryptjs.hash(password, 10);
}

async function seedBooks() {
  for (var book of books) {
    var category = await Categories.findOne({ slug: book.categorySlug || "technical" });
    var bookData = { ...book };
    delete bookData.categorySlug;
    bookData.category = category ? category.name : "Technical";
    bookData.primaryCategoryId = category ? category._id : null;
    bookData.categoryIds = category ? [category._id] : [];

    await Books.updateOne(
      { isbn_13: book.isbn_13 },
      { $set: bookData },
      { upsert: true }
    );
  }
}

async function seedCategories() {
  for (var category of categories) {
    await Categories.updateOne(
      { slug: category.slug },
      { $set: { ...category, level: 0, isActive: true, isPublic: true } },
      { upsert: true }
    );
  }
}

async function seedUsers() {
  for (var user of users) {
    var hashedPassword = await hashPassword(user.password);
    await Users.updateOne(
      { email: user.email },
      {
        $set: {
          name: user.name,
          email: user.email,
          password: hashedPassword,
        },
      },
      { upsert: true }
    );
  }
}

async function seedAdmins() {
  for (var admin of admins) {
    var hashedPassword = await hashPassword(admin.password);
    await Admins.updateOne(
      { email: admin.email },
      {
        $set: {
          name: admin.name,
          email: admin.email,
          password: hashedPassword,
          role: admin.role,
        },
      },
      { upsert: true }
    );
  }
}

async function seed() {
  await mongoose.connect(mongoUrl);

  await seedCategories();
  await seedBooks();
  await seedUsers();
  await seedAdmins();

  var bookCount = await Books.countDocuments();
  var categoryCount = await Categories.countDocuments();
  var userCount = await Users.countDocuments();
  var adminCount = await Admins.countDocuments();

  console.log("Seed complete");
  console.log("Books:", bookCount);
  console.log("Categories:", categoryCount);
  console.log("Users:", userCount);
  console.log("Admins:", adminCount);
  console.log("Demo user: user@qb-bookstore.local / User123!");
  console.log("Demo Owner: admin@qb-bookstore.local / Admin123!");
  console.log("Demo Manager: manager@qb-bookstore.local / Manager123!");
  console.log("Demo Staff: staff@qb-bookstore.local / Staff123!");
}

seed()
  .catch(function (err) {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(function () {
    mongoose.connection.close();
  });
