const express = require("express");
const Review = require("../../models/review");
const User = require("../../models/user");
const userAuth = require("../../middleware/user_auth");

const router = express.Router();

// endpoint to create review
router.post("/create_review", userAuth, async (req, res) => {
  const { review, target_id, rating } = req.body;

  // check for required fields
  if (!review || !target_id || !rating)
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });

  try {
    const user = req.user;

    // create document
    const reviewM = new Review;
    reviewM.user_id = user._id;
    reviewM.fullname = user.fullname;
    reviewM.review = review;
    reviewM.target_id = target_id;
    reviewM.rating = rating;
    reviewM.img_url = user.img_url;
    reviewM.timestamp = Date.now();

    // fetch target document and calculate rating
    const target_doc = await User.findById({ _id: target_id }, { rating: 1, no_of_ratings: 1 }).lean()

    const new_rating = ((target_doc.rating * target_doc.no_of_ratings) + rating) / (target_doc.no_of_ratings + 1);
    const f = rating.toString().slice(0, 1);
    console.log(new_rating);

    // update target document
    await User.updateOne({ _id: target_id }, {
      rating: new_rating, 
      $inc: {
        total_reviews: 1
        // no_of_ratings: 1, [`rating_meta_data.${f}`]: 1
      }
    });

    // save review document    
    await reviewM.save();

    return res.status(200).send({ status: "ok", msg: "success", review: reviewM });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
  }
});

// endpoint to view reviews of a user
router.post("/view_reviews", userAuth, async (req, res) => {
  const { target_id } = req.body;

  if (!target_id) {
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });
  }

  try {
    //fetch documents
    const reviews = await Review.find({ target_id }).lean();

    if (reviews.length === 0)
      return res.status(200).send({ status: "ok", msg: 'no review at the moment', count: 0, reviews: [] });

    return res.status(200).send({ status: "ok", msg: "success", reviews, count: reviews.length });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});


326435

// // endpoint to view customer reviews
// router.post("/view_customer_reviews", async (req, res) => {
//   const { token, category, page_count } = req.body;

//   if (!token || !category || !page_count) {
//     return res.status(400).send({ status: "error", msg: "required fields must be filled" });
//   }

//   try {
//     // token verification
//     jwt.verify(token, process.env.JWT_SECRET,);

//     const resultsPerPage = 20;
//     let page = page_count >= 1 ? page_count : 1;
//     page = page - 1;

//     let reviews = [];
//     //fetch documents
//     if (category === "All meals") {
//       reviews = await Review.find({})
//         .sort({ timestamp: -1 })
//         .limit(resultsPerPage)
//         .skip(resultsPerPage * page)
//         .lean();
//     } else {
//       reviews = await Review.find({ category: { $in: category } })
//         .sort({ timestamp: -1 })
//         .limit(resultsPerPage)
//         .skip(resultsPerPage * page)
//         .lean();
//     }

//     if (reviews.length === 0)
//       return res.status(200).send({ status: "ok", msg: 'no review at the moment', count: 0, reviews: [] });

//     return res.status(200).send({ status: "ok", msg: "success", reviews, count: reviews.length });
//   } catch (e) {
//     console.error(e);
//     if (e.name === 'JsonWebTokenError')
//       return res.status(401).send({ status: "error", msg: "Token verification failed" });

//     return res.status(500).send({ status: "error", msg: "An error occured" });
//   }
// });

// // endpont to edit a review
// router.post("/edit_review", async (req, res) => {
//   const { token, review_id, new_review, new_rating, former_rating, former_review, target_id, target } = req.body; // target: individual or user

//   if (!token || !review_id || !former_review || !former_rating || !target || !target_id) {
//     return res.status(400).send({ status: "error", msg: "required fields must be filled" });
//   }

//   try {
//     // token verification
//     jwt.verify(token, process.env.JWT_SECRET);

//     // fetch target document and calculate rating
//     if (new_rating) {
//       if (target === "user") {
//         const target_doc = await User.findById({ _id: target_id }, { rating: 1, no_of_ratings: 1 }).lean()

//         const calculated_rating = ((target_doc.rating * target_doc.no_of_ratings) + new_rating) / (target_doc.no_of_ratings + 1);
//         const f = new_rating.toString().slice(0, 1);;
//         const g = former_rating.toString().slice(0, 1);;

//         // update target document
//         await User.updateOne({ _id: target_id }, {
//           rating: calculated_rating, $inc: {
//             [`rating_meta_data.${f}`]: 1, [`rating_meta_data.${g}`]: -1
//           }
//         });
//       } else {
//         const target_doc = await Dish.findById({ _id: target_id }, { rating: 1, no_of_ratings: 1 }).lean()

//         const calculated_rating = ((target_doc.rating * target_doc.no_of_ratings) + new_rating) / (target_doc.no_of_ratings + 1);

//         // update target document
//         await Dish.updateOne({ _id: target_id }, {
//           rating: calculated_rating, $inc: {
//             [`rating_meta_data.${new_rating}`]: 1, [`rating_meta_data.${former_rating}`]: -1
//           }
//         });

//         // update order documents 
//         await Order.updateMany({ dish_id: target_id }, { rating: calculated_rating })
//       }
//     }

//     // update review document
//     const review = await Review.findByIdAndUpdate({ _id: review_id }, { review: new_review || former_review, rating: new_rating || former_rating }, { new: true }).lean();

//     return res.status(200).send({ status: "ok", msg: "success", review });
//   } catch (e) {
//     console.error(e);
//     if (e.name === 'JsonWebTokenError')
//       return res.status(401).send({ status: "error", msg: "Token verification failed" });

//     return res.status(500).send({ status: "error", msg: "An error occured" });
//   }
// });

module.exports = router;