const express = require('express');
const User = require('../models/user');

const router = express.Router();

const { sendNotificationToDevice } = require('../controllers/push_notification_controller');
const userAuth = require('../middleware/user_auth');

const handleNotification = async (receiver_id, img, notiTitle, notiSubtitle, notificationData) => {
    const user = await User.findById({ _id: receiver_id }, { device_token: 1, _id: 0, os_type: 1 }).lean();

    if ((user != null) && (user != undefined)) {
        sendNotificationToDevice([user.device_token], img, notiTitle, notiSubtitle, notificationData, user.os_type);
    }
}

// endpoint to notifiy
router.post('/call_notification', userAuth, async (req, res) => {
    const { caller_name, user_id } = req.body;

    if (!caller_name || !user_id)
        return res.status(400).send({ status: 'error', msg: 'All fields must be entered' });

    try {
        // send push notification to user
        setTimeout(handleNotification, 1000, user_id, process.env.LABOURMARKET_LOGO, process.env.APP_NAME, `Phone call from user: ${caller_name}`, { ongoing: true });

        return res.status(200).send({ status: 'ok', msg: 'Success' });
    }

    catch (error) {
        console.log(error);
        return res.status(400).send({ status: 'error', msg: 'Some error occurred', error });
    }
});

module.exports = router;