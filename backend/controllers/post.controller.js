import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import clodinary from "../lib/cloudinary.js";
import Notification from "../models/notification.model.js";

export const createPost = async (req, res) => {
  try {
    const { text } = req.body;
    let { img } = req.body;

    if (img) {
      const uploadResponce = await clodinary.uploader.upload(img, {
        folder: "Post",
        resource_type: "auto",
      });
      img = uploadResponce.secure_url;
    }

    const newPost = await Post.create({
      user: req.user._id,
      img,
      text,
    });

    return res.status(201).json(newPost);
  } catch (error) {
    console.log("Error on create Post route ", error);

    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ error: "post not found" });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res
        .status(401)
        .json({ error: "Unothorize you are not athorize to delete this post" });
    }

    if (post.img) {
      const postImageId = post.img.split("/").pop().split(".")[0];
      await clodinary.uploader.destroy(postImageId);
    }

    await Post.findByIdAndDelete(postId);

    return res.status(200).json({ massage: "Post deleted Sucessfully" });
  } catch (error) {
    console.log("Error on delete Post route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const likeUnlikePost = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const userLikedPost = post.like.includes(userId);

    if (userLikedPost) {
      // Unlike post
      await Post.updateOne({ _id: postId }, { $pull: { like: userId } });
      await User.updateOne({ _id: userId }, { $pull: { likedPost: postId } });

      const updatedLikes = post.like.filter(
        (id) => id.toString() !== userId.toString()
      );
      res.status(200).json(updatedLikes);
    } else {
      // Like post
      post.like.push(userId);
      await User.updateOne({ _id: userId }, { $push: { likedPost: postId } });
      await post.save();

      const notification = new Notification({
        from: userId,
        to: post.user,
        type: "like",
      });
      await notification.save();

      const updatedLikes = post.like;
      res.status(200).json(updatedLikes);
    }
  } catch (error) {
    console.log("Error in likeUnlikePost controller: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const commentPost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { text } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ error: "Post not found " });
    }

    const commnet = { commentBy: req.user._id, text };

    post.comment.push(commnet);

    await post.save();

    return res.status(200).json(post);
  } catch (error) {
    console.log("Error on commentPost route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllPost = async (req, res) => {
  try {
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comment.commentBy",
        select: "-password",
      });

    if (!posts) {
      return res.status(200).json([]);
    }

    return res.status(200).json(posts);
  } catch (error) {
    console.log("Error on getAllPost route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getLikedPost = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }

    const likedPost = await Post.find({ _id: { $in: user.likedPost } })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comment.commentBy",
        select: "-password",
      });

    return res.status(200).json(likeUnlikePost);
  } catch (error) {
    console.log("Error on getLikedPost route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getfollowingPost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const following = user.following;

    const feedPost = await Post.find({ user: { $in: following } })
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comment.commentBy",
        select: "-password",
      });

    return res.status(200).json(feedPost);
  } catch (error) {
    console.log("Error on getfollowingPost route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getUserPost = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username });

    if (!user) {
      return res
        .status(404)
        .json({ error: "user not found with this username" });
    }

    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comment.commentBy",
        select: "-password",
      });

    return res.status(200).json(posts);
  } catch (error) {
    console.log("Error on getUserPost route", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
