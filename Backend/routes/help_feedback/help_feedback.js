const express = require('express');

const Admin = require('../../models/admin');
const Conversation = require('../../models/conversation');
const Message = require('../../models/message');
const User = require('../../models/user');
const Statistics = require('../../models/statistics');

const cloudinary = require('../../utils/cloudinary');
const upload = require("../../utils/multer");
const userAuth = require('../../middleware/user_auth');

const { returnFileSingleMessage, adminNoti } = require("../../websocket");

const handleNotification = async (receiver_id, post_img, notiTitle, notiSubtitle, data) => {
    const user = await User.findOne({ _id: receiver_id }, { settings: 1, device_token: 1, os_type: 1 }).lean();
    if (user.device_token != 'a' && user.settings.receive_notifications == 'yes')
        sendNotificationToDevice([user.device_token], post_img, notiTitle, notiSubtitle, data, user.os_type);
}

const router = express.Router();

/**
 * Endpoint to check conversation between admin and other accounts
 */
router.post('/check_convers', userAuth, async (req, res) => {
    const { receiver_name, receiver_img, receiver_id } = req.body;
    const user = req.user;

    if (user.from === 'admin') {
        if (!receiver_id || !receiver_name)
            return res.status(400).json({ status: 'error', msg: 'receiver_name and receiver_id must be passed in when admin sends checks convers' });
    }

    try {
        // fetch admin ids
        const receiver_ids = await Admin.find({ is_deleted: false, _id: { $ne: user._id }, roles: { $in: ["Master Admin", "Customer Support"] } }, { _id: 1 }).lean();

        // extract the ids and join with the user_id
        const ids = [];
        receiver_ids.forEach(admin => {
            ids.push(admin._id.toString());
        });
        ids.push(user._id);
        if (user.from == 'admin')
            ids.push(receiver_id);

        // check if conversation exists
        let conversation = await Conversation.findOne({
            members: {
                $all: ids
            }, is_resolved: false
        }, { _id: 1 }).lean();

        if (conversation)
            return res.status(200).send({ status: 'ok', msg: 'Success', conversation_id: conversation._id });

        const timestamp = Date.now();

        // create new conversation document
        conversation = new Conversation;
        conversation.members = ids;
        conversation.sender_name = user.fullname;
        conversation.sender_id = user._id;
        conversation.sender_img = user.img_url || "";
        conversation.receiver_img = receiver_img || "";
        conversation.receiver_name = receiver_name || 'admins';
        conversation.day = new Date(timestamp).getDate();
        conversation.month = new Date(timestamp).getMonth();
        conversation.year = new Date(timestamp).getFullYear();
        conversation.receiver_id = receiver_id || 'admins';
        conversation.timestamp = timestamp;
        conversation.conv_type = "help_feedback";

        await conversation.save();

        return res.status(200).send({ status: 'ok', msg: 'new conversation initialized', conversation_id: conversation._id });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e.toString() });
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
        const messages = await Message.find({ conversation_id }).lean();

        // check if message documents exist
        if (messages.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'messages not found', count: 0, messages: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', messages, count: messages.length });

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }

});

// endpoint to fectch conversations
router.post('/get_conversations', userAuth, async (req, res) => {
    try {
        const { _id } = req.user

        // fetch conversation documents
        const conversations = await Conversation.find({ members: { $in: [_id] } }).sort({ 'latest_msg.latest_message_timestamp': -1 }).lean();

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

// endpoint to get resolved conversations
router.post('/get_resolved_conversations', userAuth, async (req, res) => {
    try {
        const { _id } = req.user

        const conversations = await Conversation.find({ members: { $in: [_id] }, is_resolved: true, msg_count: { $gt: 0 } }).sort({ 'latest_msg.latest_message_timestamp': -1 }).lean();

        if (conversations.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'conversations not found', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'Success', conversations, count: conversations.length });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e.toString() });
    }
});

// endpoint to get unresolved conversations
router.post('/get_unresolved_conversations', userAuth, async (req, res) => {

    try {
        const { _id } = req.user

        const conversations = await Conversation.find({ members: { $in: [_id] }, is_resolved: false, msg_count: { $gt: 0 } }).sort({ 'latest_msg.latest_message_timestamp': -1 }).lean();

        if (conversations.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'conversations not found', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'Success', conversations, count: conversations.length });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e.toString() });
    }
});

// endpoint to resolve conversation
router.post('/resolve_conversation', userAuth, async (req, res) => {
    const { conversation_id } = req.body;

    if (!conversation_id)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        // get admin details from user auth middleware
        const { fullname, img_url, _id } = req.user;

        const conversation = await Conversation.findOneAndUpdate({ _id: conversation_id }, { is_resolved: true, resolver_id: _id, resolver_name: fullname, resolver_img: img_url }, { new: true }).lean();

        return res.status(200).send({ status: 'ok', msg: 'success', conversation });

    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

/**
 * endpoint to send a file
 */
router.post('/send_file', userAuth, upload.array('images'), async (req, res) => {
    const { receiver_id, conversation_id, message, other_username, other_user_img, msg_type, msg_file_name, resource_type } = req.body;

    if (!conversation_id || !receiver_id || req.files === undefined || !message || !other_username || !other_user_img) {
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });
    }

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
                    folder: 'help_feedback_imgs',
                    quality: 'auto'
                });
            }

            if (resource_type == 'video') {
                result = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'help_feedback_videos',
                    resource_type: 'video'
                });
            }

            if (resource_type == 'raw') {
                result = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'help_feedback_files',
                    resource_type: 'raw'
                });
            }

            img_urls.push(result.secure_url);
            img_ids.push(result.public_id);

            // upload thumb image
            let result_thumb

            if (resource_type == 'image') {
                result_thumb = await cloudinary.uploader.upload(req.files[i].path, {
                    folder: 'help_feedback_imgs',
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

        // update statistics document
        const { help_feedback_noti } = await Statistics.findOneAndUpdate({}, { $inc: { help_feedback_noti: 1 } }, { help_feedback_noti: 1, new: true }).lean();
        adminNoti('new help and feedback', help_feedback_noti);

        return res.status(200).send({ status: 'ok', msg: 'Message sent', message: nMessage, conversation_id });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e });
    }

});

// endpoint to search for messages in a conversation
router.post('/search_messages', userAuth, async (req, res) => {
    const { conversation_id, search_string } = req.body;

    // check for required fields
    if (!conversation_id || !search_string)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        // search message documents
        const messages = await Message.find({
            conversation_id,
            $or: [
                { message: { $regex: search_string, $options: 'i' } }
            ]
        }).lean();

        // check if messages where found
        if (messages.length === 0)
            return res.status(200).json({ status: 'ok', msg: 'message not found', messages, count: 0 });

        return res.status(200).json({ status: 'ok', msg: 'success', messages, count: messages.length });
    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e });
    }
});

// endpoint to search for conversations
router.post('/search_conversations', userAuth, async (req, res) => {
    const { search_string } = req.body;

    // check for required fields
    if (!search_string)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        // search message documents
        const messages = await Message.find({
            $or: [
                { message: { $regex: search_string, $options: 'i' } }
            ]
        }).lean();

        // check if messages where found
        if (messages.length === 0)
            return res.status(200).json({ status: 'ok', msg: 'message not found', conversations: [], count: 0 });

        // get conversation ids
        const conversation_ids = messages.map(m => m.conversation_id);

        // fetch conversation documents
        const conversations = await Conversation.find({ _id: { $in: conversation_ids } }).lean();

        return res.status(200).json({ status: 'ok', msg: 'success', conversations, count: conversations.length });
    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e });
    }
});

module.exports = router;