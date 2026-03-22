const express = require('express');

const Conversation = require('../../models/conversation');
const Message = require('../../models/message');

const cloudinary = require('../../utils/cloudinary');
const upload = require("../../utils/multer");
const userAuth = require('../../middleware/user_auth');

const { returnFileSingleMessage } = require("../../websocket");
// const { sendNotificationToDevice } = require('../../controllers/push_notification_controller');

const router = express.Router();

/**
 * Endpoint to check conversation between two admin accounts
 */
router.post('/check_convers', userAuth, async (req, res) => {
    const { receiver_name, receiver_img, receiver_id } = req.body;

    // check for required fields
    if (!receiver_id || !receiver_name)
        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });

    try {
        // get admin from request object
        const admin = req.user;

        // check if conversation exists
        let conversation = await Conversation.findOne({
            conv_type: "admin_chat",
            members: {
                $all: [admin._id, receiver_id]
            }
        }, { _id: 1 }).lean();

        if (conversation)
            return res.status(200).send({ status: 'ok', msg: 'success', conversation_id: conversation._id });

        const timestamp = Date.now();

        // create new conversation document
        conversation = new Conversation;
        conversation.members = [admin._id, receiver_id];
        conversation.sender_name = admin.fullname;
        conversation.sender_id = admin._id;
        conversation.sender_img = admin.img_url;
        conversation.receiver_img = receiver_img || "";
        conversation.receiver_name = receiver_name;
        conversation.day = new Date(timestamp).getDate();
        conversation.month = new Date(timestamp).getMonth();
        conversation.year = new Date(timestamp).getFullYear();
        conversation.receiver_id = receiver_id;
        conversation.timestamp = timestamp;
        conversation.latest_message_timestamp = timestamp;
        conversation.conv_type = admin_chat;

        await conversation.save();

        return res.status(200).send({ status: 'ok', msg: 'new conversation initialized', conversation_id: conversation._id });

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
 */
router.post('/get_conversations', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;

        // fetch conversation documents
        const conversations = await Conversation.find({ members: { $in: [_id] }, conv_type: "admin_chat" }).lean();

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
    const {
        receiver_id,
        conversation_id,
        message,
        other_adminname,
        other_admin_img,
        msg_type,
        msg_file_name,
        resource_type
    } = req.body;

    // 🔍 Detailed console log for debugging
    console.log("🧾 Received file send request body:");
    console.log("receiver_id:", receiver_id);
    console.log("conversation_id:", conversation_id);
    console.log("message:", message);
    console.log("other_adminname:", other_adminname);
    console.log("other_admin_img:", other_admin_img);
    console.log("msg_type:", msg_type);
    console.log("msg_file_name:", msg_file_name);
    console.log("resource_type:", resource_type);
    console.log("req.files:", req.files ? req.files.map(f => f.originalname) : "No files");

    // 🧠 Add this right before validation:
    if (!conversation_id || !receiver_id || !req.files || !message || !other_adminname || !other_admin_img) {
        console.log("🚨 Missing field(s):");
        if (!conversation_id) console.log("❌ conversation_id missing");
        if (!receiver_id) console.log("❌ receiver_id missing");
        if (!req.files) console.log("❌ files missing");
        if (!message) console.log("❌ message missing");
        if (!other_adminname) console.log("❌ other_adminname missing");
        if (!other_admin_img) console.log("❌ other_admin_img missing");

        return res.status(400).json({ status: 'error', msg: 'All fields must be entered' });
    }

    try {
        const admin = req.user;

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
        nMessage.sender_name = admin.fullname;
        nMessage.sender_id = admin._id;
        nMessage.message = message;
        nMessage.file_name = msg_file_name;
        nMessage.msg_type = msg_type;
        nMessage.sender_img = admin.img_url;
        nMessage.receiver_id = receiver_id;
        nMessage.img_urls = img_urls;
        nMessage.img_ids = img_ids;

        await nMessage.save();


        // update conversation document
        await Conversation.updateOne({ _id: conversation_id }, {
            $set: {
                lastest_msg: {
                    latest_message: message, latest_message_timestamp: timestamp, fullname: admin.fullname, img_url: admin.img_url
                }
            }, $inc: { msg_count: 1 }
        });

        // send notification
        let notification = {};

        notification.noti_type = 'msg';
        notification.message = message;
        notification.conversation_id = conversation_id;
        notification.sender_name = admin.fullname;
        notification.sender_id = admin._id;
        notification.read = false;
        notification.receiver_id = receiver_id;
        notification.timestamp = timestamp;
        notification.msg_type = msg_type;
        notification.sender_img = admin.img_url;
        nMessage.resource_type = resource_type;

        returnFileSingleMessage(nMessage, req.token);

        return res.status(200).send({ status: 'ok', msg: 'Message sent', message: nMessage, conversation_id });

    } catch (e) {
        console.log(e);
        return res.status(400).json({ status: 'error', msg: e });
    }

});

module.exports = router;