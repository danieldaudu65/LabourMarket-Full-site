const express = require("express");
const crypto = require("crypto");

const Payment = require("../../models/payment");
const Notification = require("../../models/notification");
const User = require("../../models/user");
const Subscription = require("../../models/subscription");
const Advert = require("../../models/advert");

const { sendNotificationToDevice } = require("../../controllers/push_notification_controller");
const { returnPaymentStatus } = require("../../websocket");
const userAuth = require("../../middleware/user_auth");
const { sendTicketMail } = require("../../utils/nodemailer");

const router = express.Router();

// Constants
const LABOURMARKET_LOGO = process.env.LABOURMARKET_LOGO;
const APP_NAME = process.env.APP_NAME;
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_TEST_SECRET_KEY;
const SENDER_ID = "workMan";

// Helper function to verify Paystack signature
function verifyPaystackSignature(signature, requestBody, secretKey) {
  const hash = crypto.createHmac("sha512", secretKey).update(requestBody).digest("hex");
  return hash === signature;
}

// Helper function to handle notifications
const handleNotification = async (receiverId, postImg, notiTitle, notiSubtitle, data) => {
  const user = await User.findOne({ _id: receiverId }, { settings: 1, device_token: 1, os_type: 1 }).lean();
  if (user?.device_token !== "a" && user?.settings?.receive_notifications === "yes") {
    sendNotificationToDevice([user.device_token], postImg, notiTitle, notiSubtitle, data, user.os_type);
  }
};

// Helper function to handle payment notifications
const createAndSendNotification = async (userId, eventId, message, timestamp) => {
  const notification = new Notification({
    event: "Payment",
    event_id: eventId,
    message,
    timestamp,
    receiver_id: userId,
    sender_id: SENDER_ID,
  });

  await notification.save();
  setTimeout(handleNotification, 1000, userId, LABOURMARKET_LOGO, APP_NAME, message, notification);
};

// Endpoint to view payments
router.post("/view_payments", userAuth, async (req, res) => {
  try {
    const { _id } = req.user;
    const payments = await Payment.find({ user_id: _id }).lean();

    if (payments.length === 0) {
      return res.status(200).send({ status: "ok", msg: "No payment at the moment", count: 0, payments: [] });
    }

    return res.status(200).send({ status: "ok", msg: "Success", payments, count: payments.length });
  } catch (error) {
    console.error("Error fetching payments:", error.message);
    return res.status(500).send({ status: "error", msg: "An error occurred" });
  }
});

// Webhook for payments
router.post("/confirm_payment", async (req, res) => {
  const event = req.body;

  try {
    const paystackSignature = req.headers["x-paystack-signature"];
    const isValidSignature = verifyPaystackSignature(paystackSignature, JSON.stringify(req.body), PAYSTACK_SECRET_KEY);

    if (!isValidSignature) {
      console.error("Invalid Paystack signature");
      return res.status(400).json({ error: "Invalid signature" });
    }

    const ref = event.data.reference;
    res.status(200).json({ message: "Event received successfully" });

    const timestamp = Date.now();

    if (event.event === "charge.success") {
      console.log("Payment successful event received:", event);

      // Update payment status to successful
      const payment = await Payment.findOneAndUpdate(
        { ref },
        { payment_status: "successful" },
        { new: true }
      ).lean();

      // If it's a subscription payment, update user and subscription details
      if (payment?.eventM === "subscription") {
        await User.updateOne({ _id: payment.user_id }, { is_subscribed: true, subscription_plan: payment.plan, is_featured: false, featured_days_remaining: null });
        await Subscription.updateOne({ _id: payment.event_id }, { is_active: true, is_paid: true, is_expired: false });

        // update other subscriptions of the user to inactive
        await Subscription.updateMany(
          { user_id: payment.user_id, _id: { $ne: payment.event_id } },
          { is_active: false }
        );

        // Send notification to user
        const message = `Payment for subscription plan: ${payment.plan} was successful`;
        await createAndSendNotification(payment.user_id, payment.event_id, message, timestamp);
        returnPaymentStatus(ref, "successful");
      } else if (payment?.eventM === "advert") {
        // update advert document
        const { ticket_img_url } = await Advert.findOneAndUpdate({ _id: payment.event_id }, {
          $inc: {
            ticket_count: -1, total_sales: payment.amount, total_requests: 1
          }
        }, { ticket_img_url: 1 });

        // send ticket to users email
        sendTicketMail(payment.email, payment.fullname, payment.title, ticket_img_url);

        // Send notification to user
        const message = `Payment for advert ticket: ${payment.plan} was successful. Please check your mail for your ticket.`;
        await createAndSendNotification(payment.user_id, payment.event_id, message, timestamp);
        returnPaymentStatus(ref, "successful");
      }
    } else if (event.event === "charge.failed") {
      await handleFailedPayment(ref, timestamp);
      returnPaymentStatus(ref, "unsuccessful");
    } else {
      console.log("Unhandled Paystack event:", event.event);
      await handleFailedPayment(ref, timestamp);
      returnPaymentStatus(ref, "unsuccessful");
    }
  } catch (error) {
    console.error("Error handling Paystack webhook:", error.message);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Helper function to handle failed payments
const handleFailedPayment = async (ref, timestamp) => {
  const payment = await Payment.findOneAndUpdate(
    { ref },
    { payment_status: "unsuccessful" },
    { new: true, projection: { event_id: 1, user_id: 1, eventM: 1, plan: 1 } }
  ).lean();

  if (payment?.eventM === "subscription") {
    const message = `Payment for subscription plan: ${payment.plan} failed`;
    await createAndSendNotification(payment.user_id, payment.event_id, message, timestamp);
  }
};

// // push notification test
// router.post("/test_notification", async (req, res) => {
//   try {
// createAndSendNotification("688092350f0ab8dc67d06b0b", null, "This is a test notification", Date.now());
//     return res.status(200).send({ status: "ok", msg: "Notification sent" });
//   } catch (e) {
//     console.error(e);
//     return res.status(500).send({ status: "error", msg: "An error occured" });
//   }
// });

module.exports = router;
