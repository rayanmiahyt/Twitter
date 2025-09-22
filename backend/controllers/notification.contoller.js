import Notification from "../models/notification.model.js";

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      to: req.user._id,
    }).populate({
      path: "from",
      select: "username profileImg",
    });

    await Notification.updateMany({ to: req.user._id }, { read: true });

    return res.status(200).json(notifications);
  } catch (error) {
    console.log("Error on Notification route", error);
    return res.status(500).json({ error: "Internal server Error " });
  }
};

export const deleteNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ to: req.user._id });

    return res
      .status(200)
      .json({ massage: "Notification deleted sucessfully" });
  } catch (error) {
    console.log("Error on delete notification route ", error);
    return res.status(500).json({ error: "Internal server error " });
  }
};
