const express = require("express");
const User = require("../../models/user");
const Statistics = require("../../models/statistics");
const Call = require("../../models/call");
const Subscription = require("../../models/subscription");

const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const { sendOTP, sendPasswordReset, sendAppealMail } = require("../../utils/nodemailer");
const userAuth = require("../../middleware/user_auth");
const sendMessage = require("../../utils/africastalking");
const {sendWhatsappOtp, sendSmsOtp} = require("../../utils/twilio");

let OTP, user;

// google signup endpoint
router.post("/google_signup", async (req, res) => {
  const { phone_no, email, password, confirm_password, fullname } = req.body;

  // check for required fields
  if (!email || !password || !confirm_password || !fullname)
    return res
      .status(400)
      .send({ status: "error", msg: "required fields must be filled" });

  try {
    // check for duplicate email
    let found = await User.findOne({ email, is_deleted: false }).lean();
    if (found)
      return res.status(400).send({
        status: "error",
        msg: "an account with this email already exists",
      });

    // check for duplicate phone number if phone number is provided
    if (phone_no) {
      let found2 = await User.findOne({ phone_no, is_deleted: false }).lean();
      if (found2)
        return res.status(400).send({
          status: "error",
          msg: "an account with this phone number already exists",
        });
    }

    // check if password matches
    if (password !== confirm_password)
      return res
        .status(400)
        .send({ status: "error", msg: "password missmatch" });

    const timestamp = Date.now();

    const user = new User();
    user.fullname = fullname;
    user.phone_no = phone_no || "";
    user.email = email;
    user.google_id = password;
    user.google_signup = true;
    user.img_url = "";
    user.img_id = "";
    user.timestamp = timestamp;
    user.password = await bcrypt.hash(password, 10);
    user.favourite_artisans = [];
    user.favourite_jobs = [];
    user.background_img_url = "";
    user.background_img_id = "";
    user.service_category = "";
    user.specific_service = "";
    user.state = "";
    user.city = "";
    user.short_desc = "";
    user.long_desc = "";
    user.facebook_profile_url = "";
    user.insta_profile_url = "";
    user.twitter_profile_url = "";
    user.portfolio_link = "";
    user.gallery_img_urls = [];
    user.gallery_img_ids = [];
    user.card_details = "";
    user.device_token = "";

    await user.save();

    // create call document
    const call = new Call();
    call.user_id = user._id;
    call.designation = "";
    call.channel_name = "";
    call.call_token = "";
    call.fullname = "";
    call.img_url = "";
    call.timestamp = Date.now();

    await call.save();

    // generate token
    const token = jwt.sign(
      {
        _id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET
    );

    await Statistics.updateOne(
      {},
      {
        $inc: {
          no_of_users: 1,
        },
      },
      { upsert: true }
    );

    return res.status(200).send({ status: "ok", msg: "success", user, token });
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .send({ status: "error", msg: "some error occurred", error: e.message });
  }
});

/**
 * endpoint for user to signup(send otp stage)
 * @param phone_no  {string} must be in +234 format
 */
router.post("/signup_stage_one", async (req, res) => {
  const { phone_no, email, password, confirm_password, preferred_method } = req.body;

  // check for required fields
  if (!phone_no || !email || !password || !confirm_password || !preferred_method)
    return res
      .status(400)
      .send({ status: "error", msg: "required fields must be filled" });

  try {
    // check for duplicate email
    let found = await User.findOne({ email, is_deleted: false }).lean();
    if (found)
      return res.status(400).send({
        status: "error",
        msg: "an account with this email already exists",
      });

    // check for duplicate phone number
    let found2 = await User.findOne({ phone_no, is_deleted: false }).lean();
    if (found2)
      return res.status(400).send({
        status: "error",
        msg: "an account with this phone number already exists",
      });

    // check if password matches
    if (password !== confirm_password)
      return res
        .status(400)
        .send({ status: "error", msg: "password missmatch" });

    // authenticate phone_number by sending otp
    OTP = "";
    for (let i = 0; i < 6; i++) {
      OTP += process.env.TWILIO_DIGITS[Math.floor(Math.random() * 10)];
    }

    // handle logic for pereferred method
    if (preferred_method === "email") {
      sendOTP(email, OTP);
    } else if (preferred_method === "sms") {
      sendSmsOtp(phone_no, OTP);
    } else if (preferred_method === "whatasapp") {
      // await sendWhatsappOtp(phone_no, OTP); //  TODO: Comment out later
      sendSmsOtp(phone_no, OTP);
    }

    // // remove when above code is uncommented out
    // sendOTP(email, OTP);

    return res.status(200).send({ status: "ok", msg: "success" });
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .send({ status: "error", msg: "some error occurred", error: e.message });
  }
});

// endpoint for user to signup(verify otp stage) 
router.post("/signup_stage_two", async (req, res) => {
  const { otp, fullname, phone_no, email, password, confirm_password } = req.body;

  // check for required fields
  if (!phone_no || !email || !otp || !password || !confirm_password)
    return res
      .status(400)
      .send({ status: "error", msg: "required fields must be filled" });

  try {
    // if (otp != OTP) {
    //   return res.status(400).send({ status: "error", msg: "Incorrect OTP" });
    // }
    // OTP = "";

    const timestamp = Date.now();

    const user = new User();
    user.fullname = fullname;
    user.phone_no = phone_no || "";
    user.email = email;
    user.google_id = "";
    user.img_url = "";
    user.img_id = "";
    user.timestamp = timestamp;
    user.password = await bcrypt.hash(password, 10);
    user.favourite_artisans = [];
    user.favourite_jobs = [];
    user.background_img_url = "";
    user.background_img_id = "";
    user.service_category = "";
    user.specific_service = "";
    user.state = "";
    user.city = "";
    user.short_desc = "";
    user.long_desc = "";
    user.facebook_profile_url = "";
    user.insta_profile_url = "";
    user.twitter_profile_url = "";
    user.portfolio_link = "";
    user.gallery_img_urls = [];
    user.gallery_img_ids = [];
    user.card_details = "";
    user.device_token = "";
    user.artisan_type = "";

    await user.save();

    await user.save();

    // create call document
    const call = new Call();
    call.user_id = user._id;
    call.designation = "";
    call.channel_name = "";
    call.call_token = "";
    call.fullname = "";
    call.img_url = "";
    call.timestamp = Date.now();

    await call.save();

    // generate token
    const token = jwt.sign(
      {
        _id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET
    );

    await Statistics.updateOne(
      {},
      {
        $inc: {
          no_of_users: 1,
        },
      },
      { upsert: true }
    );

    return res.status(200).send({ status: "ok", msg: "success", user, token });
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .send({ status: "error", msg: "some error occurred", error: e.message });
  }
});

// endpoint to login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res
      .status(400)
      .send({ status: "error", msg: "required fields must be filled" });

  try {
    //check if user exists
    const user = await User.findOneAndUpdate(
      { email },
      { is_online: true, last_login: Date.now() },
      { new: true }
    ).lean();

    if (!user)
      return res.status(404).send({ status: "error", msg: "user not found" });

    // check if user has been blocked
    if (user.is_blocked === true)
      return res.status(400).send({ status: "error", msg: "account blocked" });

    // check if user has been blocked
    if (user.is_banned === true)
      return res.status(400).send({ status: "error", msg: "account banned" });

    // check if user has been deleted
    if (user.is_deleted === true)
      return res.status(400).send({ status: "error", msg: "account deleted" });

    if (await bcrypt.compare(password, user.password)) {
      const token = jwt.sign(
        {
          _id: user._id,
          email: user.email,
        },
        process.env.JWT_SECRET
      );

      // fetch active user subscription document
      const sub = await Subscription.findOne({ user_id: user._id, is_active: true });

      return res
        .status(200)
        .send({ status: "ok", msg: "success", user, token, subscription: sub });
    }
    return res.status(400).send({ status: "error", msg: "incorrect password" });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpoint to logout
router.post("/logout", userAuth, async (req, res) => {
  try {
    const { _id } = req.user;
    // update user document
    await User.updateOne(
      { _id: _id },
      { is_online: false, last_logout: Date.now(), device_token: "" }
    ).lean();

    return res.status(200).send({ status: "ok", msg: "success" });
  } catch (e) {
    console.error(e);
    // token authentication error
    if (e.name === "JsonWebTokenError")
      return res
        .status(401)
        .send({ status: "error", msg: "Token verification failed" });

    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpoint for a user to reset their password
router.post("/forgot_password", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res
      .status(400)
      .send({ status: "error", msg: "All fields must be entered" });
  }

  try {
    // Add Regex for email check
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(String(email).toLocaleLowerCase())) {
      return res
        .status(400)
        .json({ status: "error", msg: "Please enter a valid email" });
    }

    // check if the user exists
    const found = await User.findOne(
      { email },
      { fullname: 1, email: 1 }
    ).lean();

    if (!found) {
      return res.status(400).send({
        status: "error",
        msg: "There is no user account with this email",
      });
    }
    // create resetPasswordCode
    /**
     * Get the current timestamp and use to verify whether the
     * user can still use this link to reset their password
     */

    const timestamp = Date.now();
    const resetPasswordCode = jwt.sign(
      { email, timestamp },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    return res.status(500).json({
      status: "error", msg: "Feature not currently available, Try again later"
    });
    // //send email to user to reset password
    // try {
    //   await sendPasswordReset(email, resetPasswordCode);
    //   return res.status(200).json({
    //     status: "ok",
    //     msg: "Password reset email sent, please check your email",
    //   });
    // } catch (error) {
    //   console.error(error);
    //   return res
    //     .status(500)
    //     .json({ status: "error", msg: "Email not sent", error: error.name });
    // }
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .send({ status: "error", msg: "some error occured", error: e.name });
  }
});



// endpoint to reset password webpage
router.get("/reset_password/:resetPasswordCode", async (req, res) => {
  const resetPasswordCode = req.params.resetPasswordCode;
  try {
    const data = jwt.verify(resetPasswordCode, process.env.JWT_SECRET);

    // const sendTime = data.timestamp;
    // // check if more than 5 minutes has elapsed
    // const timestamp = Date.now();
    // if (timestamp > sendTime) {
    //   console.log("handle the expiration of the request code");
    // }

    return res.send(`<!DOCTYPE html>
<html>
<head>
    <title>Recover Account</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">    
    <style>
        body {
            font-family: 'Poppins', Arial, sans-serif;
            background-color: #f6fff8;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .wrapper {
            max-width: 500px;
            background-color: #ffffff;
            margin: 5% auto;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            border-top: 6px solid #FAA307;
        }
        h2 {
            text-align: center;
            color: #FAA307;
            margin-bottom: 8px;
        }
        h6 {
            text-align: center;
            font-weight: 300;
            color: #4f4f4f;
            margin-top: 0;
            margin-bottom: 20px;
        }
        input[type=text] {
            width: 100%;
            padding: 12px;
            margin: 10px 0;
            border: 1px solid #ccc;
            border-radius: 8px;
            box-sizing: border-box;
            font-size: 14px;
        }
        button {
            background-color: #FAA307;
            color: white;
            padding: 14px;
            margin-top: 10px;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            width: 100%;
            transition: background-color 0.3s ease;
        }
        button:hover {
            background-color: #FAA307cc;
        }
        @media screen and (max-width: 600px) {
            .wrapper {
                width: 90%;
                margin: 10% auto;
                padding: 20px;
            }
        }
    </style>
</head>
<body>    

    <div class="wrapper">
        <h2>Recover Account</h2>
        <h6>Enter your new password</h6>    

        <form action=${process.env.SERVER_URL}/user_auth/reset_password method="post">
            <input type="text" placeholder="Enter new password" name="new_password" required maxlength="11">
            <input type='text' name='resetPasswordCode' value="${resetPasswordCode}" style="display: none;">
            <button type="submit">Submit</button>            
        </form>
    </div>

</body>
</html>`);
  } catch (e) {
    if (e.name === "JsonWebTokenError") {
      // Handle general JWT errors
      console.error("JWT verification error:", e.message);
      return res.status(401).send(`</div>
        <h1>Password Reset</h1>
        <p>Token verification failed</p>
        </div>`);
    } else if (e.name === "TokenExpiredError") {
      // Handle token expiration
      console.error("Token has expired at:", e.expiredAt);
      return res.status(401).send(`</div>
        <h1>Password Reset</h1>
        <p>Token expired</p>
        </div>`);
    }
    console.log(e);
    return res.status(200).send(`</div>
    <h1>Password Reset</h1>
    <p>An error occured!!! ${e.message}</p>
    </div>`);
  }
});

// endpoint to reset password
router.post("/reset_password", async (req, res) => {
  const { new_password, resetPasswordCode } = req.body;

  if (!new_password || !resetPasswordCode) {
    return res
      .status(400)
      .json({ status: "error", msg: "All fields must be entered" });
  }

  try {
    const data = jwt.verify(resetPasswordCode, process.env.JWT_SECRET);
    const password = await bcrypt.hash(new_password, 10);

    // update the phone_no field
    await User.updateOne(
      { email: data.email },
      {
        $set: { password },
      }
    );

    // return a response which is a web page
    return res.status(200).send(`</div>
    <h1>Reset Password</h1>
    <p>Your password has been reset successfully!!!</p>
    <p>You can now login with your new password.</p>
    </div>`);
  } catch (e) {
    if (e.name === "JsonWebTokenError") {
      // Handle general JWT errors
      console.error("JWT verification error:", e.message);
      return res.status(401).send(`</div>
        <h1>Password Reset</h1>
        <p>Token verification failed</p>
        </div>`);
    } else if (e.name === "TokenExpiredError") {
      // Handle token expiration
      console.error("Token has expired at:", e.expiredAt);
      return res.status(401).send(`</div>
        <h1>Password Reset</h1>
        <p>Token expired</p>
        </div>`);
    }
    console.log("error", e);
    return res.status(200).send(`</div>
    <h1>Reset Password</h1>
    <p>An error occured!!! ${e.message}</p>
    </div>`);
  }
});

// endpoint to delete account
router.post("/user_delete_account", userAuth, async (req, res) => {
  const { password } = req.body;

  if (!password)
    return res
      .status(400)
      .json({ status: "error", msg: "All fields must be entered" });

  try {
    // token verification
    const { _id } = req.user;

    // fetch user document
    const user = await User.findOne({ _id: _id }, { password: 1, fullname: 1, email: 1 }).lean();

    // check if password is correct
    if (await bcrypt.compare(password, user.password)) {

      // send mail to the user

      // delete user account
      await User.deleteOne({ _id: _id });

      // update statistics document
      await Statistics.updateOne({}, {
        $inc: { no_of_users: -1 }
      });

      // return a response
      return res.status(200).send({ status: "ok", msg: "success" });
    }
    return res.status(400).send({ status: "error", msg: "incorrect password" });
  } catch (e) {
    console.log("error", e);
    if (e.name === 'JsonWebTokenError')
      return res.status(401).send({ status: "error", msg: "Token verification failed" });

    return res
      .status(503)
      .send({ status: "error", msg: "some error occurred" });
  }
});

/**
 * endpoint to submit block/banned appeal
 * @param  {string} status - either block or ban
 */
router.post("/submit_block_appeal", async (req, res) => {
  const { email, fullname, phone_no, appeal_msg, status } = req.body;

  if (!email || !fullname || !phone_no || !appeal_msg || !status)
    return res
      .status(400)
      .json({ status: "error", msg: "All fields must be entered" });

  try {
    // send appeal mail
    await sendAppealMail(email, fullname, phone_no, appeal_msg, status);

    return res.status(400).send({ status: "error", msg: "success" });
  } catch (e) {
    return res
      .status(503)
      .send({ status: "error", msg: "some error occurred" });
  }
});
module.exports = router;
