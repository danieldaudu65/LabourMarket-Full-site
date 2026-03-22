const express = require("express");
const Notification = require("../../models/notification");

const router = express.Router();
const userAuth = require("../../middleware/user_auth");

// endpoint to view notifications
router.post("/view_notifications", userAuth, async (req, res) => {
  try {
    const {_id} = req.user;

    //fetch documents
    const notifications = await Notification.find({receiver_id: _id}).lean();

    if (notifications.length === 0) 
      return res.status(200).send({status: "ok", msg: 'no notifications at the moment', count: 0});
    
    return res.status(200).send({ status: "ok", msg: "success", notifications: notifications.reverse(), count: notifications.length });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpoint to view single notification
router.post("/view_single_notification", userAuth, async (req, res) => {
  const { notification_id } = req.body;

  if (!notification_id) {
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });
  }

  try {
    //fetch document
    const notification = await Notification.findById({_id: notification_id}).lean();

    if (!notification) 
      return res.status(200).send({status: "ok", msg: 'no notification at the moment'});
    
    return res.status(200).send({ status: "ok", msg: "success", notification });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpoint to delete notification
router.post("/delete_notification", userAuth, async (req, res) => {
  const { notification_id } = req.body;

  if (!notification_id)
    return res.status(400).send({ status: "error", msg: "required fields must be filled" });

  try {
    // delete document
    await Notification.deleteOne({_id: notification_id});

    return res.status(200).send({ status: "ok", msg: "success" });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

// endpoint to all notifications
router.post("/delete_all_notifications", userAuth, async (req, res) => {
  try {
    const {_id} = req.user;

    // delete document
    await Notification.deleteMany({receiver_id: _id});

    return res.status(200).send({ status: "ok", msg: "success" });
  } catch (e) {
    console.error(e);
    return res.status(500).send({ status: "error", msg: "An error occured" });
  }
});

module.exports = router;