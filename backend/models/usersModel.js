var mongoose = require("mongoose");

var UsersSchema = mongoose.Schema({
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
  phone: { type: String, default: "" },
  address: { type: String, default: "" },
});

module.exports = mongoose.model("user", UsersSchema);
