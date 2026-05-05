var mongoose = require("mongoose");

var AdminsSchema = mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Please fill a valid email address",
    ],
  },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["Owner", "Manager", "Staff"],
    default: "Owner",
  },
});

module.exports = mongoose.model("admin", AdminsSchema);
