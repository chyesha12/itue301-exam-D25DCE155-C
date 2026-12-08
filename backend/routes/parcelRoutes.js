
const express = require("express");
const router = express.Router();

const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
} = require("../controllers/parcelController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

// Customer routes
router.post("/", authGuard, authorize("customer"), validateParcel, bookParcel);
router.get("/my", authGuard, authorize("customer"), getMyParcels);
router.patch("/:id/cancel", authGuard, authorize("customer"), cancelParcel);

// Agent route
router.patch("/:id/status", authGuard, authorize("agent"), updateParcelStatus);

module.exports = router;
