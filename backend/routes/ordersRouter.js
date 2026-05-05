var express = require("express");
var router = express.Router();
var ordersController = require("../controllers/ordersController");
var auth = require("../middleware/auth");

router.get("/me", auth.requireUser, ordersController.showMyOrders);
router.get("/:id", auth.requireUser, ordersController.showMyOrder);
router.post("/", auth.requireUser, ordersController.createOrder);

module.exports = router;
