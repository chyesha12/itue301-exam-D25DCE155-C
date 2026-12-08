
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const parcelEvents = require("../events/parcelEvents");

// POST: Book parcel
const bookParcel = async (req, res) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);

    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Origin hub does not exist or is not operational"
      });
    }

    const customer = await Customer.findById(req.user.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    let charge = 50 + 20 * weightKg;
    if (serviceType === "express") charge *= 1.5;
    charge = Math.round(charge);

    const trackingId =
      "SP" + Date.now() + Math.floor(1000 + Math.random() * 9000);

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge
    });

    res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      parcel
    });

    parcelEvents.emit("parcel-booked", {
      trackingId,
      destinationCity,
      email: customer.email
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Parcel booking failed"
    });
  }
};

// GET: Logged-in customer's parcels
const getMyParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: parcels.length,
      parcels
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch parcels"
    });
  }
};

// PATCH: Cancel own parcel
const cancelParcel = async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another customer's parcel"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked parcels can be cancelled"
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully",
      parcel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Cancellation failed"
    });
  }
};

// PATCH: Agent updates parcel status
const updateParcelStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    if (nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: "Parcel status must move forward one step"
      });
    }

    parcel.status = status;
    await parcel.save();

    res.status(200).json({
      success: true,
      message: "Parcel status updated",
      parcel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Status update failed"
    });
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
