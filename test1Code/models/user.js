const { ref } = require('joi');
const mongoose=require('mongoose');
const passportLocalMongoose=require('passport-local-mongoose')
const Schema=mongoose.Schema

const userSchema = new Schema({
    email:{
        type:String,
        required:true,
        unique:true,
    },
    firstName:{
        type:String,
        required:true,
    },
    lastName:{
        type:String,
        required:true,
    },
    username: {
    type: String,
    required: true, 
    unique: true    
  },
  posts:[{
    type:Schema.Types.ObjectId,ref:'Post'
  }]
})
//add a unique username and hash the password
// Configure to find by username OR email
//customise version
userSchema.plugin(passportLocalMongoose);

module.exports=mongoose.model('User',userSchema)

// Passport's built-in function (default)
/* function defaultFindByUsername(model, queryParameters) {
    return model.findOne({ 
        username: queryParameters.username 
    });
}
// Only searches by username field */