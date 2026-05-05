var Books = require("../models/booksModel");
var AuditLogs = require("../models/auditLogsModel");

function bookPayload(req) {
  const categoryIds = Array.isArray(req.body.categoryIds) ? req.body.categoryIds : [];
  const tags = Array.isArray(req.body.tags) ? req.body.tags : [];

  return {
    title: req.body.title,
    author: req.body.author,
    price: parseFloat(req.body.price),
    image_src: req.body.image_src,
    book_detail_src: req.body.book_detail_src,
    isbn_13: req.body.isbn_13,
    publisher: req.body.publisher,
    publish_date: req.body.publish_date,
    pages: parseInt(req.body.pages),
    description: req.body.description || "",
    sku: req.body.sku || req.body.isbn_13,
    category: req.body.category || "Sách kỹ thuật",
    primaryCategoryId: req.body.primaryCategoryId || categoryIds[0] || null,
    categoryIds,
    tags,
    attributes: req.body.attributes || {},
    stock: Number(req.body.stock || 0),
    lowStockThreshold: Number(req.body.lowStockThreshold || 5),
    cost: Number(req.body.cost || 0),
    active: req.body.active !== false,
  };
}

async function audit(req, action, targetId, before, after) {
  await AuditLogs.create({
    actor_id: req.admin?.id || "system",
    actor_role: req.admin?.role || "Owner",
    action,
    target_type: "product",
    target_id: String(targetId),
    before,
    after,
    metadata: { ip: req.ip, user_agent: req.headers["user-agent"] },
  });
}

// Get all available books
exports.all_books = async function (req, res, next) {
  try {
    const results = await Books.find({}).populate("primaryCategoryId").populate("categoryIds");
    res.json(results);
  } catch (err) {
    next(err);
  }
};

// Get a book by ID
exports.book_details = async function (req, res, next) {
  try {
    const result = await Books.findById(req.params.id).populate("primaryCategoryId").populate("categoryIds");
    if (!result) return res.status(404).json({ message: "Book not found" });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// Search book by title
exports.search_book_title = async function (req, res, next) {
  try {
    const escaped = String(req.params.search_title).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const results = await Books.find({
      title: new RegExp(`.*${escaped}.*`, "i"),
    });
    res.json(results);
  } catch (err) {
    next(err);
  }
};

// Add a book to database
exports.add_book = async function (req, res, next) {
  try {
    const book = await Books.create(bookPayload(req));
    await audit(req, "products.create", book._id, null, book);
    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
};

// Find a book by ID and modify its information
exports.modify_book = async function (req, res, next) {
  try {
    const before = await Books.findById(req.params.id);
    if (!before) return res.status(404).json({ message: "Book not found" });
    const book = await Books.findByIdAndUpdate(req.params.id, bookPayload(req), { new: true });
    await audit(req, "products.update", book._id, before, book);
    res.json(book);
  } catch (err) {
    next(err);
  }
};

// Find a book by ID and delete it from database
exports.delete_book = async function (req, res, next) {
  try {
    const book = await Books.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    await audit(req, "products.delete", book._id, book, null);
    res.json({ deleteBook: "success" });
  } catch (err) {
    next(err);
  }
};
