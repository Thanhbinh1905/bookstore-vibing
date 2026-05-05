var Admins = require("../models/adminsModel");
var bcryptjs = require("bcryptjs");
var jwt = require("jsonwebtoken");
var auth = require("../middleware/auth");
var AuditLogs = require("../models/auditLogsModel");

const adminSecret = process.env.ADMIN_SECRET_KEY;
const roles = ["Owner", "Manager", "Staff"];

function normalizeText(value) {
  return value === undefined || value === null ? "" : value.toString().trim();
}

function publicAdmin(admin) {
  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role || "Staff",
    permissions: auth.permissionsForRole(admin.role || "Staff"),
  };
}

async function writeAudit(req, action, targetId, before, after) {
  await AuditLogs.create({
    actor_id: req.admin?.id || "system",
    actor_role: req.admin?.role || "Owner",
    action,
    target_type: "admin",
    target_id: String(targetId),
    before,
    after,
    metadata: {
      ip: req.ip,
      user_agent: req.headers["user-agent"],
      request_id: req.headers["x-request-id"],
    },
  });
}

async function hasAnotherOwner(adminId) {
  const owners = await Admins.countDocuments({ role: "Owner", _id: { $ne: adminId } });
  return owners > 0;
}

exports.createAdmin = async function (req, res, next) {
  try {
    const name = req.body.name.toString().trim();
    const email = req.body.email.toString().trim();
    const password = req.body.password.toString();
    const role = roles.includes(req.body.role) ? req.body.role : "Staff";
    const hash = await bcryptjs.hash(password, 10);

    await Admins.create({ name, email, password: hash, role });
    res.status(201).json({ createAdmin: "success" });
  } catch (err) {
    next(err);
  }
};

exports.validateAdmin = async function (req, res, next) {
  try {
    if (!req.body.email || !req.body.password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await Admins.findOne({ email: req.body.email });
    if (!admin) {
      return res.status(404).json({ message: "Admin account does not exist" });
    }

    const isMatch = await bcryptjs.compare(req.body.password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    const role = admin.role || "Owner";
    const payload = { id: admin._id, role };
    const token = jwt.sign(payload, adminSecret, { expiresIn: "1h" });
    return res.json({
      signInStatus: "success",
      token,
      id: admin._id,
      role,
      permissions: auth.permissionsForRole(role),
    });
  } catch (err) {
    next(err);
  }
};

exports.listStaff = async function (_req, res, next) {
  try {
    const admins = await Admins.find().sort({ role: 1, name: 1 });
    return res.json(admins.map(publicAdmin));
  } catch (err) {
    next(err);
  }
};

exports.createStaff = async function (req, res, next) {
  try {
    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();
    const password = normalizeText(req.body.password);
    const role = roles.includes(req.body.role) ? req.body.role : "Staff";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existing = await Admins.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email is already in use" });
    }

    const admin = await Admins.create({ name, email, password: await bcryptjs.hash(password, 10), role });
    const staff = publicAdmin(admin);
    await writeAudit(req, "admins.staff.create", admin._id, null, staff);
    return res.status(201).json(staff);
  } catch (err) {
    next(err);
  }
};

exports.updateStaff = async function (req, res, next) {
  try {
    const admin = await Admins.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: "Staff account does not exist" });
    }

    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();
    const role = roles.includes(req.body.role) ? req.body.role : admin.role;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }
    if (admin.role === "Owner" && role !== "Owner" && !(await hasAnotherOwner(admin._id))) {
      return res.status(400).json({ message: "At least one Owner account is required" });
    }

    const existing = await Admins.findOne({ email, _id: { $ne: admin._id } });
    if (existing) {
      return res.status(409).json({ message: "Email is already in use" });
    }

    const before = publicAdmin(admin);
    admin.name = name;
    admin.email = email;
    admin.role = role;
    await admin.save();

    const staff = publicAdmin(admin);
    await writeAudit(req, "admins.staff.update", admin._id, before, staff);
    return res.json(staff);
  } catch (err) {
    next(err);
  }
};

exports.resetStaffPassword = async function (req, res, next) {
  try {
    const password = normalizeText(req.body.password || req.body.newPassword);
    if (!password || password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const admin = await Admins.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: "Staff account does not exist" });
    }

    admin.password = await bcryptjs.hash(password, 10);
    await admin.save();
    await writeAudit(req, "admins.staff.password.reset", admin._id, null, { changed: true });
    return res.json({ resetPassword: "success" });
  } catch (err) {
    next(err);
  }
};

exports.deleteStaff = async function (req, res, next) {
  try {
    const admin = await Admins.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: "Staff account does not exist" });
    }
    if (String(admin._id) === String(req.admin.id)) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }
    if (admin.role === "Owner" && !(await hasAnotherOwner(admin._id))) {
      return res.status(400).json({ message: "At least one Owner account is required" });
    }

    const before = publicAdmin(admin);
    await Admins.findByIdAndDelete(admin._id);
    await writeAudit(req, "admins.staff.delete", admin._id, before, null);
    return res.json({ deleteStaff: "success" });
  } catch (err) {
    next(err);
  }
};
