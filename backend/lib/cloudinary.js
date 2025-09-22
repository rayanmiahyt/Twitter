import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINAREY_CLOUD_NAME,
  api_key: process.env.CLOUDINAREY_API_KEY,
  api_secret: process.env.CLOUDINAREY_API_SECRET,
});

export default cloudinary;
