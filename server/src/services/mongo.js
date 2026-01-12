import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./src/config/.env" });

mongoose.connection.once("open", () => {
  console.log("MongoDB Connection Ready!");
});

mongoose.connection.on("error", (err) => {
  console.error(err);
});

async function mongoConnect() {
  return await mongoose.connect(process.env.MONGO_URI);
}

async function mongoDisconnet() {
  return await mongoose.disconnect();
}

export { mongoConnect, mongoDisconnet };
