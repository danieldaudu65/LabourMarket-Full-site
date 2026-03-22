const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const passwordGenerator = require('generate-password');
const express = require("express");

const Admin = require("../../models/admin");
const Statistics = require("../../models/statistics");
const Conversation = require("../../models/conversation");

const userAuth = require("../../middleware/user_auth");
const uploader = require("../../utils/multer");
const cloudinary = require("../../utils/cloudinary");
const { sendAdminMail } = require("../../utils/nodemailer");

const router = express.Router();
dotenv.config();

/**
 * endpoint for admin to create admin
 * @param {boolean} is_chat set to true if the role is master admin or customer suport else false
 */
router.post("/create_admin", userAuth, uploader.single("image"), async (req, res) => {
    const { fullname, email, phone_no, role, is_chat, address } = req.body;

    // check for required fields
    if (!phone_no || !fullname || !email || !role || is_chat === null || is_chat === undefined)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {

        // check if admin with the same email already exists
        const existingAdmin = await Admin.findOne({ email }).lean();
        if (existingAdmin)
            return res.status(400).send({ status: "error", msg: "admin with this email already exists" });

        // check if admin with the same phone number already exists
        const existingPhoneAdmin = await Admin.findOne({ phone_no }).lean();
        if (existingPhoneAdmin)
            return res.status(400).send({ status: "error", msg: "admin with this phone number already exists" });

        let img_url, img_id;
        // upload image if any
        if (req.file !== undefined) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "admin-profile-images",
            });
            img_url = result.secure_url;
            img_id = result.public_id;
        }
        // generate password
        const password = passwordGenerator.generate({ length: 6, numbers: true });

        // create admin document
        const admin = new Admin;
        admin.fullname = fullname;
        admin.email = email;
        admin.role = role;
        admin.phone_no = phone_no;
        admin.address = address || "";
        admin.password = await bcrypt.hash(password, 10);
        admin.img_url = img_url || "";
        admin.img_id = img_id || "";
        admin.timestamp = Date.now();

        await admin.save();
        delete admin.password;

        // update conversation document if role is help_feedback or master
        if (is_chat) {
            await Conversation.updateMany({}, { $push: { members: admin._id } });
        }

        // send mail to admin with their login details
        sendAdminMail(email, password, fullname, role);

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_admins: 1 } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success", admin, password });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to edit profile
router.post("/edit_admin_profile", userAuth, uploader.single("image"), async (req, res) => {
    const { fullname, phone_no, email, address, role, admin_id } = req.body;

    if (!admin_id)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        let admin = await Admin.findById({ _id: admin_id }, { fullname: 1, phone_no: 1, email: 1, role: 1, address: 1 }).lean();

        let img_url = "", img_id = "";
        // check if admin updated profile image
        if (req.file) {
            // check if admin has profile image and destroy it
            if (admin.img_url) {
                await cloudinary.uploader.destroy(admin.img_id);
            }
            // upload profile picture
            const { secure_url, public_id } = await cloudinary.uploader.upload(req.file.path, {
                folder: "admin-profile-images",
            });
            img_url = secure_url;
            img_id = public_id;
        }

        // update admin document
        admin = await Admin.findByIdAndUpdate(
            { _id: admin_id }, {
            fullname: fullname || admin.fullname,
            email: email || admin.email,
            phone_no: phone_no || admin.phone_no,
            address: address || admin.address,
            role: role || admin.role,
            img_id: img_id || admin.img_id,
            img_url: img_url || admin.img_url
        }, { new: true }
        ).lean();

        return res.status(200).send({ status: "ok", msg: "success", admin });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to view all admins
router.post("/view_all_admins", userAuth, async (req, res) => {
    const { pagec } = req.body;

    // check for required fields
    if (!pagec)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        // count total number of admins
        const total_count = await Admin.countDocuments({ is_deleted: false });

        // fetch all admins in the database
        const admins = await Admin.find({ is_deleted: false })
            .limit(resultsPerPage).skip(resultsPerPage * page).lean();

        // check if admins exist on the database
        if (admins.length === 0)
            return res.status(200).send({ status: "ok", msg: "no admins at the moment", admins: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", admins, total_count });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to search for a admin
router.post('/search_admins', userAuth, async (req, res) => {
    const { search_string, pagec } = req.body;

    // check for required fields
    if (!search_string || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const { _id } = req.user;

        // search for admins
        const admins = await Admin.find({
            _id: { $ne: _id },
            is_deleted: false,
            $or: [
                { fullname: { $regex: search_string, $options: 'i' } },
                { email: { $regex: search_string, $options: 'i' } },
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if admins exist
        if (admins.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no admins found', count: 0, admins: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', admins, count: admins.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to delete admin accounts
router.post("/delete_admins", userAuth, async (req, res) => {
    const { admin_ids } = req.body;

    // check for required fields
    if (!admin_ids)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update admin document
        await Admin.updateMany({ _id: { $in: admin_ids } }, { is_deleted: true });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_deleted_admins: admin_ids.length } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to block admin accounts
 * @param {array} admin_ids - array of admin ids to be blocked
 * @param {array} admin_emails - array of admin emails to be blocked
 * @param {string} reason - reason for blocking the admin
 */
router.post("/block_admins", userAuth, async (req, res) => {
    const { admin_ids, reason, admin_emails } = req.body;

    // check for required fields
    if (!admin_ids || !reason || !admin_emails)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update admin document
        await Admin.updateMany({ _id: { $in: admin_ids } }, { is_blocked: true, $set: {block_reason: reason} });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_blocked_admins: admin_ids.length } }, { upsert: true });

        // // send mail to admins about account block
        // sendBlockAccountEmail(admin_emails, reason);

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to unblock admin accounts
router.post("/unblock_admins", userAuth, async (req, res) => {
    const { admin_ids } = req.body;

    // check for required fields
    if (!admin_ids)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update admin document
        await Admin.updateOne({ _id: { $in: admin_ids } }, { is_blocked: false });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_blocked_admins: -admin_ids.length } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to view blocked admins
 */
router.post("/view_blocked_admins", userAuth, async (req, res) => {
    const { pagec } = req.body;

    // check for required fields
    if (!pagec)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        // count total number of admins
        const total_count = await Admin.countDocuments({ is_blocked: true });

        // fetch blocked admins in the database
        const admins = await Admin.find({ is_blocked: true })
            .limit(resultsPerPage).skip(resultsPerPage * page).lean();

        // check if admins exist on the database
        if (admins.length === 0)
            return res.status(200).send({ status: "ok", msg: "no admins at the moment", admins: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", admins, total_count });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

module.exports = router;