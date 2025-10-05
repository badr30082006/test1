const mongoose =require('mongoose')
const Schema=mongoose.Schema

const imageSchema=new Schema({
    url:String,
    filename: String,
})

const postSchema=new Schema({
    images:[imageSchema],
    description:{
        type:String,
    },
    likes: { type: Number, default: 0 },
    author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
    },
     reviews:[{
        type:Schema.Types.ObjectId, ref:'Review'
    }]
})

postSchema.post('findOneAndDelete',async function (post) {
    if(post.reviews.length){
        await Review.deleteMany({_id:{$in:post.reviews}})
    }
})

module.exports=mongoose.model('Post',postSchema)