const express=require("express")
const app=express()

app.get('/',(req,res,next)=>{
   res.render('post/home')
})

module.exports=app