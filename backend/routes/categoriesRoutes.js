var express = require("express");
var router = express.Router();
var categoriesController = require("../controllers/categoriesController");
var auth = require("../middleware/auth");

router.get("/", categoriesController.list_categories);
router.get("/admin", auth.requireAdmin, auth.requirePermission("products.update"), categoriesController.list_categories);
router.post("/", auth.requireAdmin, auth.requirePermission("products.create"), categoriesController.add_category);
router.put("/:id", auth.requireAdmin, auth.requirePermission("products.update"), categoriesController.modify_category);
router.delete("/:id", auth.requireAdmin, auth.requirePermission("products.update"), categoriesController.delete_category);

module.exports = router;
