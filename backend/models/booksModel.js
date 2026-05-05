var mongoose = require("mongoose");

var BooksSchema = mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  price: { type: Number, required: true },
  image_src: { type: String, required: true },
  book_detail_src: { type: String, required: false },
  isbn_13: { type: String, required: true },
  publisher: { type: String, required: true },
  publish_date: { type: String, required: true },
  pages: { type: Number, required: true },
  description: { type: String, default: "" },
  sku: { type: String, default: "" },
  category: { type: String, default: "Sách kỹ thuật" },
  primaryCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "category", default: null },
  categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "category" }],
  tags: [{ type: String, trim: true }],
  attributes: {
    format: { type: String, default: "Paperback" },
    language: { type: String, default: "English" },
    ageRange: { type: String, default: "Adult" },
    edition: { type: String, default: "" },
    condition: { type: String, default: "New" },
  },
  stock: { type: Number, default: 10 },
  lowStockThreshold: { type: Number, default: 5 },
  cost: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
});

module.exports = mongoose.model("book", BooksSchema);
