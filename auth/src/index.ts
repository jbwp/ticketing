import app from "./app.js";
import mongoose from "mongoose";

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  throw new Error("MONGO_URI must be defined");
}
const MONGO_URI = mongoUri;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectToMongo() {
  if (!process.env.JWT_KEY) {
    throw new Error("JWT_KEY must be defined");
  }
  console.log("JWT_KEY:", process.env.JWT_KEY);

  for (;;) {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to MongoDB");
      return;
    } catch (err) {
      console.error(err);
      console.log("MongoDB is not ready, retrying in 2s");
      await sleep(2000);
    }
  }
}

// connectToMongo()
//   .then(() => {
//     app.listen(3000, () => {
//       console.log("Listening on port 3000!!");
//     });
//   })
//   .catch((err) => {
//     console.error(err);
//     process.exit(1);
//   });
try {
  await connectToMongo();
  app.listen(3000, () => {
    console.log("Listening on port 3000!!");
  });
} catch (err) {
  console.error(err);
  process.exit(1);
}