const express = require("express");

const BugReport = require("../../models/bug_report");

const userAuth = require("../../middleware/user_auth");
const { isWithinLast30DaysTimestamp, isWithinLast7DaysTimestamp, isWithinLast365DaysTimestamp } = require("../../functions/dateGetter");

const router = express.Router();

/**
 * endpoint to view reports based on status
 * @param {string} status either resolved or unresolved
 * @param {string} duration either all, past_year, last_7_days or last_30_days
 */
router.post("/view_reports", userAuth, async (req, res) => {
    const { is_replied, duration } = req.body;

    if (is_replied === null || is_replied === undefined || !duration)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        let reports = [];

        //fetch documents
        if (is_replied === true) {
            if (duration === "all") {
                reports = await BugReport.find({ is_replied: true }).lean();
            } else if (duration === "past_year") {
                reports = await BugReport.find({ is_replied: true, timestamp: { $gte: isWithinLast365DaysTimestamp() } }).lean();
            } else if (duration === "last_7_days") {
                reports = await BugReport.find({ is_replied: true, timestamp: { $gte: isWithinLast7DaysTimestamp() } }).lean();
            } else if (duration === "last_30_days") {
                reports = await BugReport.find({ is_replied: true, timestamp: { $gte: isWithinLast30DaysTimestamp() } }).lean();
            }
        } else {
            if (duration === "all") {
                reports = await BugReport.find({ is_replied: false }).lean();
            } else if (duration === "past_year") {
                reports = await BugReport.find({ is_replied: false, timestamp: { $gte: isWithinLast365DaysTimestamp() } }).lean();
            } else if (duration === "last_7_days") {
                reports = await BugReport.find({ is_replied: false, timestamp: { $gte: isWithinLast7DaysTimestamp() } }).lean();
            } else if (duration === "last_30_days") {
                reports = await BugReport.find({ is_replied: false, timestamp: { $gte: isWithinLast30DaysTimestamp() } }).lean();
            }
        }

        if (reports.length === 0)
            return res.status(200).send({ status: "ok", msg: 'no bug_report at the moment', reports: [], count: 0 });

        return res.status(200).send({ status: "ok", msg: "success", reports, count: reports.length });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// /**
//  * Endpoint to view reports based on month
//  * @param {number} month starting from 0 for January and ending at 11 for December
//  */
// router.post("/view_month_reports", userAuth, async (req, res) => {
//     const { month, year, status } = req.body;

//     if (month === null || month === undefined || !year || !status)
//         return res.status(400).send({ status: "error", msg: "required fields must be filled" });

//     try {
//         let reports = [];

//         //fetch documents
//         if (status === "resolved") {
//             reports = await BugReport.find({ is_replied: true, month: month, year: year }).lean();
//         } else {
//             reports = await BugReport.find({ is_replied: false, month: month, year: year }).lean();
//         }

//         if (reports.length === 0)
//             return res.status(200).send({ status: "ok", msg: 'no bug_report at the moment', reports: [], count: 0 });

//         return res.status(200).send({ status: "ok", msg: "success", reports, count: reports.length });
//     } catch (e) {
//         console.error(e);

//         return res.status(500).send({ status: "error", msg: "An error occured" });
//     }
// });

/**
 * endpoint to reply a bug_report
 */
router.post("/reply_report", userAuth, async (req, res) => {
    const { bug_report_id, reply } = req.body;

    if (!bug_report_id)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update bug_report document
        const bug_report = await BugReport.findByIdAndUpdate({ _id: bug_report_id }, { is_replied: true, $push: { replies: reply } }, { new: true }).lean();

        return res.status(200).send({ status: "ok", msg: "success", bug_report });
    } catch (e) {
        console.error(e);

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// 

module.exports = router;