import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log("mongo db connected sucessfully ", conn.connection.host);

    return conn;
  } catch (error) {
    console.log("Mongo db connection error", error);
    process.exit(1);
  }
};
