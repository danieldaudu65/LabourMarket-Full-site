const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
  {
    roles: [String],
  },
  { collection: "role" }
);

const model = mongoose.model("Role", roleSchema);
module.exports = model;
