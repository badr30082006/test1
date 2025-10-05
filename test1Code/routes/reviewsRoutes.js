const express=require('express')
const app=express.Router({ mergeParams: true })
const asyncHandler = require('../utils/errorHandler/asyncHandler');
const Post = require('../models/post')
const Review = require('../models/review')
const { isLogin } = require('../loginMiddleware');

app.post('/',isLogin,asyncHandler(async(req,res,next)=>{
   const {id}=req.params
   const post=await Post.findById(id)

       if (!req.body.review) {
        return res.status(400).send('Review data is required');
    }

   const review= new Review(req.body.review)
   review.author = req.user._id; 
   post.reviews.push(review)
   await review.save()
   await post.save()
   req.flash('success','review successfully add')
   res.redirect(`/post/${id}`)
}))

app.delete('/:reviewId',isLogin,asyncHandler(async(req,res,next)=>{
    const {id,reviewId}=req.params 
    await Post.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
    await Review.findByIdAndDelete(reviewId)
    req.flash('success','review successfully deleted')
   res.redirect(`/post/${id}`)
}))

module.exports=app