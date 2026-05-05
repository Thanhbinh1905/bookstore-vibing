var express = require("express");
var router = express.Router();

function isDemoModeEnabled() {
  var appEnv = (process.env.APP_ENV || process.env.NODE_ENV || "").toLowerCase();
  var allowedEnvironments = ["development", "local", "demo", "poc"];

  return process.env.DEMO_MODE === "true" && allowedEnvironments.includes(appEnv);
}

router.get("/accounts", function (req, res) {
  if (!isDemoModeEnabled()) {
    return res.status(404).json({ message: "Demo accounts are not available" });
  }

  return res.json({
    environment: process.env.APP_ENV || process.env.NODE_ENV || "unknown",
    accounts: [
      {
        id: "customer-demo",
        audience: "client",
        label: "Khách hàng",
        email: "user@qb-bookstore.local",
        password: "User123!",
        role: "Customer",
      },
      {
        id: "owner-admin-demo",
        audience: "admin",
        label: "Owner",
        email: "admin@qb-bookstore.local",
        password: "Admin123!",
        role: "Owner",
      },
      {
        id: "manager-admin-demo",
        audience: "admin",
        label: "Manager",
        email: "manager@qb-bookstore.local",
        password: "Manager123!",
        role: "Manager",
      },
      {
        id: "staff-admin-demo",
        audience: "admin",
        label: "Staff",
        email: "staff@qb-bookstore.local",
        password: "Staff123!",
        role: "Staff",
      },
    ],
  });
});

module.exports = router;
