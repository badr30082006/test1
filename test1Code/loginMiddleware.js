const Review = require('./models/review'); 
const Post = require('./models/post');
const AppError = require('./utils/errorHandler/appError') 

//authentication middleware
// Middleware to check if user is logged in
/* Checks if user is authenticated (logged in) using Passport's req.isAuthenticated() method
If NOT authenticated:

Saves the URL they were trying to access in req.session.returnTo
Shows error message "You need to log in first"
Redirects to /login


If authenticated: calls next() to continue to the protected route */
module.exports.isLogin=(req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.returnTo = req.originalUrl;
        req.flash('error', 'You need to log in first');
        return res.redirect('/login');
    }
    next();
};

// Middleware to save returnTo before passport clears session

module.exports.storeReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
};


//Middleware to check auhtorozation

module.exports.isAuthour=async(req,res,next)=>{
    const{id}=req.params
     const post = await Post.findById(id);
    if(!post.author.equals(req.user._id)){
        req.flash('error',"sorry you can't do it")
        return res.redirect(`/post/${id}`)
    }
    next()
}

module.exports.isReviewAuthor=async(req,res,next)=>{
    const{id,reviewId}=req.params
    const review = await Review.findById(reviewId) 
    if(!review.author.equals(req.user._id)){
        req.flash('error',"sorry you can't do it")
        return res.redirect(`/post/${id}`)
    }
    next()
}

