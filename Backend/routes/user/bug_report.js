const express = require('express');
require('dotenv').config();

const BugReport = require('../../models/bug_report');
const Statistics = require('../../models/statistics');

const userAuth = require('../../middleware/user_auth');
const { adminNoti } = require('../../websocket');

const router = express.Router();

/** Endpoint to create bug_report
 * @param {string} platform - the platform where the bug was found (e.g., app, web)
 */
router.post('/create_bug_report', userAuth, async (req, res) => {
    const { email, phone_no, report, platform } = req.body;

    // check for required fields
    if (!email || !phone_no || !report || !platform)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const user = req.user;

        // create a new bug_report document and populate it
        const bug_report = new BugReport;
        bug_report.email = email;
        bug_report.phone_no = phone_no;
        bug_report.report = report;
        bug_report.platform = platform;
        bug_report.timestamp = Date.now();
        bug_report.fullname = user.fullname;
        bug_report.user_id = user._id;
        bug_report.img_url = user.img_url || "";
        bug_report.replies = [];

        await bug_report.save();

        // update statistics document
        const { reports_noti } = await Statistics.findOneAndUpdate({}, { $inc: { no_of_reports: 1, reports_noti: 1 } }, { reports_noti: 1, new: true }).lean();
        adminNoti('new report', reports_noti);

        return res.status(200).send({ status: 'ok', msg: 'success', bug_report });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});



// endpoint to view single bug_report
router.post('/view_single_bug_report', userAuth, async (req, res) => {
    const { bug_report_id } = req.body;

    // check for required fields
    if (!bug_report_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // fetch bug_reports document
        const bug_report = await BugReport.findById(bug_report_id).lean();

        return res.status(200).send({ status: 'ok', msg: 'success', bug_report });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view multiple bug_reports
router.post('/view_multiple_bug_reports', userAuth, async (req, res) => {
    try {
        // fetch bug_reports documents
        const bug_reports = await BugReport.find({ is_deleted: false }, { is_deleted: 0, timestamp: 0 }).lean();

        // check if bug_reportss exist
        if (bug_reports.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no bug_reportss at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', bug_reports, count: bug_reports.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to delete bug_report
router.post('/delete_bug_report', userAuth, async (req, res) => {
    const { bug_report_id } = req.body;

    // check for required fields
    if (!bug_report_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // fetch bug_reports document
        await BugReport.deleteOne({ _id: bug_report_id }).lean();

        return res.status(200).send({ status: 'ok', msg: 'success' });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

module.exports = router;