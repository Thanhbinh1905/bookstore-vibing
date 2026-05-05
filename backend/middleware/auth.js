var jwt = require("jsonwebtoken");
var Admins = require("../models/adminsModel");

const rolePermissions = {
  Owner: ["*"],
  Manager: [
    "orders.view",
    "orders.update",
    "orders.cancel",
    "orders.status.update",
    "products.view",
    "products.create",
    "products.update",
    "inventory.view",
    "inventory.adjust",
    "inventory.import",
    "inventory.export",
    "customers.view",
    "customers.update",
    "reports.view",
    "reports.export",
    "audit_logs.view",
    "suppliers.view",
    "suppliers.create",
    "suppliers.update",
  ],
  Staff: [
    "orders.view",
    "orders.update",
    "orders.status.update",
    "products.view",
    "inventory.view",
    "customers.view",
    "customers.update",
    "suppliers.view",
  ],
};

function extractBearerToken(req) {
  const authorizationHeader = req.headers.authorization || "";
  const parts = authorizationHeader.split(" ");
  if (parts.length !== 2 || parts[0].toLowerCase() !== "jwt") {
    return null;
  }
  return parts[1];
}

function requireUser(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Missing user token" });
  }
  jwt.verify(token, process.env.USER_SECRET_KEY, (err, data) => {
    if (err) {
      return res.status(401).json({ message: "Invalid user token" });
    }
    req.user = { id: data.id, role: "Client" };
    return next();
  });
}

function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Missing admin token" });
  }
  jwt.verify(token, process.env.ADMIN_SECRET_KEY, async (err, data) => {
    if (err) {
      return res.status(401).json({ message: "Invalid admin token" });
    }
    try {
      const admin = await Admins.findById(data.id);
      if (!admin) {
        return res.status(401).json({ message: "Admin account no longer exists" });
      }
      req.admin = {
        id: admin._id.toString(),
        role: admin.role || "Owner",
        permissions: rolePermissions[admin.role || "Owner"] || rolePermissions.Staff,
      };
      return next();
    } catch (error) {
      return next(error);
    }
  });
}

function requirePermission(permission) {
  return function (req, res, next) {
    const permissions = (req.admin && req.admin.permissions) || [];
    if (permissions.includes("*") || permissions.includes(permission)) {
      return next();
    }
    return res.status(403).json({ message: "Forbidden" });
  };
}

function requireOwner(req, res, next) {
  if (req.admin && req.admin.role === "Owner") {
    return next();
  }
  return res.status(403).json({ message: "Owner role required" });
}

function permissionsForRole(role) {
  return rolePermissions[role] || rolePermissions.Staff;
}

module.exports = {
  requireUser,
  requireAdmin,
  requirePermission,
  requireOwner,
  permissionsForRole,
};
