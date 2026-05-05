var Users = require("../models/usersModel");
var bcryptjs = require("bcryptjs");
var jwt = require("jsonwebtoken");
var AuditLogs = require("../models/auditLogsModel");

const userSecret = process.env.USER_SECRET_KEY;

function profileFor(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
  };
}

function normalizeText(value) {
  return value === undefined || value === null ? "" : value.toString().trim();
}

async function writeAudit(req, action, targetId, before, after) {
  await AuditLogs.create({
    actor_id: req.user?.id || "system",
    actor_role: req.user?.role || "Client",
    action,
    target_type: "user",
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

exports.createUser = async function (req, res, next) {
  try {
    const name = req.body.name.toString().trim();
    const email = req.body.email.toString().trim();
    const password = req.body.password.toString();
    const hash = await bcryptjs.hash(password, 10);

    await Users.create({ name, email, password: hash });
    res.status(201).json({ createUser: "success" });
  } catch (err) {
    next(err);
  }
};

exports.validateUser = async function (req, res, next) {
  try {
    if (!req.body.email || !req.body.password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await Users.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }

    const isMatch = await bcryptjs.compare(req.body.password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    const payload = { id: user._id };
    const token = jwt.sign(payload, userSecret, { expiresIn: "1h" });
    return res.json({
      signInStatus: "success",
      token,
      id: user._id,
      profile: { name: user.name, email: user.email, phone: user.phone, address: user.address },
    });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async function (req, res, next) {
  try {
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }
    return res.json({ profile: profileFor(user) });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async function (req, res, next) {
  try {
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }

    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();
    const phone = normalizeText(req.body.phone);
    const address = normalizeText(req.body.address);

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    if (email !== user.email) {
      const existing = await Users.findOne({ email, _id: { $ne: user._id } });
      if (existing) {
        return res.status(409).json({ message: "Email is already in use" });
      }
    }

    const before = profileFor(user);
    user.name = name;
    user.email = email;
    user.phone = phone;
    user.address = address;
    await user.save();

    const profile = profileFor(user);
    await writeAudit(req, "users.profile.update", user._id, before, profile);
    return res.json({ updateProfile: "success", profile });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async function (req, res, next) {
  try {
    const currentPassword = normalizeText(req.body.currentPassword || req.body.oldPassword);
    const newPassword = normalizeText(req.body.newPassword || req.body.password);

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }

    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }

    const isMatch = await bcryptjs.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = await bcryptjs.hash(newPassword, 10);
    await user.save();
    await writeAudit(req, "users.password.change", user._id, null, { changed: true });
    return res.json({ changePassword: "success" });
  } catch (err) {
    next(err);
  }
};
