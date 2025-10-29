const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const User = require("./models/user.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/reviews.js");
const UserRouter = require("./routes/user.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";


async function main() {
  await mongoose.connect(MONGO_URL);
}
// Database Connection
main()
  .then(() => console.log("Connected to DB"))
  .catch(err => console.log(err));


// App Configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));


const sessionOptions = {
  secret : "mysupersecretcode",
  resave: false,
  saveUninitialized:true,
  cookie:{
    expires: Date.now() +7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true,
  },

};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next) => {
  res.locals.sucess = req.flash("Sucess"); 
  res.locals.error = req.flash("error");
  next();
})

// Routes
app.get("/", (req, res) => {
  res.send("Hi, I am root");
});


// app.get("/demouser", async(req,res) =>{
//   let fakeUser = new User({
//     email: "student@gmail.com",
//     username:"delta-student"
//   });
// let registeredUser= await User.register(fakeUser,"helloworld");
// res.send(registeredUser);
// })

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",UserRouter);




// const validateListing = (req,res,next) => {
//   let {error} = listingSchema.validate(req.body);
//    if(error){
//     let errMsg = error.details.map((el) => el.message).join(",");
//     throw new ExpressError(400, errMsg); 
//    }else{
//     next();
//    }
// };

// const validateReview = (req,res,next) => {
//   let {error} = reviewSchema.validate(req.body);
//    if(error){
//     let errMsg = error.details.map((el) => el.message).join(",");
//     throw new ExpressError(400, errMsg);
//    }else{
//     next();
//    }
// };



// // Index Route
// app.get("/listings", wrapAsync(async (req, res) => {
//   const allListings = await Listing.find({});
//   res.render("listings/index.ejs", { allListings });
// }));

// // New Route
// app.get("/listings/new", (req, res) => {
//   res.render("listings/new.ejs");
// });

// // Show Route
// app.get("/listings/:id", wrapAsync(async (req, res) => {
//   const { id } = req.params;
//   const listing = await Listing.findById(id).populate("reviews");
//   res.render("listings/show.ejs", { listing });
// }));

// // Create Route
// app.post("/listings", validateListing,
//   wrapAsync(async (req, res) => {
//   const newListing = new Listing(req.body.listing);
//   await newListing.save();
//   res.redirect("/listings");
// }));

// // Edit Route
// app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
//   const { id } = req.params;
//   const listing = await Listing.findById(id);
//   res.render("listings/edit.ejs", { listing });
// }));

// // Update Route
// app.put("/listings/:id",validateListing,
//    wrapAsync(async (req, res) => {
//   const { id } = req.params;
//   await Listing.findByIdAndUpdate(id, { ...req.body.listing });
//   res.redirect(`/listings/${id}`);
// }));

// // Delete Route
// app.delete("/listings/:id", wrapAsync(async (req, res) => {
//   const { id } = req.params;
//   await Listing.findByIdAndDelete(id);
//   res.redirect("/listings");
// }));

// 404 Handler
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

// Error Handler
app.use((err, req, res, next) => {
  const { statusCode = 500, message = "Something went wrong!" } = err;
  res.render("error.ejs",{message});
  //res.status(statusCode).render("error.ejs", { err });
});

// Server Start
app.listen(8080, () => {
  console.log("Server is listening on port 8080");
});