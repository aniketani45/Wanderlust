const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const defaultImages = [
  "https://source.unsplash.com/800x600/?villa",
  "https://source.unsplash.com/800x600/?cottage",
  "https://source.unsplash.com/800x600/?mountain-house",
  "https://source.unsplash.com/800x600/?modern-home",
  "https://source.unsplash.com/800x600/?apartment",
  "https://source.unsplash.com/800x600/?beach-house",
  "https://source.unsplash.com/800x600/?city-building",
  "https://source.unsplash.com/800x600/?farmhouse",
];

const listingSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  image: {
    type: String,
    default: () => defaultImages[Math.floor(Math.random() * defaultImages.length)],
    set: (v) => v === "" 
        ? defaultImages[Math.floor(Math.random() * defaultImages.length)] 
        : v,
  },
  price: Number,
  location: String,
  country: String,
});


listingSchema.post("findOneAndDelete",async (listing) =>{
  if(listing){
    await Review.deleteMany({_id :{$in: listing.reviews}});
  }
  
});
module.exports = mongoose.model("Listing", listingSchema);
