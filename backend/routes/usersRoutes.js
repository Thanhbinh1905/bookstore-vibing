var express = require("express");
var router = express.Router();
var usersController = require("../controllers/usersController");
var auth = require("../middleware/auth");

router.post("/signup", usersController.createUser);

router.post("/signin", usersController.validateUser);

router.get("/me", auth.requireUser, usersController.getProfile);

router.patch("/me", auth.requireUser, usersController.updateProfile);

router.patch("/me/password", auth.requireUser, usersController.changePassword);

module.exports = router;
