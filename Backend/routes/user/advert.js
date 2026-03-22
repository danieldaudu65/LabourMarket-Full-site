const express = require("express");

const Advert = require("../../models/advert");
const Payment = require("../../models/payment");

const userAuth = require("../../middleware/user_auth");
const { createPayment } = require("../../payment");

const router = express.Router();

// endpoint to view adverts
router.post("/view_adverts", async (req, res) => {
    try {
        // Fetch all adverts
        const adverts = await Advert.find({ is_deleted: false }).sort({ timestamp: -1 }).lean();

        // check if advert exist
        if (adverts.length === 0)
            return res.status(200).send({ status: "ok", msg: "no active adverts", count: 0, adverts: [], });

        return res.status(200).send({ status: "ok", msg: "success", adverts: adverts, count: adverts.length, });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occurred" });
    }
});


// endpoint to pay for advert ticket
router.post('/buy_ticket', userAuth, async (req, res) => {
    const { advert_id, title, amount } = req.body;

    // Validate required fields
    if (!advert_id || !title || !amount)
        return res.status(400).send({ status: RESPONSE_STATUS.ERROR, msg: 'All fields must be filled' });

    try {
        const user = req.user;

        const timestamp = Date.now();

        // Create payment document
        const payment = new Payment({
            user_id: user._id,
            amount,
            eventM: 'advert',
            event_id: advert_id,
            timestamp,
            title,
            fullname: user.fullname,
            email: user.email,
            phone_no: user.phone_no
        });

        try {
            const response = await createPayment(user.email, amount);
            payment.payment_status = response.status ? 'pending' : 'unsuccessful';
            payment.ref = response.data.reference || timestamp.toString();
            await payment.save();

            if (response.status) {
                return res.status(200).send({ status: 'ok', msg: 'Success', payment, response });
            } else {
                return res.status(500).send({ status: 'error', msg: 'Payment initiation failed', payment, response });
            }
        } catch (paymentError) {
            payment.payment_status = 'unsuccessful';
            await payment.save();
            console.error("Payment initiation failed:", paymentError);
            return res.status(500).send({ status: "error", msg: "An error occurred" });
        }
    } catch (error) {
        console.error("Some error occurred:", error.message);
        return res.status(500).send({ status: "error", msg: "An error occurred" });
    }
});

module.exports = router;