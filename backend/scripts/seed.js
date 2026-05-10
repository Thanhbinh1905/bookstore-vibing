require("dotenv").config();

var bcryptjs = require("bcryptjs");
var mongoose = require("mongoose");

var Books = require("../models/booksModel");
var Categories = require("../models/categoriesModel");
var Users = require("../models/usersModel");
var Admins = require("../models/adminsModel");
var Orders = require("../models/ordersModel");
var seedData = require("./seed-data");

var mongoUrl = process.env.MONGODB_CONNECTION_URL || "mongodb://localhost:27017/qb_bookstore";

function hashPassword(password) {
  return bcryptjs.hash(password, 10);
}

async function seedBooks() {
  for (var book of seedData.books) {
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
  for (var category of seedData.categories) {
    await Categories.updateOne(
      { slug: category.slug },
      { $set: { ...category, level: 0, isActive: true, isPublic: true } },
      { upsert: true }
    );
  }
}

async function seedUsers() {
  for (var user of seedData.users) {
    var hashedPassword = await hashPassword(user.password);
    await Users.updateOne(
      { email: user.email },
      {
        $set: {
          name: user.name,
          email: user.email,
          password: hashedPassword,
          phone: user.phone || "",
          address: user.address || "",
        },
      },
      { upsert: true }
    );
  }
}

async function seedAdmins() {
  for (var admin of seedData.admins) {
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

async function seedOrders() {
  var seededUsers = await Users.find({ email: { $in: seedData.users.map(function (user) { return user.email; }) } }).sort({ email: 1 });
  var seededBooks = await Books.find({ isbn_13: { $in: seedData.books.map(function (book) { return book.isbn_13; }) } }).sort({ isbn_13: 1 });
  var orders = seedData.buildSeedOrders(seededUsers, seededBooks);

  for (var order of orders) {
    var orderData = {
      userID: order.userID,
      orderCode: order.orderCode,
      orderBooks: order.orderBooks,
      totalMoney: order.totalMoney,
      status: order.status,
      paymentMethod: order.paymentMethod,
      deliveryNote: order.deliveryNote,
      shippingAddress: order.shippingAddress,
      customerSnapshot: order.customerSnapshot,
      timeline: order.timeline,
      updatedAt: order.updatedAt,
    };

    await Orders.findOneAndUpdate(
      { orderCode: order.orderCode },
      {
        $set: orderData,
        $setOnInsert: { createdAt: order.createdAt },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
  }
}

async function seed() {
  await mongoose.connect(mongoUrl);

  await seedCategories();
  await seedBooks();
  await seedUsers();
  await seedAdmins();
  await seedOrders();

  var bookCount = await Books.countDocuments();
  var categoryCount = await Categories.countDocuments();
  var userCount = await Users.countDocuments();
  var adminCount = await Admins.countDocuments();
  var orderCount = await Orders.countDocuments();

  console.log("Seed complete");
  console.log("Books:", bookCount);
  console.log("Categories:", categoryCount);
  console.log("Users:", userCount);
  console.log("Admins:", adminCount);
  console.log("Orders:", orderCount);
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
