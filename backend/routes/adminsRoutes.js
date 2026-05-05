var express = require("express");
var router = express.Router();
var ordersController = require("../controllers/ordersController");
var adminsController = require("../controllers/adminsController");
var auth = require("../middleware/auth");

router.get("/orders", auth.requireAdmin, auth.requirePermission("orders.view"), ordersController.showAllOrders);
router.patch("/orders/:id/status", auth.requireAdmin, auth.requirePermission("orders.status.update"), ordersController.updateOrderStatus);
router.get("/audit-logs", auth.requireAdmin, auth.requirePermission("audit_logs.view"), ordersController.showAuditLogs);

router.get("/staff", auth.requireAdmin, auth.requireOwner, adminsController.listStaff);
router.post("/staff", auth.requireAdmin, auth.requireOwner, adminsController.createStaff);
router.patch("/staff/:id", auth.requireAdmin, auth.requireOwner, adminsController.updateStaff);
router.patch("/staff/:id/password", auth.requireAdmin, auth.requireOwner, adminsController.resetStaffPassword);
router.delete("/staff/:id", auth.requireAdmin, auth.requireOwner, adminsController.deleteStaff);

router.post("/signup", auth.requireAdmin, auth.requirePermission("*"), adminsController.createAdmin);

router.post("/signin", adminsController.validateAdmin);

module.exports = router;
