var mongoose = require("mongoose");
var Users = require("../models/usersModel");

const Book = mongoose.Schema({
  bookID: { type: String },
  title: { type: String },
  author: { type: String },
  imgSrc: { type: String },
  price: { type: Number },
  orderQuantity: { type: Number },
});

const TimelineEvent = mongoose.Schema(
  {
    status: { type: String },
    actorId: { type: String },
    actorRole: { type: String },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

var OrdersSchema = mongoose.Schema(
  {
    userID: { type: mongoose.ObjectId, ref: "user" },
    orderCode: { type: String, index: true },
    orderBooks: { type: [Book] },
    totalMoney: { type: Number },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"],
      default: "Pending",
    },
    paymentMethod: { type: String, default: "Cash on delivery" },
    deliveryNote: { type: String, default: "" },
    shippingAddress: { type: String, default: "" },
    customerSnapshot: {
      name: { type: String },
      email: { type: String },
      phone: { type: String },
      address: { type: String },
    },
    timeline: { type: [TimelineEvent], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("order", OrdersSchema);
