const express = require("express");

const User = require("../../models/user");
const Statistics = require("../../models/statistics");
const Payment = require("../../models/payment");
const VerificationRequest = require("../../models/verification_request");
const Job = require("../../models/job");

const { isWithinLast7DaysTimestamp, isWithinLast30DaysTimestamp, isWithinLast365DaysTimestamp } = require("../../functions/dateGetter");
const calculatePercentageIncrease = require("../../functions/percentageIncrease");
const userAuth = require("../../middleware/user_auth");

const router = express.Router();

/**
 * endpoint to view dashboard
 * @param {string} duration either all, past_year, last_7_days or last_30_days
 * @param {Number} year the selected year of the calendar
 * @param {Number} month the selected month of the calendar starting from 0(January) to 11 (December)
 * @param {Number} day the selected year of the calendar
 */
router.post("/view_dashboard", userAuth, async (req, res) => {
    const { duration, pagec } = req.body;

    // check for required fields
    if (!duration)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // fetch total counts for users and artisans
        const [regular_users_total_count, artisan_total_count, digital_creatives_total_count] = await Promise.all([
            User.countDocuments({ is_deleted: false, role: 'user' }),
            User.countDocuments({ is_deleted: false, role: 'artisan', artisan_type: 'hard' }),
            User.countDocuments({ is_deleted: false, role: 'artisan', artisan_type: 'soft' })
        ]);

        let regular_users_count = 0, artisan_count = 0, digital_creatives_count = 0;

        // fetch user documents
        const usersM = await User.find(
            { is_deleted: false },
            { timestamp: 1, fullname: 1, artisan_type: 1, role: 1, rating: 1, no_of_ratings: 1, no_of_searches: 1, service_category: 1 }
        ).lean();

        // filter users based on the specified duration
        const timestampFilter = {
            "last_7_days": isWithinLast7DaysTimestamp(),
            "last_30_days": isWithinLast30DaysTimestamp(),
            "past_year": isWithinLast365DaysTimestamp()
        }[duration];

        if (usersM.length !== 0) {
            usersM.forEach(user => {
            if (!timestampFilter || user.timestamp >= timestampFilter) {
                if (user.role === 'user') {
                regular_users_count++;
                } else if (user.role === 'artisan' && user.artisan_type === 'soft') {
                digital_creatives_count++;
                } else if (user.role === 'artisan' && user.artisan_type === 'hard') {
                artisan_count++;
                }
            }
            });
        }

        // calculate the percentage increase for users
        const calculatePercentage = (total, count) => total === 0 ? 0 : ((count / total) * 100).toFixed(2);

        const regular_users_percentage_increase = calculatePercentage(regular_users_total_count, regular_users_count);
        const artisan_percentage_increase = calculatePercentage(artisan_total_count, artisan_count);
        const digital_creatives_percentage_increase = calculatePercentage(digital_creatives_total_count, digital_creatives_count);

        const users = {
            total_count: regular_users_count + artisan_count + digital_creatives_count,
            regular_users_percentage_increase,
            regular_users_count,
            artisan_percentage_increase,
            artisan_count,
            digital_creatives_percentage_increase,
            digital_creatives_count
        };

        // fetch payment documents
        const payments = await Payment.find(
            { payment_status: 'successful', eventM: 'subscription' },
            { eventM: 1, timestamp: 1, plan: 1 }
        ).lean();

        let starter_count = 0, elite_count = 0, connect_count = 0;

        // filter payments based on the specified duration
        if (payments.length !== 0) {
            payments.forEach(payment => {
            if (!timestampFilter || payment.timestamp >= timestampFilter) {
                if (payment.plan === 'starter') {
                starter_count++;
                } else if (payment.plan === 'connect') {
                connect_count++;
                } else if (payment.plan === 'elite') {
                elite_count++;
                }
            }
            });
        }

        const subscriptions = {
            total_count: starter_count + connect_count + elite_count,
            starter_count,
            connect_count,
            elite_count
        };

        // get the top 5 rated soft and hard artisans
        const topRatedArtisans = {
            soft: [],
            hard: []
        };

        if (usersM.length !== 0) {
            const softArtisans = usersM.filter(user => user.role === 'artisan' && user.artisan_type === 'soft');
            const hardArtisans = usersM.filter(user => user.role === 'artisan' && user.artisan_type === 'hard');

            topRatedArtisans.soft = softArtisans
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 5)
                .map(artisan => ({ fullname: artisan.fullname, rating: artisan.rating, no_of_ratings: artisan.no_of_ratings, _id: artisan._id, service_category: artisan.service_category }));

            topRatedArtisans.hard = hardArtisans
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 5)
                .map(artisan => ({ fullname: artisan.fullname, rating: artisan.rating, no_of_ratings: artisan.no_of_ratings, _id: artisan._id, service_category: artisan.service_category }));
        }

        // fetch verification requests based on the duration sent in
        const verificationRequestsQuery = {};
        if (duration === "last_7_days") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast7DaysTimestamp() };
        } else if (duration === "last_30_days") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast30DaysTimestamp() };
        } else if (duration === "past_year") {
            verificationRequestsQuery.timestamp = { $gte: isWithinLast365DaysTimestamp() };
        }

        const page = parseInt(req.body.page) || 1; // default to page 1 if not provided
        const limit = parseInt(req.body.limit) || 10; // default to 10 items per page if not provided
        const skip = (page - 1) * limit;

        const totalVerificationRequests = await VerificationRequest.countDocuments(verificationRequestsQuery);
        const verificationRequests = await VerificationRequest.find({verificationRequestsQuery})
            .sort({ timestamp: -1 }) // sort by newest first
            .skip(skip)
            .limit(limit)
            .lean();

        const verificationRequestsData = {
            total_count: totalVerificationRequests,
            current_page: page,
            total_pages: Math.ceil(totalVerificationRequests / limit),
            verification_requests: verificationRequests
        };

        // fetch total signups based on duration
        const totalSignups = usersM.length;

        // fetch total jobs posted based on duration
        const jobs = await Job.find(
            { is_deleted: false },
            { timestamp: 1, state: 1 }
        ).lean();

        const totalJobsPosted = jobs.filter(job => !timestampFilter || job.timestamp >= timestampFilter).length;

        // get top searched artisans based on artisan type and duration
        const topSearchedArtisans = {
            soft: [],
            hard: []
        };

        if (usersM.length !== 0) {
            const softArtisans = usersM.filter(user => user.role === 'artisan' && user.artisan_type === 'soft');
            const hardArtisans = usersM.filter(user => user.role === 'artisan' && user.artisan_type === 'hard');

            topSearchedArtisans.soft = softArtisans
            .sort((a, b) => b.no_of_searches - a.no_of_searches)
            .slice(0, 1)
            .map(artisan => ({ fullname: artisan.fullname, no_of_searches: artisan.no_of_searches, _id: artisan._id, service_category: artisan.service_category }));

            topSearchedArtisans.hard = hardArtisans
            .sort((a, b) => b.no_of_searches - a.no_of_searches)
            .slice(0, 1)
            .map(artisan => ({ fullname: artisan.fullname, no_of_searches: artisan.no_of_searches, _id: artisan._id, service_category: artisan.service_category }) );
        }

        // get the most active state based on jobs created and duration
        // const jobsByState = jobs.filter(job => !timestampFilter || job.timestamp >= timestampFilter);
        const mostActiveState = await Job.aggregate([
            { $match: { is_deleted: false, timestamp: { $gte: timestampFilter || 0 } } },
            { $group: { _id: "$state", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);

        const quick_overview = {
            total_signups: totalSignups,
            total_jobs_posted: totalJobsPosted,
            top_searched_artisans: topSearchedArtisans,
            most_active_state: mostActiveState.length > 0 ? mostActiveState[0]._id : null
        };

        return res.status(200).send({ status: "ok", msg: "success", users, subscriptions, top_rateds: topRatedArtisans, quick_overview, verificationRequestsData });
    } catch (e) {
        console.error(e);
        // token authentication error
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

// // update
// router.post("/update", userAuth, async (req, res) => {
//     try {
//         // fetch blocked users in the database
//         const result = await User.updateMany({  }, { $set: { artisan_type: "", no_of_searches: 0 } });

//         return res.status(200).send({ status: "ok", msg: "success", result });
//     } catch (e) {
//         console.error(e);

//         return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
//     }
// });

module.exports = router;