var mongoose = require("mongoose");

var AuditLogsSchema = mongoose.Schema(
  {
    actor_id: { type: String, default: "system" },
    actor_role: { type: String, default: "Owner" },
    action: { type: String, required: true },
    target_type: { type: String, required: true },
    target_id: { type: String, required: true },
    before: { type: mongoose.Schema.Types.Mixed },
    after: { type: mongoose.Schema.Types.Mixed },
    metadata: {
      ip: { type: String },
      user_agent: { type: String },
      request_id: { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("audit_log", AuditLogsSchema);
