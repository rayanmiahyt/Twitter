import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const auth = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({error:"Unothrize token not provided"});
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded) {
      return res.status(401).json({ error: "Unothrize token is expired" });
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: "Unothrize user not found" });
    }

    user.password = null;

    req.user = user;

    return next();
  } catch (error) {
    console.log("Error on auth route", error);

    return res.status(500).json({ error: "Internal server Error " });
  }
};
