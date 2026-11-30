import mongoose from "mongoose";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function connectToMongo(): Promise<void> {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI must be defined");
  }
  if (!process.env.JWT_KEY) {
    throw new Error("JWT_KEY must be defined");
  }
  console.log("JWT_KEY:", process.env.JWT_KEY);

  for (;;) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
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