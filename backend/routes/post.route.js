import { Router } from "express";
import {auth} from "../middlewares/auth.middleware.js"
import { commentPost, createPost, deletePost, getAllPost, getfollowingPost, getLikedPost, getUserPost, likeUnlikePost,  } from "../controllers/post.controller.js"

const router = Router();

router.get("/all",auth,getAllPost)
router.get("/following",auth,getfollowingPost)
router.get("/user/:username",auth,getUserPost)
router.get("/likes/:id",auth,getLikedPost)
router.post("/create",auth,createPost)
router.post("/like/:id",auth,likeUnlikePost)
router.post("/comment/:id",auth,commentPost)
router.delete("/:id",auth,deletePost)

export default router;
