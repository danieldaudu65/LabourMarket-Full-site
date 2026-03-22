const dotenv = require("dotenv");
const express = require("express");

const User = require("../../models/user");
const Statistics = require("../../models/statistics");
const Job = require("../../models/job");
const Notification = require("../../models/notification");

const userAuth = require("../../middleware/user_auth");
const { sendNotificationToDevice } = require("../../controllers/push_notification_controller");

const router = express.Router();
dotenv.config();

// Helper function to handle notifications
const handleNotification = async (receiverId, postImg, notiTitle, notiSubtitle, data) => {
    const user = await User.findOne({ _id: receiverId }, { settings: 1, device_token: 1, os_type: 1 }).lean();
    if (user?.device_token !== "a" && user?.settings?.receive_notifications === "yes") {
        sendNotificationToDevice([user.device_token], postImg, notiTitle, notiSubtitle, data, user.os_type);
    }
};

/**
 * endpoint to view all users
 * @param {string} user_type - either artisan or user
 */
router.post("/view_all_users", userAuth, async (req, res) => {
    const { pagec, user_type } = req.body;

    // check for required fields
    if (!pagec || !user_type)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        // count total number of users
        const total_count = await User.countDocuments({ is_blocked: false, role: user_type });

        // fetch all users in the database
        const users = await User.find({ is_blocked: false, role: user_type })
            .limit(resultsPerPage).skip(resultsPerPage * page).lean();

        // check if users exist on the database
        if (users.length === 0)
            return res.status(200).send({ status: "ok", msg: "no users at the moment", users: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", users, total_count, count: users.length });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to view user jobs
router.post("/view_user_jobs", userAuth, async (req, res) => {
    const { pagec, user_id, month, year } = req.body;

    // check for required fields
    if (!pagec || !user_id || month === undefined || !year)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        const startOfMonth = new Date(year, month, 1).getTime(); // timestamp (ms)
        const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();

        // count total number of jobs
        const total_count = await Job.countDocuments({ is_deleted: false, user_id, timestamp: { $gte: startOfMonth, $lte: endOfMonth } });

        // fetch all jobs in the database
        const jobs = await Job.find({
            is_deleted: false,
            user_id,
            timestamp: { $gte: startOfMonth, $lte: endOfMonth }
        })
            .limit(resultsPerPage)
            .skip(resultsPerPage * page)
            .lean();

        // check if jobs exist on the database
        if (jobs.length === 0)
            return res.status(200).send({ status: "ok", msg: "no jobs at the moment", jobs: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", jobs, total_count, count: jobs.length });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to search for a user
router.post('/search_users', userAuth, async (req, res) => {
    const { search_string, pagec } = req.body;

    // check for required fields
    if (!search_string || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const { _id } = req.user;

        // search for users
        const users = await User.find({
            _id: { $ne: _id },
            is_deleted: false,
            $or: [
                { fullname: { $regex: search_string, $options: 'i' } },
                { email: { $regex: search_string, $options: 'i' } }
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if users exist
        if (users.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no users found', count: 0, users: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', users, count: users.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to warn a user
router.post('/warn_user', userAuth, async (req, res) => {
    const { user_id } = req.body;

    // check for required fields
    if (!user_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // create notification document
        const notification = new Notification({
            event: "Payment",
            event_id: user_id,
            message: "Please note that you have violated our user agreement",
            timestamp: Date.now(),
            receiver_id: user_id,
            sender_id: "Admin",
        });

        await notification.save();

        // send push notification to user
        setTimeout(handleNotification, 1000, user_id, process.env.LABOURMARKET_LOGO, process.env.APP_NAME, notification.message, notification);

        return res.status(200).send({ status: 'ok', msg: 'success' });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to delete user accounts
router.post("/delete_users", userAuth, async (req, res) => {
    const { user_ids } = req.body;

    // check for required fields
    if (!user_ids)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update user document
        await User.deleteMany({ _id: { $in: user_ids } });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_deleted_users: user_ids.length } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to block user accounts
 * @param {array} user_ids - array of user ids to be blocked
 * @param {array} user_emails - array of user emails to be blocked
 * @param {string} reason - reason for blocking the user
 */
router.post("/block_users", userAuth, async (req, res) => {
    const { user_ids, reason, user_emails } = req.body;

    // check for required fields
    if (!user_ids || !reason || !user_emails)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update user document
        await User.updateMany({ _id: { $in: user_ids } }, { is_blocked: true, $set: { block_reason: reason } });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_blocked_users: user_ids.length } }, { upsert: true });

        // // send mail to users about account block
        // sendBlockAccountEmail(user_emails, reason);

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to unblock user accounts
router.post("/unblock_users", userAuth, async (req, res) => {
    const { user_ids } = req.body;

    // check for required fields
    if (!user_ids)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update user document
        await User.updateOne({ _id: { $in: user_ids } }, { is_blocked: false });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_blocked_users: -user_ids.length } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to view blocked users
 */
router.post("/view_blocked_users", userAuth, async (req, res) => {
    const { pagec } = req.body;

    // check for required fields
    if (!pagec)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        // count total number of users
        const total_count = await User.countDocuments({ is_blocked: true });

        // fetch blocked users in the database
        const users = await User.find({ is_blocked: true })
            .limit(resultsPerPage).skip(resultsPerPage * page).lean();

        // check if users exist on the database
        if (users.length === 0)
            return res.status(200).send({ status: "ok", msg: "no users at the moment", users: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", users, total_count, count: users.length });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});


/**
 * endpoint to ban user accounts
 * @param {array} user_ids - array of user ids to be banned
 * @param {array} user_emails - array of user emails to be banned
 * @param {string} reason - reason for baning the user
 */
router.post("/ban_users", userAuth, async (req, res) => {
    const { user_ids, reason, user_emails } = req.body;

    // check for required fields
    if (!user_ids || !reason || !user_emails)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update user document
        await User.updateMany({ _id: { $in: user_ids } }, { is_banned: true, $set: { ban_reason: reason } });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_banned_users: user_ids.length } }, { upsert: true });

        // // send mail to users about account ban

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// endpoint to unban user accounts
router.post("/unban_users", userAuth, async (req, res) => {
    const { user_ids } = req.body;

    // check for required fields
    if (!user_ids)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update user document
        await User.updateOne({ _id: { $in: user_ids } }, { is_banned: false });

        // update statistics document
        await Statistics.updateOne({}, { $inc: { no_of_banned_users: -user_ids.length } }, { upsert: true });

        return res.status(200).send({ status: "ok", msg: "success" });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to view banned users
 */
router.post("/view_banned_users", userAuth, async (req, res) => {
    const { pagec } = req.body;

    // check for required fields
    if (!pagec)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const resultsPerPage = 20;
        let page = pagec >= 1 ? pagec : 1;
        page = page - 1;

        // count total number of users
        const total_count = await User.countDocuments({ is_banned: true });

        // fetch banned users in the database
        const users = await User.find({ is_banned: true })
            .limit(resultsPerPage).skip(resultsPerPage * page).lean();

        // check if users exist on the database
        if (users.length === 0)
            return res.status(200).send({ status: "ok", msg: "no users at the moment", users: [], count: 0, total_count });

        return res.status(200).send({ status: "ok", msg: "success", users, total_count, count: users.length });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

module.exports = router;