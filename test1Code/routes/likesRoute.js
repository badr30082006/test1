const express=require("express")
const app=express()
//require Schemas
const Post = require('../models/post');
//error handling require
const asyncHandler = require('../utils/errorHandler/asyncHandler');
const AppError = require('../utils/errorHandler/appError');
const { isLogin } = require('../loginMiddleware');


const Like = require('../models/like');

app.post('/:id/like', isLogin, asyncHandler(async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    return next(new AppError(404, 'Post not found'));
  }

  const userId = req.user._id;
  const existingLike = await Like.findOne({ user: userId, post: req.params.id });
  
  if (existingLike) {
    // Unlike
    await Like.deleteOne({ _id: existingLike._id });
    post.likes = Math.max(0, post.likes - 1);
  } else {
    // Like
    await Like.create({ user: userId, post: req.params.id });
    post.likes += 1;
  }
  
  await post.save();
  
  res.json({ likes: post.likes, hasLiked: !existingLike });
}));

module.exports=app