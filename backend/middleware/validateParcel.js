
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;

  if (!destinationCity || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: "Destination city is required"
    });
  }

  if (
    typeof weightKg !== "number" ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be between 0.1 and 30 kg"
    });
  }

  if (!["standard", "express"].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid service type"
    });
  }

  if (!originHubId) {
    return res.status(400).json({
      success: false,
      message: "Origin hub is required"
    });
  }

  next();
};

module.exports = validateParcel;
