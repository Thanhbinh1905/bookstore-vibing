var Orders = require("../models/ordersModel");
var Users = require("../models/usersModel");
var AuditLogs = require("../models/auditLogsModel");
var passport = require("passport");

const statuses = ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"];

function makeOrderCode() {
  return `QB-${Date.now()}`;
}

function normalizeOrder(order) {
  const object = order.toObject ? order.toObject() : order;
  return {
    ...object,
    id: object._id,
    orderCode: object.orderCode || String(object._id),
    items: object.orderBooks || [],
  };
}

async function writeAudit(req, action, targetType, targetId, before, after) {
  await AuditLogs.create({
    actor_id: req.admin?.id || req.user?.id || "system",
    actor_role: req.admin?.role || req.user?.role || "system",
    action,
    target_type: targetType,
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

exports.createOrder = async function (req, res, next) {
  try {
    const userID = req.user.id;
    const user = await Users.findById(userID);
    const orderBooks = req.body.orderBooks || [];
    const totalMoney = Number(req.body.totalMoney || 0);
    const status = "Pending";

    const order = await Orders.create({
      userID,
      orderCode: makeOrderCode(),
      orderBooks,
      totalMoney,
      status,
      paymentMethod: req.body.paymentMethod || "Cash on delivery",
      deliveryNote: req.body.deliveryNote || "",
      shippingAddress: req.body.shippingAddress || user?.address || "",
      customerSnapshot: {
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        address: user?.address,
      },
      timeline: [{ status, actorId: userID, actorRole: "Client", note: "Order received" }],
    });

    await writeAudit(req, "orders.create", "order", order._id, null, order);
    res.status(201).json({ orderStatus: "success", order: normalizeOrder(order) });
  } catch (err) {
    next(err);
  }
};

exports.createOrder2 = passport.authenticate(
  "jwt",
  { session: false },
  function (req, res, next) {
    if (req.isAuthenticated()) {
      // Send the route data
      res.status(200).send("Web page data");
    } else {
      // Not authorized
      res.status(401).send("You are not authorized to view this ");
    }
  }
);

exports.showAllOrders = async function (req, res, next) {
  try {
    const orders = await Orders.find({}).populate("userID").sort({ createdAt: -1 });
    res.json(orders.map(normalizeOrder));
  } catch (err) {
    next(err);
  }
};

exports.showMyOrders = async function (req, res, next) {
  try {
    const orders = await Orders.find({ userID: req.user.id }).sort({ createdAt: -1 });
    res.json(orders.map(normalizeOrder));
  } catch (err) {
    next(err);
  }
};

exports.showMyOrder = async function (req, res, next) {
  try {
    const order = await Orders.findOne({ _id: req.params.id, userID: req.user.id });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    return res.json(normalizeOrder(order));
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async function (req, res, next) {
  try {
    const status = req.body.status;
    if (!statuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }
    const order = await Orders.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const before = order.toObject();
    order.status = status;
    order.timeline.push({
      status,
      actorId: req.admin.id,
      actorRole: req.admin.role,
      note: req.body.note || `Order marked ${status}`,
    });
    await order.save();
    await writeAudit(req, "orders.status.update", "order", order._id, before, order);
    return res.json(normalizeOrder(order));
  } catch (err) {
    next(err);
  }
};

exports.showAuditLogs = async function (req, res, next) {
  try {
    const logs = await AuditLogs.find({}).sort({ createdAt: -1 }).limit(200);
    res.json(logs);
  } catch (err) {
    next(err);
  }
};
