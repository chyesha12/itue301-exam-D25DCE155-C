
require("dotenv").config();
const mongoose = require("mongoose");
const Hub = require("../models/Hub");

const seedHubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Hub.deleteMany({});

    await Hub.insertMany([
      {
        name: "Vadodara Central Hub",
        city: "Vadodara",
        pincode: "390001",
        isOperational: true
      },
      {
        name: "Ahmedabad Main Hub",
        city: "Ahmedabad",
        pincode: "380001",
        isOperational: true
      },
      {
        name: "Surat Regional Hub",
        city: "Surat",
        pincode: "395003",
        isOperational: false
      }
    ]);

    console.log("3 hubs inserted successfully!");
  } catch (error) {
    console.error("Hub seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedHubs();
