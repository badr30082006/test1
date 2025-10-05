const express=require("express")
const app=express()
const path=require('path')
const mongoose =require('mongoose')
//fro the env files 
require('dotenv').config();
const methodOverride=require('method-override')
//flash need to be use 
const flash=require('connect-flash')
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
//configue passport
const localStrategy=require('passport-local')
const ejsMate=require('ejs-mate')
//require Schemas
const Post = require('./models/post');
//error handling require

const AppError = require('./utils/errorHandler/appError');
const postsRoutes=require('./routes/postsRoutes')
const homeRoute=require('./routes/homeRoute')
const userRoutes=require('./routes/userRoutes')
const likesRoutes=require('./routes/likesRoute')
const reviewsRoutes=require('./routes/reviewsRoutes')
const userShowRoute=require('./routes/userShowRoute')
const User=require('./models/user') 


//parse the post json and html requests
app.use(express.urlencoded({extended:true}))

app.use(methodOverride('_method'));

// Serve public files 
app.use(express.static(path.join(__dirname, 'public')));

app.use(flash())

//session must be before passports middlewear

//session configue
const secret=process.env.SECRET || 'thisshouldbeabettersecret!'
//Store Sessions in MongoDB
const store = MongoStore.create({
    mongoUrl: process.env.DB_URL || 'mongodb://127.0.0.1:27017/my_first_try',
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret:secret,
    }
});
//Session Middleware
app.use(session({
    secret:secret,
    store:store,//to store my code on the db
    saveUninitialized:true,
    resave:false,
    cookie:{
        httpOnly:true,
        expires:Date.now()+1000*60*60*24*7,
        maxAge:1000*60*60*24*7,
    }
}))

//passports middlewear

app.use(passport.initialize())
app.use(passport.session())

app.use((req,res,next)=>{
    res.locals.currentUser = req.user;
    res.locals.success=req.flash('success');
    res.locals.error=req.flash('error');
    next()
})

app.engine('ejs',ejsMate)
app.set('view engine','ejs')
app.set('views',path.join(__dirname,'views'))

//passport configue
passport.use(new localStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//connect mongoose
main().catch(err => console.log('mogoose err',err));
async function main() {
    const db = process.env.DB_URL || 'mongodb://127.0.0.1:27017/my_first_try';
    await mongoose.connect(db);
    console.log('well connect👌')
}


//routes
//home route
app.use('/home',homeRoute)

//user routes
app.use('/',userRoutes)
app.use('/post',likesRoutes)

//posts routes
app.use('/post',postsRoutes)
app.use('/user',userShowRoute)

app.use('/post/:id/reviews',reviewsRoutes)




app.all(/(.*)/, (req, res, next) => {
   next(new AppError(404, 'Page not found'))
})

app.use((err,req,res,next)=>{
   const { status = 500 } = err;
   if(!err.message)err.message='Something went wrong!'
   res.status(status).render('error',{err});
})

const port=process.env.PORT ||3000
app.listen(port,()=>{
    console.log(`listinng on port ${port}😊`)
})