
const Hub = require("../models/Hub");
const NodeCache = require("node-cache");

const hubCache = new NodeCache({ stdTTL: 60 });

const getHubs = async (req, res) => {
  try {
    const cachedHubs = hubCache.get("hubs");

    if (cachedHubs) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cachedHubs);
    }

    const hubs = await Hub.find();

    const response = {
      success: true,
      count: hubs.length,
      hubs
    };

    hubCache.set("hubs", response);
    res.set("X-Cache", "MISS");

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch hubs"
    });
  }
};

const updateHub = async (req, res) => {
  try {
    const { isOperational } = req.body;

    if (typeof isOperational !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isOperational must be true or false"
      });
    }

    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { isOperational },
      { new: true, runValidators: true }
    );

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found"
      });
    }

    // Clear cached hub data after an update
    hubCache.del("hubs");

    return res.status(200).json({
      success: true,
      message: "Hub updated successfully",
      hub
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update hub"
    });
  }
};

module.exports = { getHubs, updateHub };
