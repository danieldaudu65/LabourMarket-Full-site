const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../../models/user");
const Call = require("../../models/call");
const VerificationRequest = require("../../models/verification_request");
const Subscription = require("../../models/subscription");
const Statistics = require("../../models/statistics");

const { bucket } = require("../../services/firebase_service_config");
const uploader = require("../../utils/multer");
const cloudinary = require("../../utils/cloudinary");
const userAuth = require("../../middleware/user_auth");
const { adminNoti } = require("../../websocket");
// const { sendNotificationToDevice } = require("../../controllers/push_notification_controller");

const router = express.Router();

// const LABOURMARKET_LOGO = process.env.LABOURMARKET_LOGO;
// const APP_NAME = process.env.APP_NAME;

// const handleNotification = async (receiverId, postImg, notiTitle, notiSubtitle, data) => {
//     const user = await User.findOne({ _id: receiverId }, { settings: 1, device_token: 1, os_type: 1 }).lean();
//     if (user?.device_token !== "a" && user?.settings?.receive_notifications === "yes") {
//         sendNotificationToDevice([user.device_token], postImg, notiTitle, notiSubtitle, data, user.os_type);
//     }
// };

// endpoint to change passowrd
router.post("/change_password", userAuth, async (req, res) => {
    const { old_password, new_password, confirm_new_password } = req.body;

    if (!old_password || !new_password || !confirm_new_password) {
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });
    }

    try {
        const user = req.user;

        //check if password is correct
        if (await bcrypt.compare(old_password, user.password)) {
            // check for new password match
            if (new_password !== confirm_new_password)
                return res.status(400).send({ status: "error", msg: "password mismatch" });

            // generate hash password
            const hashed_password = await bcrypt.hash(new_password, 10);

            // update user document 
            await User.updateOne({ _id: user._id }, { password: hashed_password }).lean();

            return res.status(200).send({ status: "ok", msg: "success", user });
        }

        return res.status(400).send({ status: "error", msg: "incorrect password", user });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

/**
 * endpoint to edit profile
 * @param {string} role - either artisan or user
 * @param {string} artisan_type - either hard (hard skils) for or soft (digital skills) 
 */
router.post("/edit_profile", userAuth, uploader.fields([{ name: 'profile_pic', maxCount: 1 }, { name: 'background_img', maxCount: 1 }]), async (req, res) => {
    const { fullname, phone_no, role, artisan_type, service_category, specific_service, state, city, min_service_charge, short_desc, long_desc, facebook_profile_url, insta_profile_url, twitter_profile_url, portfolio_link, is_fixed_price } = req.body;

    try {
        let user = req.user;

        // Upload images if provided
        let img_url, background_img_url, img_id, background_img_id;

        if (req.files['profile_pic']) {
            // check if user has profile image and destroy it
            if (user.img_url) {
                await cloudinary.uploader.destroy(user.img_id);
            }
            // upload profile picture
            const { secure_url, public_id } = await cloudinary.uploader.upload(req.files['profile_pic'][0].path, {
                folder: 'profile_imgs',
            });
            img_url = secure_url;
            img_id = public_id;

            // update call document
            await Call.updateOne({ user_id: user._id }, { img_url: secure_url });
        }

        if (req.files['background_img']) {
            // check if user has profile image and destroy it
            if (user.background_img_url) {
                await cloudinary.uploader.destroy(user.background_img_id);
            }
            const { secure_url, public_id } = await cloudinary.uploader.upload(req.files['background_img'][0].path, {
                folder: 'background_imgs',
            });
            background_img_url = secure_url;
            background_img_id = public_id;
        }

        // update user document
        user = await User.findByIdAndUpdate(
            { _id: user._id }, {
            fullname: fullname || user.fullname,
            phone_no: phone_no || user.phone_no,
            role: role || user.role,
            artisan_type: artisan_type || user.artisan_type,
            service_category: service_category || user.service_category,
            specific_service: specific_service || user.specific_service,
            state: state || user.state,
            city: city || user.city,
            min_service_charge: min_service_charge || user.min_service_charge,
            short_desc: short_desc || user.short_desc,
            long_desc: long_desc || user.long_desc,
            is_fixed_price: is_fixed_price || user.is_fixed_price,
            facebook_profile_url: facebook_profile_url || user.facebook_profile_url,
            insta_profile_url: insta_profile_url || user.insta_profile_url,
            twitter_profile_url: twitter_profile_url || user.twitter_profile_url,
            portfolio_link: portfolio_link || user.portfolio_link,
            img_id: img_id || user.img_id,
            img_url: img_url || user.img_url,
            background_img_id: background_img_id || user.background_img_id,
            background_img_url: background_img_url || user.background_img_url
        }, { new: true }
        ).lean();

        return res.status(200).send({ status: "ok", msg: "success", user });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to view profile
router.post("/view_profile", userAuth, async (req, res) => {
    try {
        const user = req.user;

        // fetch active user subscription document
        const sub = await Subscription.findOne({ user_id: user._id, is_active: true });

        // setTimeout(handleNotification, 1000, "688092350f0ab8dc67d06b0b", LABOURMARKET_LOGO, APP_NAME, "test", sub);

        return res.status(200).send({ status: "ok", msg: "success", user, subscription: sub });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to set device token and os_type
router.post("/set_device_token", async (req, res) => {
    const { device_token, os_type, token } = req.body;

    if (!device_token || !os_type || !token)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // verify token
        const { _id } = jwt.verify(token, process.env.JWT_SECRET);

        // update user document
        const Muser = await User.findByIdAndUpdate({ _id: _id }, { device_token, os_type }, { new: true, device_token: 1, os_type: 1 }).lean();

        return res.status(200).send({ status: "ok", msg: "success", user: Muser });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

/**
 * Endpoint to edit account settings
 * @param {object} settings the setting of the account with the full object properties 
 * format: {
            "dark_mode": "yes",
            "receive_notifications": "yes",
            "receive_message_alerts": "yes"
        }
 * if the user sets one or more field(s) it should return the complete setting object containing the edited field(s) and the unedited fields
 */
router.post("/edit_account_settings", userAuth, async (req, res) => {
    const { settings } = req.body;

    if (!settings)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const { _id } = req.user;

        // update user document
        const user = await User.findByIdAndUpdate({ _id: _id }, { settings }, { new: true, settings: 1 }).lean();

        return res.status(200).send({ status: "ok", msg: "success", settings: user.settings });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to upload gallery images
router.post('/upload_gallery_imgs', userAuth, uploader.array('images'), async (req, res) => {
    if (req.files === undefined)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        const user = req.user;

        let img_urls = [], img_ids = [];
        // upload file to cloudinary
        for (let i = 0; i < req.files.length; i++) {
            const { secure_url, public_id } = await cloudinary.uploader.upload(req.files[i].path, { folder: 'gallery_imgs' });
            img_ids.push(public_id);
            img_urls.push(secure_url);
        }

        // update user document
        await User.updateOne({ _id: user._id }, {
            gallery_img_ids: [...user.gallery_img_ids, ...img_ids],
            gallery_img_urls: [...user.gallery_img_urls, ...img_urls]
        });

        return res.status(200).json({ status: 'ok', msg: "success", img_urls, img_ids });
    } catch (e) {
        console.error(e);
        return res.status(403).json({ status: 'ok', msg: 'An error occured' });
    }
});

// endpoint to delete a gallery image
router.post('/delete_gallery_img', userAuth, async (req, res) => {
    const { img_id, img_url } = req.body;

    // check for required field
    if (!img_id || !img_url)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        const { _id } = req.user;

        // delete file from cloudinary
        await cloudinary.uploader.destroy(img_id);

        // update user document
        await User.updateOne({ _id }, {
            $pull: { gallery_img_urls: img_url, gallery_img_ids: img_id }
        });

        return res.status(200).json({ status: 'ok', msg: "success" });
    } catch (e) {
        console.error(e);
        return res.status(403).json({ status: 'ok', msg: 'An error occured' });
    }
});

// endpoint to request for verification
router.post("/request_verification", userAuth, uploader.single('file'), async (req, res) => {
    const { fullname } = req.body;

    if (!fullname || req.file === undefined)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const user = req.user;

        // check if user is subscribed
        if (!user.is_subscribed)
            return res.status(403).send({ status: "error", msg: "you need to be subscribed to request for verification" });

        // upload field
        const { secure_url, public_id } = await cloudinary.uploader.upload(req.file.path, { folder: 'verification_requests' });

        // create verification request object
        const request = new VerificationRequest();
        request.fullname = fullname;
        request.img_url = secure_url;
        request.img_id = public_id;
        request.timestamp = Date.now();
        request.user_id = user._id;
        request.user_type = user.role === 'user' ? 'user' : (user.artisan_type === 'hard') ? 'artisan' : 'digiatal creative';
        request.specific_service = user.specific_service;
        request.state = user.state;
        request.city = user.city;
        request.phone_no = user.phone_no;

        await request.save();

        // update statistics document
        const { verification_request_noti } = await Statistics.findOneAndUpdate({}, { $inc: { total_workman_earnings: 4000, verification_request_noti: 1 } }, { new: true, verification_request_noti: 1 }).lean();
        adminNoti('new verification request', verification_request_noti);

        return res.status(200).send({ status: "ok", msg: "success", request });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to upload gallery video
router.post("/upload_gallery_video", userAuth, uploader.array("videos"), async (req, res) => {
    // check for required fields
    if (req.files === undefined)
        return res.status(400).send({ status: "error", msg: "all fields must be filled" });

    try {
        const user = req.user;

        const urls = [], ids = [];
        // upload files
        for (let i = 0; i < req.files.length; i++) {
            // upload file to cloudinary
            const { secure_url, public_id } = await cloudinary.uploader.upload(req.files[i].path, { folder: 'gallery_videos', resource_type: "video" });
            ids.push(public_id);
            urls.push(secure_url);

            // // get extension
            // const path = require("path");
            // const ext = path.extname(req.files[i].originalname);

            // // generate file name
            // const gen_filename = 'VID_' + Date.now() + ext;

            // const [file] = await bucket.upload(req.files[i].path, {
            //     destination: `gallery-vidoes/${gen_filename}`,
            // });

            // // make the file public
            // await file.makePublic();

            // urls.push(`https://storage.googleapis.com/${bucket.name}/${file.name}`);
            // ids.push(`gallery-vidoes/${gen_filename}`);
        }

        // update user document
        await User.updateOne({ _id: user._id }, {
            gallery_video_ids: [...user.gallery_video_ids, ...ids],
            gallery_video_urls: [...user.gallery_video_urls, ...urls]
        });

        return res.status(200).send({ status: "ok", msg: "success", ids, urls });
    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: "error", msg: "some error occurred", e });
    }
});

// endpoint to delete gallery video
router.post("/delete_gallery_video", userAuth, async (req, res) => {
    const { deleted_video_id, deleted_video_url } = req.body;

    // check for required fields
    if (!deleted_video_id || !deleted_video_url)
        return res.status(400).send({ status: "error", msg: "all fields must be filled" });

    try {
        const {_id} = req.user;
        // delete files from cloudinary
        await cloudinary.uploader.destroy(deleted_video_id);

        // // delete file from firebase storage
        // await bucket.file(deleted_video_id).delete();

        // update user document
        await User.updateOne({ _id }, {
            $pull: { gallery_video_urls: deleted_video_url, gallery_video_ids: deleted_video_id }
        });

        return res.status(200).send({ status: "ok", msg: "success" });

    } catch (e) {
        console.log(e);
        return res
            .status(500)
            .send({ status: "error", msg: "some error occurred", e });
    }
});

module.exports = router;