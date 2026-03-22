const express = require("express");
const bcrypt = require("bcryptjs");

const Admin = require("../../models/admin");

const userAuth = require("../../middleware/user_auth");
const cloudinary = require("../../utils/cloudinary");
const uploader = require("../../utils/multer");

const router = express.Router();

// endpoint to change passowrd
router.post("/change_password", userAuth, async (req, res) => {
    const { old_password, new_password, confirm_new_password } = req.body;

    if (!old_password || !new_password || !confirm_new_password) {
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });
    }

    try {
        const { password, _id } = req.user;

        if (await bcrypt.compare(old_password, password)) {
            // check for new password match
            if (new_password !== confirm_new_password)
                return res.status(400).send({ status: "error", msg: "password mismatch" });

            // generate hash password
            const hashed_password = await bcrypt.hash(new_password, 10);

            // update admin document 
            await Admin.updateOne({ _id: _id }, { password: hashed_password }).lean();

            return res.status(200).send({ status: "ok", msg: "success" });
        }

        // return error if old password does not match
        return res.status(400).send({ status: "error", msg: "incorrect password" });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to edit profile
router.post("/edit_profile", userAuth, uploader.single("image"), async (req, res) => {
    const { fullname, phone_no, email, address } = req.body;

    try {
        let admin = req.user;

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
            { _id: admin._id }, {
            fullname: fullname || admin.fullname,
            email: email || admin.email,
            phone_no: phone_no || admin.phone_no,
            address: address || admin.address,
            img_id: img_id || admin.img_id,
            img_url: img_url || admin.img_url
        }, { new: true }
        ).lean();

        return res.status(200).send({ status: "ok", msg: "success", admin });
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to view profile
router.post("/view_profile", userAuth, async (req, res) => {

    try {
        // return admin profile
        return res.status(200).send({ status: "ok", msg: "success", admin: req.user });
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

module.exports = router;