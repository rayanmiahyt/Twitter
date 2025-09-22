import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";
import Notification from "../models/notification.model.js";

export const getUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username }).select("-password");

    if (!user) {
      return res
        .status(404)
        .json({ error: "user not found with this username " });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.log("Error on getUserbyUsername route ", error);

    return res.status(500).json({ error: "Internal server error" });
  }
};

export const followUnfollowUser = async (req, res) => {
  try {
    const { id } = req.params;

    const followingUser = await User.findById(id);

    const modefiedUser = await User.findById(req.user._id);

    if (!followingUser) {
      return res.status(404).json({ error: "user not found  " });
    }

    if (modefiedUser.following.includes(id)) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });
      await User.findByIdAndUpdate(id, {
        $pull: { followers: req.user._id },
      });

      return res.status(200).json({ massage: "user Unfollow sucessfully" });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $push: { following: id },
    });
    await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } });

    await Notification.create({
      from: req.user._id,
      to: followingUser._id,
      type: "follow",
    });

    return res.status(200).json({ massage: "user follow sucessfully" });
  } catch (error) {
    console.log("Error on followUnfollowUser route ", error);

    return res.status(500).json({ error: "Internal server error" });
  }
};

export const sagestedUser = async (req, res) => {
  try {
    const userId = req.user._id;

    const followingUser = await User.findById(userId).select("following");

    const users = await User.aggregate([
      {
        $match: {
          _id: { $ne: userId },
        },
      },
      {
        $sample: { size: 10 },
      },
    ]);

    const filterredUser = users.filter(
      (user) => !followingUser.following.includes(user._id)
    );

    const sagestedUsers = filterredUser.slice(0, 4);

    sagestedUsers.forEach((user) => (user.password = null));

    return res.status(200).json(sagestedUsers);
  } catch (error) {
    console.log("Error on sagestedUser route ", error);

    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updateUserDetals = async (req, res) => {
  try {
    const {
      username,
      fullName,
      email,
      bio,
      link,
      corentPassword,
      newPassword,
    } = req.body;

   let { profileImg, coverImg } = req.body;

    const user = await User.findById(req.user._id);

    if ((corentPassword && !newPassword) || (newPassword && !corentPassword)) {
      return res.status(400).json({
        error: "both password fuild are required to change the password",
      });
    }

    if (corentPassword || newPassword) {
      const validPassword = await bcrypt.compare(corentPassword, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "invalid password" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;
    }

    if (profileImg) {
      if (user.profileImg) {
        const profileImgId = user.profileImg.split("/").pop().split(".")[0];

        await cloudinary.uploader.destroy(profileImgId, {
          resource_type: "auto",
          folder: "profilepic",
        });
      }

      const responce = await cloudinary.uploader.upload(profileImg, {
        resource_type: "auto",
        folder: "profilepic",
      });

      profileImg = responce.secure_url;
    }
    if (coverImg) {
      if (user.coverImg) {
        const coverImgId = user.profileImg.split("/").pop().split(".")[0];

        await cloudinary.uploader.destroy(coverImgId, {
          resource_type: "auto",
          folder: "profilepic",
        });
      }

      const responce = await cloudinary.uploader.upload(coverImg, {
        resource_type: "auto",
        folder: "profilepic",
      });

      coverImg = responce.secure_url;
    }

    user.email = email || user.email;
    user.username = username || user.username;
    user.fullName = fullName || user.fullName;
    user.bio = bio || user.bio;
    user.link = link || user.link;
    user.profileImg = profileImg || user.profileImg;
    user.coverImg = coverImg || user.coverImg;

    await user.save();

    user.password = null;

    return res.status(200).json(user);
  } catch (error) {
    console.log("Error on updateUserDetals route ", error);

    return res.status(500).json({ error: "Internal server error " });
  }
};
