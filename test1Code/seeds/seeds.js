const mongoose = require('mongoose');
const Post = require('../models/post'); // adjust path if needed

// Connect to DB
mongoose.connect('mongodb://127.0.0.1:27017/my_first_try');

const samplePosts = [
  {
    images: "https://res.cloudinary.com/dk8s5vyv0/image/upload/v1712345678/camping1.jpg",
    description: "Beautiful sunset at the mountain campsite! 🌄 #nature",
    likes: "42"
  },
  {
    images: "https://res.cloudinary.com/dk8s5vyv0/image/upload/v1712345679/beach2.jpg",
    description: "Beach day with friends. Perfect weather! 🏖️",
    likes: "89"
  },
  {
    images: "https://res.cloudinary.com/dk8s5vyv0/image/upload/v1712345680/forest3.jpg",
    description: "Hiking through the green forest. So peaceful! 🌲",
    likes: "27"
  },
  {
    images: "https://res.cloudinary.com/dk8s5vyv0/image/upload/v1712345681/lake4.jpg",
    description: "Morning by the lake. Coffee and calmness ☕",
    likes: "105"
  },
  {
    images: "https://res.cloudinary.com/dk8s5vyv0/image/upload/v1712345682/city5.jpg",
    description: "City lights at night. Urban vibes! 🌃",
    likes: "63"
  }
]; 

const seedDB = async () => {
  await Post.deleteMany({}); // clear existing posts
  await Post.insertMany(samplePosts);
  console.log("✅ 5 sample posts added!");
  mongoose.connection.close();
};

seedDB();       