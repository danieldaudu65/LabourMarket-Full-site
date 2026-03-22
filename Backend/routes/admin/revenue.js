const express = require("express");

const Payment = require("../../models/payment");
const Statistics = require("../../models/statistics");

const { isWithinLast30DaysTimestamp, isWithinLast7DaysTimestamp, isWithinLast365DaysTimestamp } = require("../../functions/dateGetter");
const calculatePercentageIncrease = require("../../functions/percentageIncrease");
const userAuth = require("../../middleware/user_auth");

const router = express.Router();

/**
 * endpoint to view revenue statistics
 * @param {string} duration either all, past_year, last_7_days or last_30_days
 */
router.post("/view_revenue", userAuth, async (req, res) => {
    const { duration } = req.body;

    // check for required fields
    if (!duration)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        const { total_workman_earnings } = await Statistics.findOne({}, { total_workman_earnings: 1, _id: 0 }).lean();
        let elite_amount = 0, starter_amount = 0, connect_amount = 0, total_sub_amount = 0, total_advert_amount = 0;

        // fetch completed deliveries document
        const payments = await Payment.find({ payment_status: "successful" }, { amount: 1, eventM: 1, timestamp: 1, plan: 1 });
        if (payments.length !== 0) {
            payments.forEach(payment => {
                if (payment.eventM === "subscription") {
                    total_sub_amount += payment.amount;
                } else if (payment.eventM === "advert") {
                    total_advert_amount += payment.amount;
                }
                if (duration === "all") {
                    if (payment.eventM === "subscription" && payment.plan === "elite") {
                        elite_amount += payment.amount;
                    } else if (payment.eventM === "subscription" && payment.plan === "connect") {
                        connect_amount += payment.amount;
                    } else if (payment.eventM === "subscription" && payment.plan === "starter") {
                        starter_amount += payment.amount;
                    }
                } else if (duration === "past_year") {
                    if (payment.timestamp >= isWithinLast365DaysTimestamp()) {
                        if (payment.eventM === "subscription" && payment.plan === "elite") {
                            elite_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "connect") {
                            connect_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "starter") {
                            starter_amount += payment.amount;
                        }
                    }
                } else if (duration === "last_30_days") {
                    if (payment.timestamp >= isWithinLast30DaysTimestamp()) {
                        if (payment.eventM === "subscription" && payment.plan === "elite") {
                            elite_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "connect") {
                            connect_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "starter") {
                            starter_amount += payment.amount;
                        }
                    }
                } else if (duration === "last_7_days") {
                    if (payment.timestamp >= isWithinLast7DaysTimestamp()) {
                        if (payment.eventM === "subscription" && payment.plan === "elite") {
                            elite_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "connect") {
                            connect_amount += payment.amount;
                        } else if (payment.eventM === "subscription" && payment.plan === "starter") {
                            starter_amount += payment.amount;
                        }
                    }
                }
            });
        }
        const duration_total_revenue = elite_amount + starter_amount + connect_amount;
        const last_days_total = total_sub_amount + total_advert_amount;
        console.log("last_days_total", last_days_total);
        console.log("duration_total_revenue", duration_total_revenue);
 
        const duration_percentage_increase = duration === "all" ? 100 : calculatePercentageIncrease(last_days_total, duration_total_revenue) || 0;

        const elite_stats = {
            percentage: (elite_amount / duration_total_revenue) * 100 || 0,
            amount: elite_amount
        }
        const starter_stats = {
            percentage: (starter_amount / duration_total_revenue) * 100 || 0,
            amount: starter_amount
        }
        const connect_stats = {
            percentage: (connect_amount / duration_total_revenue) * 100 || 0,
            amount: connect_amount
        }

        return res.status(200).send({ status: 'ok', msg: 'success', all_time_total_revenue: total_workman_earnings, starter_stats, elite_stats, connect_stats, duration_percentage_increase, duration_total_revenue })
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

/**
 * endpoint to view revenue history
 * @param {Number} year the selected year of the calendar
 * @param {Number} month the selected month of the calendar starting from 0(January) to 11 (December)
 * @param {Number} day the selected day of the calendar
 * @param {Boolean} year_only true if querying by year only, else false
 */
router.post("/view_revenue_history", userAuth, async (req, res) => {
    const { day, month, year, year_only } = req.body;

    // check for required fields
    if (!year || year_only === null || year_only === undefined || month === null || month === undefined)
        return res.status(400).send({ status: "error", msg: "all fields must be filled" });

    if (year_only === false) {
        if (!day)
            return res.status(400).send({ status: "error", msg: "day needed for this operation" });
    }

    try {
        if (year_only === true) {
            const year_stats = [];
            for (let i = 0; i <= 11; i++) {
                year_stats.push({ month: i, amount: 0 });
            }
            // fetch completed deliveries document
            const payments = await Payment.find({ payment_status: "successful", year: year, amount: { $gt: 0 } }, { amount: 1, month: 1 }).lean();

            let month_revenue = 0, year_revenue = 0;
            if (payments.length !== 0) {
                payments.forEach(payment => {
                    year_revenue += payment.amount;
                    year_stats[payment.month].amount += payment.amount;
                    if (month === payment.month) {
                        month_revenue += payment.amount
                    }
                });
            }

            return res.status(200).send({ status: 'ok', msg: 'success', month_revenue, year_revenue, year_stats });
        } else {
            const day_stats = [];
            for (let i = 1; i <= 31; i++) {
                day_stats.push({ day: i, amount: 0 });
            }
            // fetch completed deliveries document
            const payments = await Payment.find({ payment_status: "successful", month: month, year: year, amount: { $gt: 0 } }, { amount: 1, day: 1, month: 1 }).lean();

            let month_revenue = 0, day_revenue = 0;
            if (payments.length !== 0) {
                payments.forEach(payment => {
                    month_revenue += payment.amount;
                    day_stats[payment.day - 1].amount += payment.amount;
                    if (day === payment.day) {
                        day_revenue += payment.amount
                    }
                });
            }

            return res.status(200).send({ status: 'ok', msg: 'success', month_revenue, day_revenue, day_stats });
        }

    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.message });
    }
});

module.exports = router;