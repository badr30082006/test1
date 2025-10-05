const express=require("express")
const app=express()
//fro the env files 
require('dotenv').config();
//require Schemas
const Post = require('../models/post');
const User = require('../models/user');
//error handling require
const asyncHandler = require('../utils/errorHandler/asyncHandler');
const AppError = require('../utils/errorHandler/appError');
const upload = require('../utils/multer');
const cloudinary = require('../utils/cloudinary');
const { isLogin,isAuthour } = require('../loginMiddleware');


app.get('/',asyncHandler(async(req,res,next)=>{
  const Posts = (await Post.find().populate('author'))
    .sort(() => Math.random() - 0.5);
  const user = (await User.find())
    .sort(() => Math.random() - 0.5);
   res.render('post/index',{Posts,User:user})
}))

//new post
app.post('/',isLogin,upload.array('images', 5),asyncHandler(async(req,res,next)=>{
    const post= new Post(req.body.post)
    post.images=req.files.map(f=>({url:f.path.trim(),filename:f.filename}))
    post.likes=0;
    //to assign the post to it user
    post.author = req.user._id 
    // Add post ID to user's posts array
    req.user.posts.push(post._id);
    await req.user.save();
    await post.save()
    res.redirect('/post')
}))
//show page
app.get('/:id',upload.array('images'),asyncHandler(async(req,res,next)=>{
     const {id}=req.params
     const post=await Post.findById(id).populate({
      path: 'reviews',
      populate: {
        path: 'author',
      }
    })
    .populate('author'); 
    if (!post) {
        return next(new AppError('post not found', 404));
    }
   res.render('post/show',{post})

}))

app.get('/:id/update',isLogin,isAuthour,upload.array('images'),asyncHandler(async(req,res,next)=>{
     const {id}=req.params
     const post=await Post.findById(id).
  populate('author')
  if (!post) {
        return next(new AppError('post not found', 404));
    }
   res.render('post/update',{post})

}))
//update route
app.put('/:id/update',isLogin,isAuthour, upload.array('images'), asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  
  // 1. Find the post first
  const post = await Post.findById(id);
  if (!post) {
   req.flash('error', 'Post not found'); 
    return res.redirect('/post');
  }

  // 2. Update description (if provided)
  if (req.body.post?.description) {
    post.description = req.body.post.description;
  }

  // 3. delete the checked images
  if (req.body.deleteImages && req.body.deleteImages.length > 0) {
    // Delete from Cloudinary
    const deletePromises = req.body.deleteImages.map(filename => 
      cloudinary.uploader.destroy(filename).catch(err => {
        console.log(`Cloudinary delete error for ${filename}:`, err.message);
      })
    );
    //Wait for all selected images to be delete
    await Promise.all(deletePromises);

    // Remove from DB
    post.images = post.images.filter(img => 
      !req.body.deleteImages.includes(img.filename)
    );
  }

  // 4. add the new image uploads
  if (req.files && req.files.length > 0) {
    const newImages = req.files.map(f => ({
      url: f.path.trim(),
      filename: f.filename
    }));
    //the bar limit at 5
    const maxImages = 5;
    const currentImages = post.images.length;
    const remainingImagesCanAdd = maxImages - currentImages;

    if (remainingImagesCanAdd > 0) {
      const imagesToAdd = newImages.slice(0, remainingImagesCanAdd);
      post.images.push(...imagesToAdd);
    } else {
      req.flash('info', 'Maximum 5 images allowed. New images not added.'); 
    }
  }

  // 5. Save change
  await post.save();
  req.flash('success', 'Post updated successfully!'); 
  res.redirect(`/post/${id}`);
}));
//delete post
app.delete('/:id',isLogin,isAuthour, asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  
  // 1. Find the post first 
  const post = await Post.findById(id);
  if (!post) {
  req.flash('danger', 'Post not found');
    return res.redirect('/post');
  }

  // 2. Delete all images from Cloudinary
  if (post.images && post.images.length > 0) {
    const deletePromises = post.images.map(img => 
      cloudinary.uploader.destroy(img.filename).catch(err => {
        console.log(`Cloudinary delete error for ${img.filename}:`, err.message);
      })
    );
    await Promise.all(deletePromises);
  }

  // 3. Delete the post from database
  await Post.findByIdAndDelete(id);

  res.redirect('/post');
}));

module.exports=app