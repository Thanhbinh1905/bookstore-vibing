var seedData = require("./seed-data");

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function hasDemoAccount(collection, email) {
  return collection.some(function (entry) {
    return entry.email === email;
  });
}

function verifyBooks() {
  assert(seedData.books.length >= 200, `Expected at least 200 books, found ${seedData.books.length}`);

  var isbns = new Set();
  var coveredCategories = new Set();

  seedData.books.forEach(function (book) {
    ["title", "author", "price", "image_src", "isbn_13", "publisher", "publish_date", "pages", "categorySlug"].forEach(function (field) {
      assert(book[field], `Book ${book.title || book.isbn_13} is missing required field ${field}`);
    });

    assert(!isbns.has(book.isbn_13), `Duplicate ISBN detected: ${book.isbn_13}`);
    isbns.add(book.isbn_13);
    coveredCategories.add(book.categorySlug);
  });

  assert(coveredCategories.size >= 10, `Expected at least 10 covered categories, found ${coveredCategories.size}`);
}

function verifyUsers() {
  var emails = new Set();
  seedData.users.forEach(function (user) {
    assert(user.name && user.email && user.password, `User ${user.email || user.name} is incomplete`);
    assert(user.phone && user.address, `User ${user.email} should include phone and address`);
    assert(!emails.has(user.email), `Duplicate user email detected: ${user.email}`);
    emails.add(user.email);
  });

  assert(hasDemoAccount(seedData.users, "user@qb-bookstore.local"), "Missing default demo user account");
}

function verifyAdmins() {
  var emails = new Set();
  seedData.admins.forEach(function (admin) {
    assert(admin.name && admin.email && admin.password && admin.role, `Admin ${admin.email || admin.name} is incomplete`);
    assert(!emails.has(admin.email), `Duplicate admin email detected: ${admin.email}`);
    emails.add(admin.email);
  });

  ["admin@qb-bookstore.local", "manager@qb-bookstore.local", "staff@qb-bookstore.local"].forEach(function (email) {
    assert(hasDemoAccount(seedData.admins, email), `Missing expected demo admin account: ${email}`);
  });
}

function verifyOrders() {
  var fakeUsers = seedData.users.map(function (user, index) {
    return { ...user, _id: `user-${index + 1}` };
  });
  var fakeBooks = seedData.books.map(function (book, index) {
    return { ...book, _id: `book-${index + 1}` };
  });
  var orders = seedData.buildSeedOrders(fakeUsers, fakeBooks);
  var seenCodes = new Set();
  var statuses = new Set();

  assert(orders.length >= 40, `Expected at least 40 seeded orders, found ${orders.length}`);

  orders.forEach(function (order) {
    assert(order.orderCode && order.orderCode.indexOf(seedData.SEEDED_ORDER_PREFIX) === 0, `Order code should use seeded prefix: ${order.orderCode}`);
    assert(!seenCodes.has(order.orderCode), `Duplicate order code detected: ${order.orderCode}`);
    seenCodes.add(order.orderCode);
    statuses.add(order.status);

    assert(order.customerSnapshot && order.customerSnapshot.email, `Order ${order.orderCode} missing customer snapshot`);
    assert(Array.isArray(order.orderBooks) && order.orderBooks.length > 0, `Order ${order.orderCode} must have line items`);

    var computedTotal = order.orderBooks.reduce(function (sum, item) {
      return sum + Number(item.price || 0) * Number(item.orderQuantity || 0);
    }, 0);
    assert(computedTotal === order.totalMoney, `Order ${order.orderCode} total mismatch`);
    assert(Array.isArray(order.timeline) && order.timeline.length > 0, `Order ${order.orderCode} must include timeline`);
  });

  ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"].forEach(function (status) {
    assert(statuses.has(status), `Missing seeded order status coverage for ${status}`);
  });
}

function main() {
  verifyBooks();
  verifyUsers();
  verifyAdmins();
  verifyOrders();

  console.log("Seed verification passed");
  console.log("Books:", seedData.books.length);
  console.log("Categories:", seedData.categories.length);
  console.log("Users:", seedData.users.length);
  console.log("Admins:", seedData.admins.length);
  console.log("Orders:", seedData.buildSeedOrders(
    seedData.users.map(function (user, index) { return { ...user, _id: `user-${index + 1}` }; }),
    seedData.books.map(function (book, index) { return { ...book, _id: `book-${index + 1}` }; })
  ).length);
}

main();
