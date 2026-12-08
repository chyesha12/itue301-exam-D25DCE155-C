
const Hub = require("../models/Hub");
const NodeCache = require("node-cache");

const hubCache = new NodeCache({ stdTTL: 60 });

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get("hubs");

    if (cachedHubs) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs
      });
    }

    const hubs = await Hub.find();

    hubCache.set("hubs", hubs);

    res.set("X-Cache", "MISS");
    res.status(200).json({
      success: true,
      count: hubs.length,
      hubs
    });
  } catch (error) {
    next(error);
  }
};

const updateHub = async (req, res, next) => {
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

    hubCache.del("hubs");

    res.status(200).json({
      success: true,
      message: "Hub updated successfully",
      hub
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHubs, updateHub };
