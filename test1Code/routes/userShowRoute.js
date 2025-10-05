const express=require("express")
const app=express()
//require Schemas
const User = require('../models/user');
//error handling require
const asyncHandler = require('../utils/errorHandler/asyncHandler');
const AppError = require('../utils/errorHandler/appError');


//show page
app.get('/:id',asyncHandler(async(req,res,next)=>{
     const {id}=req.params
     const user=await User.findById(id)
    .populate('posts'); 
    if (!user) {
        return next(new AppError('User not found', 404));
    }
   res.render('user/show',{user})

}))

module.exports=app