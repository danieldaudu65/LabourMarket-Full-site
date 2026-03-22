const express = require('express');

const Conversation = require('../../models/conversation');
const Message = require('../../models/message');
const User = require("../../models/user");
const Subscription = require('../../models/subscription');

const cloudinary = require('../../utils/cloudinary');
const upload = require("../../utils/multer");
const userAuth = require('../../middleware/user_auth');

const { returnFileSingleMessage } = require("../../websocket");
const { sendNotificationToDevice } = require('../../controllers/push_notification_controller');

const router = express.Router();

const handleNotification = async (receiver_id, post_img, notiTitle, notiSubtitle, data) => {
    const user = await User.findOne({ _id: receiver_id }, { settings: 1, device_token: 1, os_type: 1 }).lean();
    if (user.device_token != 'a' && user.settings.receive_notifications == 'yes')
        sendNotificationToDevice([user.device_token], post_img, notiTitle, notiSubtitle, data, user.os_type);
}

/**
 * Endpoint to check conversation between user and other accounts
 * @param {string} conv_type the type of conversation either job or artisan
 * @param {string} event_id the id of the job document if conv_type is job and you're coming from the job screen or page
 * @param {string} job_title the title of the job if conv_type is job and you're coming from the job screen or page
 * @param {number} job_budget the budget of the job if conv_type is job and you're coming from the job screen or page
 * @param {string} sub_id the id of the active subscription document (SENT IN IF THE USER HAS AN ACTIVE SUBSCRIPTION)
 * @param {array of strings} conversation_ids array of conversation ids the user has had with artisans or jobs with this plan (gotten from subscription document)
 */
router.post('/check_convers', userAuth, async (req, res) => {
    const { receiver_name, receiver_img, receiver_id, conv_type, event_id, job_title, job_budget, sub_id } = req.body;

    // check for required fields
    if (!receiver_id || !receiver_name || !conv_type)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        // get user from request object
        const user = req.user;

        const timestamp = Date.now();

        // check if conversation exists
        let conversation = await Conversation.findOne({
            conv_type: conv_type,
            members: {
                $all: [user._id, receiver_id]
            }
        }).lean();

        // check if conversation exists
        if (!conversation) {
            // create new conversation document
            conversation = new Conversation;
            conversation.members = [user._id, receiver_id];
            conversation.sender_name = user.fullname;
            conversation.sender_id = user._id;
            conversation.sender_img = user.img_url;
            conversation.receiver_img = receiver_img || "";
            conversation.receiver_name = receiver_name;
            conversation.day = new Date(timestamp).getDate();
            conversation.month = new Date(timestamp).getMonth();
            conversation.year = new Date(timestamp).getFullYear();
            conversation.receiver_id = receiver_id;
            conversation.timestamp = timestamp;
            conversation.latest_message_timestamp = timestamp;
            conversation.conv_type = conv_type;
            conversation.event_id = event_id || "";
            conversation.job_title = job_title || "";
            conversation.job_budget = job_budget || null;
            conversation.free_msg_status = [{ user_id: user._id, count: 2 }, { user_id: receiver_id, count: 2 }];

            await conversation.save();

            return res.status(200).send({ status: 'ok', msg: 'success', conversation_id: conversation._id, free_msg_count: 2 });
        } else {
            // check if user has free message count
            const { count: free_msg_count } = conversation.free_msg_status.find(free => free.user_id.toString() === user._id.toString());
            if (free_msg_count > 0) {
                return res.status(200).send({ status: 'ok', msg: 'success', conversation_id: conversation._id, free_msg_count });
            } else {
                // check if user has an active subscription
                if (!sub_id)
                    return res.status(403).send({ status: 'error', msg: 'no active subscription found', free_msg_count: 0 });

                // fetch details from the subscription document
                const { conversation_ids, no_of_messages_remaining } = await Subscription.findOne({ _id: sub_id }, { conversation_ids: 1, no_of_messages_remaining: 1 }).lean();

                // check if conversation id is in the conversation_ids array gotten from the subscription document
                if (conversation_ids.includes(conversation._id.toString())) {
                    return res.status(200).send({ status: 'ok', msg: 'success', conversation_id: conversation._id, free_msg_count: 0 });
                } else {
                    // check if user has enough message token
                    if (no_of_messages_remaining > 0 || no_of_messages_remaining === -1) {
                        // deduct chat token and add conversation on the active subscription document if he still has chat token
                        await Subscription.updateOne({ _id: sub_id }, { $inc: { no_of_messages_remaining: -1 }, $push: { conversation_ids: conversation._id.toString() } });

                        return res.status(200).send({ status: 'ok', msg: 'success', conversation_id: conversation._id, free_msg_count: 0 });
                    } else {
                        return res.status(403).send({ status: 'error', msg: 'insufficient message token', free_msg_count: 0 });
                    }

                }
            }

            // // create new conversation document
            // conversation = new Conversation;
            // conversation.members = [user._id, receiver_id];
            // conversation.sender_name = user.fullname;
            // conversation.sender_id = user._id;
            // conversation.sender_img = user.img_url;
            // conversation.receiver_img = receiver_img || "";
            // conversation.receiver_name = receiver_name;
            // conversation.day = new Date(timestamp).getDate();
            // conversation.month = new Date(timestamp).getMonth();
            // conversation.year = new Date(timestamp).getFullYear();
            // conversation.receiver_id = receiver_id;
            // conversation.timestamp = timestamp;
            // conversation.latest_message_timestamp = timestamp;
            // conversation.conv_type = conv_type;
            // conversation.event_id = event_id || "";
            // conversation.job_title = job_title || "";
            // conversation.job_budget = job_budget || null;

            // await conversation.save();

            // // deduct chat token and add conversation on the active subscription document
            // if (user.subscription_plan === 'elite') {
            //     await Subscription.updateOne({ _id: sub_id }, { $push: { conversation_ids: conversation._id.toString() } });
            // } else {
            //     await Subscription.updateOne({ _id: sub_id }, { $inc: { no_of_messages_remaining: -1 }, $push: { conversation_ids: conversation._id.toString() } });
            // }
        }
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to get messages
router.post('/get_messages', userAuth, async (req, res) => {
    const { conversation_id } = req.body;

    if (!conversation_id) {
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });
    }

    try {
        // fetch message documents
        const messages = await Message.find({ conversation_id }).sort({ 'latest_msg.latest_message_timestamp': -1 }).lean();

        // check if message documents exist
        if (messages.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'messages not found', count: 0, messages: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', messages, count: messages.length });

    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }

});
/**
 * endpoint to fetch conversations
 * @param {string} conv_type the type of conversation either job or artisan
 */
router.post('/get_conversations', userAuth, async (req, res) => {
    const { conv_type } = req.body;

    // check for required fields
    if (!conv_type)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        const { _id } = req.user;

        // fetch conversation documents
        const conversations = await Conversation.find({ members: { $in: [_id] }, conv_type: conv_type, msg_count: { $gt: 0 } }).lean();

        // check if conversation exists
        if (conversations.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'conversations not found', count: 0, conversations: [] });

        return res.status(200).send({ status: 'ok', msg: 'Success', conversations, count: conversations.length });

    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }

});


// endpoint to send a file
router.post('/send_file', userAuth, upload.array('images'), async (req, res) => {
    const { receiver_id, conversation_id, message, other_username, other_user_img, msg_type, msg_file_name, resource_type } = req.body;

    console.log("REQ FILES:", req.files);
    console.log("REQ BODY:", req.body);
    if (!conversation_id || !receiver_id || req.files === undefined || !message || !other_username || !other_user_img) {
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });
    }

    console.log(req.body);

    try {
        const user = req.user;

        // get timestamp
        const timestamp = Date.now();

        let img_urls = [];
        let img_ids = [];
        let imgs_thumbs = []
        let img_thumb_ids = [];

        for (let i = 0; i < req.files.length; i++) {
            let result;

            if (resource_type == 'image') {
                result = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'single_msg_imgs',
                    quality: 'auto'
                });
            }

            if (resource_type == 'video') {
                result = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'single_msg_videos',
                    resource_type: 'video'
                });
            }

            if (resource_type == 'raw') {
                result = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'single_msg_files',
                    resource_type: 'raw'
                });
            }

            img_urls.push(result.secure_url);
            img_ids.push(result.public_id);

            // upload thumb image
            let result_thumb

            if (resource_type == 'image') {
                result_thumb = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'single_msg_imgs',
                    quality: 'auto',
                    crop: 'fill',
                    height: 200,
                    width: 200
                });

                imgs_thumbs.push(result_thumb.secure_url);
                img_thumb_ids.push(result_thumb.public_id);
            }
        }

        // send the message
        let nMessage = new Message;
        nMessage.timestamp = timestamp;
        nMessage.conversation_id = conversation_id;
        nMessage.sender_name = user.fullname;
        nMessage.sender_id = user._id;
        nMessage.message = message;
        nMessage.file_name = msg_file_name;
        nMessage.msg_type = msg_type;
        nMessage.sender_img = user.img_url;
        nMessage.receiver_id = receiver_id;
        nMessage.img_urls = img_urls;
        nMessage.img_ids = img_ids;

        await nMessage.save();


        // update conversation document
        await Conversation.updateOne({ _id: conversation_id }, {
            $set: {
                lastest_msg: {
                    latest_message: message, latest_message_timestamp: timestamp, fullname: user.fullname, img_url: user.img_url
                }
            }, $inc: { msg_count: 1 }
        });

        // send notification
        let notification = {};

        notification.noti_type = 'msg';
        notification.message = message;
        notification.conversation_id = conversation_id;
        notification.sender_name = user.fullname;
        notification.sender_id = user._id;
        notification.read = false;
        notification.receiver_id = receiver_id;
        notification.timestamp = timestamp;
        notification.msg_type = msg_type;
        notification.sender_img = user.img_url;

        // send notification to specific user's device
        const subTitle = `${user.fullname}: New file`;
        setTimeout(handleNotification, 1000, receiver_id, user.img_url, process.env.APP_NAME, subTitle, notification);

        nMessage.resource_type = resource_type;

        returnFileSingleMessage(nMessage, req.token);

        return res.status(200).send({ status: 'ok', msg: 'Message sent', message: nMessage, conversation_id });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e });
    }

});

// // contact workman endpoint
// router.post('/contact_workman', async (req, res) => {
//     const { email, phone_no, message, first_name, last_name } = req.body;

//     // check for required fields
//     if (!email || !phone_no || !message || !first_name || !last_name)
//         return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

//     try {
//         // // verify token
//         // jwt.verify(token, process.env.JWT_SECRET);

//         sendContactUsMail(email, first_name, last_name, phone_no, message)

//         return res.status(200).send({ status: 'ok', msg: 'success' });

//     } catch (e) {
//         console.log(e);
//         return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
//     }
// });

module.exports = router;