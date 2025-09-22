import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { ganarateJwtAndSetCookie } from "../lib/ganarateJwtAndSetCookie.js";

export const signup = async (req, res) => {
  try {
    const { username, fullName, password, email } = req.body;

    if (!(username || fullName || password || email)) {
      return res.status(400).json({ error: "all fuild are required" });
    }

    const exgisingUser = await User.findOne({ $or: [{ username }, { email }] });

    if (exgisingUser) {
      return res.status(400).json({
        error: "allready have an account with this email or username",
      });
    }

    if (password < 6) {
      return res
        .status(400)
        .json({ erorr: "Password must be atlist 6 caracter" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      fullName,
    });

    newUser.password = null;

    if (newUser) {
      ganarateJwtAndSetCookie(res, newUser._id);
      return res.status(201).json(newUser);
    } else {
      return res
        .status(500)
        .json({ error: "sumting is wong while create a user" });
    }
  } catch (error) {
    console.log("Error on signup route", error);
    return res.status(500).json({ error: "Internal server Error" });
  }
};

export const signin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!(username || password)) {
      return res.status(400).json({ error: "All fuild are requeired " });
    }

    const user = await User.findOne({ username });

    if (!user) {
      return res
        .status(404)
        .json({ error: "user not found with this username" });
    }

    const corectPassword = await bcrypt.compare(password, user.password);

    if (!corectPassword) {
      return res.status(401).json({ error: "Invalid password" });
    }

    user.password = null;

    await ganarateJwtAndSetCookie(res, user._id);

    return res.status(200).json(user);
  } catch (error) {
    console.log("Error on signin route", error);
    return res.status(500).json({ error: "Internal server Error" });
  }
};

export const logout = async (req, res) => {
  try {
    return res
      .cookie("jwt", "", {
        maxAge: 0,
        httpOnly: true,
        secure: true,
      })
      .status(200)
      .json({ message: "logout sucessfully" });
  } catch (error) {
    console.log("Error on signout route", error);
    return res.status(500).json({ error: "Internal server Error" });
  }
};

export const getLogedInUser = async (req, res) => {
  try {
    const user = req.user;

    return res.status(200).json(user);
  } catch (error) {
    console.log("Error on get user route", error);
    return res.status(500).json({ error: "Internal server Error" });
  }
};
