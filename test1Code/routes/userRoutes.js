const express=require('express')
const app=express.Router()
const User = require('../models/user') 
const asyncHandler = require('../utils/errorHandler/asyncHandler');
const flash = require('connect-flash'); 
const passport = require('passport')
const { storeReturnTo } = require('../loginMiddleware');

//sign Up routes
app.get('/register',(req,res)=>{
    res.render('user/signUp')
})
app.post('/register', asyncHandler(async(req, res, next) => {
    try {
        const {email, username, password, firstName, lastName} = req.body;
        
        // Check if email and username already exists on my db
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            req.flash('error', 'Email already registered')
            return res.render('user/signUp');
        }
        const existingUserName = await User.findOne({ username });
        if (existingUserName) {
            req.flash('error', 'Username already taken')
            return res.render('user/signUp',);
        }
        
        const user = new User({email, username, firstName, lastName});
        const registerUser = await User.register(user, password);
        
        req.login(registerUser, err => {
            if(err) return next(err);
            req.flash('success','register successfully')
            res.redirect('/post');
        });
    } catch(e) {
        req.flash('error',e.message)
        res.redirect('/register')
        }
}))

//login in routes
app.get('/login', (req, res) => {
    res.render('user/login')
})
app.post('/login',storeReturnTo,passport.authenticate('local',{failureFlash:true,failureRedirect:'/login'}),(req,res)=>{
    ///run if the user succefuly authenticate
    const redirectUrl = res.locals.returnTo || '/post'
    req.flash('success','welcome  to posts')
    res.redirect(redirectUrl)
})

//log out
app.get('/logout',(req,res,next)=>{
    req.logout(function(err){
        if(err){
            return next(err)
        }
        req.flash('success','log out succesfuly')
        res.redirect('/post') 
    })
})
    


module.exports=app