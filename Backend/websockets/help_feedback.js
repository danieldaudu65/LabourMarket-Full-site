const jwt = require("jsonwebtoken");
require("dotenv").config();

const Message = require('../models/message');
const Conversation = require('../models/conversation');
const User = require('../models/user');
const Statistics = require("../models/statistics");
const Admin = require("../models/admin");


const { sendNotificationToDevice } = require("../controllers/push_notification_controller");

const handleNotification = async (receiver_id, post_img, notiTitle, notiSubtitle, data) => {
    const user = await User.findOne({ _id: receiver_id }, { settings: 1, device_token: 1, os_type: 1 }).lean();
    if (user.device_token != 'a' && user.settings.receive_notifications == 'yes')
        sendNotificationToDevice([user.device_token], post_img, notiTitle, notiSubtitle, data, user.os_type);
}

/**
 * @param {string} messsage.to the recipient of the meesage eg: user, vendor, delivery agent
 */
const helpFeedbackChat = async (message, socket, io) => {
    // check for required fields
    if (
        !message.token ||
        !message.conversation_id ||
        !message.sender_name ||
        !message.sender_id ||
        !message.message ||
        !message.msg_type ||
        !message.sender_id ||
        !message.sender_img ||
        !message.receiver_id ||
        !message.to
    ) {
        io.sockets.emit(`receive-error-message-${message.token}`, "all fields must be filled");
        return
    }

    // initialize timestamp
    const timestamp = Date.now();

    try {
        // token verification 
        const user = jwt.verify(message.token, process.env.JWT_SECRET);

        // create message document
        let nMessage = new Message;
        nMessage.timestamp = timestamp;
        nMessage.conversation_id = message.conversation_id;
        nMessage.sender_name = message.sender_name;
        nMessage.sender_id = message.sender_id;
        nMessage.message = message.message;
        nMessage.msg_type = message.msg_type;
        nMessage.sender_img = message.sender_img;
        nMessage.receiver_id = message.receiver_id;
        await nMessage.save();

        // send message to all sockets listening to the message with the same conversation id
        io.sockets.emit(`receive-message-${message.conversation_id}`, { status: "ok", msg: "message sent", message: nMessage });

        // update conversation document
        await Conversation.updateOne({ _id: message.conversation_id }, {
            $set: {
                lastest_msg: {
                    latest_message: message.message, latest_message_timestamp: timestamp, fullname: message.sender_name, img_url: message.sender_img
                }
            }, $inc: { msg_count: 1 }
        });

        // notify receiver
        let notification = {};

        notification.noti_type = 'help_feedback';
        notification.message = message.message;
        notification.conv_id = message.conv_id;
        notification.sender_name = message.sender_name;
        notification.sender_id = user._id;
        notification.read = false;
        notification.sender_id = message.sender_id;
        notification.timestamp = timestamp;
        notification.msg_type = message.msg_type;
        notification.sender_img = message.sender_img;
        notification.sender_name = message.sender_name;

        // send notification to specific user's device
        const subTitle = `${message.sender_name}: ${message.message}`;

        if (message.to !== 'admin') {
            setTimeout(handleNotification, 1000, nMessage.receiver_id, message.sender_img, process.env.APP_NAME, subTitle, notification);
        } else {
            // update statistics document
            const { help_feedback_noti } = await Statistics.findOneAndUpdate({}, { $inc: { help_feedback_noti: 1 } }, { help_feedback_noti: 1, new: true }).lean();

            // send notification to admin website
            io.sockets.emit(`admin-push-notification-new help and feedback`, { status: "ok", msg: "new notification", noti_count: help_feedback_noti });
        }
    } catch (e) {
        console.log(e);
        // send error message to all sockets that belong to that room with the same conversation id
        io.to(message.token).emit(`receive-error-message`, e);
    }
}

module.exports = {
    helpFeedbackChat
}