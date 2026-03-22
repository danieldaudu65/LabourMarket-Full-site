const express = require("express");

const Advert = require("../../models/advert");
const Payment = require("../../models/payment");

const uploader = require("../../utils/multer");
const cloudinary = require("../../utils/cloudinary");
const userAuth = require("../../middleware/user_auth");
const router = express.Router();

/**
 * Endpoint to post advertisement
*/
router.post("/advertise", userAuth, uploader.fields([{ name: "banner_img", maxCount: 1 }, { name: "ticket_img", maxCount: 1 }]), async (req, res) => {
    const { title, description, price, ticket_count } = req.body;

    if (!title || !description || req.files === undefined || !price || !ticket_count)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // upload images to cloudinary
        let banner_img_url = "";
        let banner_img_id = "";
        let ticket_img_url = "";
        let ticket_img_id = "";
        if (req.files["banner_img"]) {
            const { secure_url, public_id } = await cloudinary.uploader.upload(
                req.files["banner_img"][0].path,
                { folder: "banner_imgs" }
            );
            banner_img_url = secure_url;
            banner_img_id = public_id;
        }

        // Upload ticket image (if provided)
        if (req.files["ticket_img"]) {
            const { secure_url, public_id } = await cloudinary.uploader.upload(
                req.files["ticket_img"][0].path,
                { folder: "ticket_imgs" }
            );
            ticket_img_url = secure_url;
            ticket_img_id = public_id;
        }

        //  create advert document
        const advert = new Advert();
        advert.price = price;
        advert.title = title;
        advert.description = description;
        advert.banner_img_url = banner_img_url;
        advert.banner_img_id = banner_img_id;
        advert.ticket_img_url = ticket_img_url;
        advert.ticket_img_id = ticket_img_id;
        advert.ticket_count = ticket_count;
        advert.timestamp = Date.now();
        advert.admin_id = req.user._id;

        await advert.save();

        return res.status(200).send({ status: "ok", msg: "success", advert });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to view ticket advert stats
router.post("/view_adverts", userAuth, async (req, res) => {
    try {
        // Fetch all active adverts
        const adverts = await Advert.find({ is_deleted: false }).sort({ timestamp: -1 }).lean();

        // check if advert exist
        if (adverts.length === 0)
            return res.status(200).send({ status: "ok", msg: "no active adverts", count: 0, adverts: [] });

        return res.status(200).send({ status: "ok", msg: "success", adverts, count: adverts.length });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occurred", });
    }
});

// endpoint to view ticket requests
router.post("/view_advert_requests", userAuth, async (req, res) => {
    try {
        // Fetch all active adverts
        const adverts = await Payment.find({ payment_status: 'successful', eventM: 'advert' }).sort({ timestamp: -1 }).lean();

        // check if advert exist
        if (adverts.length === 0)
            return res.status(200).send({ status: "ok", msg: "no active adverts", count: 0, adverts: [] });

        return res.status(200).send({ status: "ok", msg: "success", adverts, count: adverts.length });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occurred", });
    }
});

// endpoint to delete advert
router.post("/delete_advert", userAuth, async (req, res) => {
    const { advert_id, ticket_img_id, advert_img_id } = req.body;

    // check for required fields
    if (!advert_id || !ticket_img_id || !advert_img_id)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update advert document
        await Advert.updateOne({ _id: advert_id }, { is_deleted: true }).lean();

        // delete images from cloudinary
        await cloudinary.uploader.destroy(advert_img_id);
        await cloudinary.uploader.destroy(ticket_img_id);

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

module.exports = router;