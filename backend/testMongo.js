
const mongoose = require("mongoose");
require("dotenv").config();

async function testMongoose() {
  try {
    console.log("Testing Mongoose connection...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("Mongoose connected successfully!");

    await mongoose.connection.db.admin().ping();

    console.log("Mongoose ping successful!");

  } catch (error) {
    console.log("Mongoose connection failed:");
    console.log(error);
  } finally {
    await mongoose.disconnect();
  }
}

testMongoose();
