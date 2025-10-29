const express = require("express");
const router = express.Router({mergeParams: true});
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const Review = require("../models/review.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");


const validateReview = (req,res,next) => {
  let {error} = reviewSchema.validate(req.body);
   if(error){
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);  
   }else{
    next();
   }
};


//Reviews
//Post Route
router.post("/",validateReview,wrapAsync(async(req,res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);

  listing.reviews.push(newReview);

  await newReview.save();
  await listing.save();
  res.redirect(`/listings/${listing._id}`);
  console.log("new review saved");
  res.send("new review saved");
 } ))


//Delete Route
router.delete("/:reviewId",wrapAsync(async(req,res)=>{
  let{ id,reviewId} = req.params;
  await Review.findByIdAndDelete  (reviewId);
  await Listing.findByIdAndUpdate(id,{$pull:{reviews: reviewId}});
  res.redriect(`/listings/${id}`);
}))
 

module.exports=router;