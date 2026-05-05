var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var cors = require("cors");
var passport = require("passport");

// const userSecret = process.env.USER_SECRET_KEY;

var indexRouter = require("./routes/index");
// var usersRouter = require("./routes/users"); Auto generated
var booksRouter = require("./routes/booksRoutes");
var categoriesRouter = require("./routes/categoriesRoutes");
var usersRouter = require("./routes/usersRoutes");
var ordersRouter = require("./routes/ordersRouter");
var adminsRouter = require("./routes/adminsRoutes");
var demoRouter = require("./routes/demoRoutes");

var app = express();

// Database connection
var mongoose = require("mongoose");
var mongoDB = process.env.MONGODB_CONNECTION_URL;
mongoose.connect(mongoDB);
var db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error..."));

// view engine setup for development
// app.set("views", path.join(__dirname, "views"));
// app.set("view engine", "jade");

// Serve compiled frontend assets when a production build is copied here.
app.use(express.static(path.join(__dirname, "build")));
// Do not use the below code. It makes frontend cannot fetch data
// app.get("/*", (req, res) => {
//   res.sendFile(path.join(__dirname, "build", "index.html"));
// });

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  cors({
    origin: process.env.SERVER_DOMAIN,
  })
);

app.use(passport.initialize());

app.use("/", indexRouter);
// app.use("/users", usersRouter); Auto generated
app.use("/books", booksRouter);
app.use("/categories", categoriesRouter);
app.use("/user", usersRouter);
app.use("/order", ordersRouter);
app.use("/admin", adminsRouter);
app.use("/demo", demoRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error",
    status,
  });
});

module.exports = app;
