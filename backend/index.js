import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors"
import path from "path"


import { connectDB } from "./lib/db.js";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import notificationRoute from "./routes/notification.route.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const __dirname = path.resolve()


const app = express();

app.use(express.json({limit:"5mb"}));
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(cors({ origin: process.env.CORS_ORIGIN }));

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/post", postRoute);
app.use("/api/notification", notificationRoute);

if (process.env.NODE_ENV === "prodaction") {
  app.use(express.static(path.join(__dirname,"frontend/dist")))
}

app.get("/",(req,res)=>{
  res.sendFile(path.resolve(__dirname,"frontend","dist","index.html"))
})

app.listen(PORT, () => {
  connectDB();
  console.log("server is running on port ", PORT);
});
