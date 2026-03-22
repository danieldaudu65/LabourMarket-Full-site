const express = require('express');
require('dotenv').config();

const Subscription = require('../../models/subscription');
const User = require('../../models/user');
const Payment = require('../../models/payment');
const userAuth = require('../../middleware/user_auth');
const generateTimestamp = require('../../functions/generateTimestamp');
const { isBeforeCurrentDate } = require('../../functions/dateGetter');
const { daysRemaining, formatDate } = require('../../functions/remainingDays');
const { createPayment } = require('../../payment');
const { formatDateToMMDDYYYY } = require('../../functions/dateFormatter');

const router = express.Router();

// Constants
const RESPONSE_STATUS = {
    OK: 'ok',
    ERROR: 'error',
};
const SUBSCRIPTION_PLAN_DEFAULT = 'nil';

/**
 * Helper function to handle errors
 */
const handleError = (res, error, message = 'An error occurred') => {
    console.error(error);
    return res.status(500).send({ status: RESPONSE_STATUS.ERROR, msg: message, error });
};

/**
 * Endpoint to create subscription
 * @param {string} plan - Subscription plan name
 * @param {number} duration - Duration of the subscription in days
 * @param {number} calls_count - Number of calls allowed based on plan
 * @param {number} message_count - Number of messages allowed based on plan
 * @param {number} featured_profile_count - Number of days a profile can be featured based on plan
 * @param {number} amount - Amount to be paid for the subscription
 */
router.post('/create_subscription', userAuth, async (req, res) => {
    const { plan, duration, calls_count, message_count, featured_profile_count, amount } = req.body;

    // Validate required fields
    if (!plan || !duration || calls_count === null || calls_count === undefined || message_count === null || message_count === undefined || featured_profile_count === null || featured_profile_count === undefined || !amount) {
        return res.status(400).send({ status: RESPONSE_STATUS.ERROR, msg: 'All fields must be filled' });
    }

    try {
        const user = req.user;

        // Create a new subscription document
        const timestamp = Date.now();
        const subscription = new Subscription({
            user_id: user._id,
            plan,
            duration,
            days_remaining: duration - 1,
            no_of_calls_remaining: calls_count,
            no_of_messages_remaining: message_count,
            timestamp,
            no_of_featured_profile_days_remaining: featured_profile_count,
            start_date: formatDateToMMDDYYYY(timestamp),
            expires_at: formatDateToMMDDYYYY(generateTimestamp(duration)),
            expires_at_timestamp: generateTimestamp(duration),
            last_updated: formatDateToMMDDYYYY(timestamp),
            last_updated_timestamp: timestamp,
            conversation_ids: []
        });

        await subscription.save();

        // Create payment document
        const payment = new Payment({
            user_id: user._id,
            amount,
            eventM: 'subscription',
            event_id: subscription._id,
            timestamp,
            plan,
        });


        
        try {
            const response = await createPayment(user.email, amount);
            payment.payment_status = response.status ? 'pending' : 'unsuccessful';
            payment.ref = response.data.reference || timestamp.toString();
            await payment.save();

            if (response.status) {
                return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Success', payment, response });
            } else {
                return res.status(500).send({ status: RESPONSE_STATUS.ERROR, msg: 'Payment initiation failed', payment, response });
            }
        } catch (paymentError) {
            payment.payment_status = 'unsuccessful';
            await payment.save();
            return handleError(res, paymentError, 'Payment initiation failed');
        }
    } catch (error) {
        return handleError(res, error, 'Failed to create subscription');
    }
});

/**
 * Endpoint to activate or deactivate subscription status
 * @param {boolean} status - true to activate, false to deactivate
 */
router.post('/set_subscription_status', userAuth, async (req, res) => {
    const { sub_id, status } = req.body;

    try {
        const { _id } = req.user;

        // Update subscription document
        const subscription = await Subscription.findOneAndUpdate({ _id: sub_id }, { is_active: status }).lean();

        // update other subscriptions of the user to inactive
        if (status) {
            await Subscription.updateMany(
                { user_id: _id, _id: { $ne: sub_id } },
                { is_active: false }
            );
        }

        if (!subscription) {
            return res.status(404).send({ status: RESPONSE_STATUS.ERROR, msg: 'Subscription not found' });
        }

        // Update user document
        const userUpdate = status
            ? { subscription_plan: subscription.plan, is_subscribed: true }
            : { subscription_plan: SUBSCRIPTION_PLAN_DEFAULT, is_subscribed: false, is_featured: false, featured_days_remaining: 0 };

        await User.updateOne({ _id }, userUpdate);

        return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Subscription status updated successfully', subscription });
    } catch (error) {
        return handleError(res, error, 'Failed to update subscription status');
    }
});

/**
 * Endpoint to view subscriptions
 */
router.post('/view_subscriptions', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;
        console.log(_id);

        const subscriptions = await Subscription.find({ user_id: _id, is_expired: false }).lean();

        if (subscriptions.length === 0)
            return res.status(404).send({ status: RESPONSE_STATUS.ERROR, msg: 'No subscriptions available', subscriptions: [], count: 0 });

        return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Success', subscriptions: subscriptions, count: subscriptions.length });
    } catch (error) {
        return handleError(res, error, 'Failed to fetch subscriptions');
    }
});

/**
 * Endpoint to feature a profile
 */
router.post('/feature_profile', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;
        console.log(_id);
        

        // Fetch active subscription
        const subscription = await Subscription.findOne({ user_id: _id, is_active: true }).lean();

        if (!subscription) {
            return res.status(400).send({ status: RESPONSE_STATUS.ERROR, msg: 'No active subscription found' });
        }

        if (subscription.no_of_featured_profile_days_remaining <= 0) {
            return res.status(400).send({ status: RESPONSE_STATUS.ERROR, msg: 'No featured profile days remaining' });
        }

        // Update subscription and user documents
        const remainingDays = subscription.no_of_featured_profile_days_remaining - 1;
        const Usubscription = await Subscription.findOneAndUpdate({ _id: subscription._id }, {
            profile_is_featured: true,
            no_of_featured_profile_days_remaining: remainingDays,
        }).lean();

         await User.findOneAndUpdate({ _id }, {
            is_featured: true,
            featured_days_remaining: remainingDays,
            last_featured: Date.now(),
        });

        return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Profile featured successfully', subscription: Usubscription });
    } catch (error) {
        return handleError(res, error, 'Failed to feature profile');
    }
});

// endpoint to set subscriptions status (CALLED EVERYTIME A USER ENTERS THE APP OR WEBSITE)
router.post('/update_subscriptions_status', userAuth, async (req, res) => {
    try {
        // Fetch active subscriptions
        const subscriptions = await Subscription.find({ is_expired: false }).lean();

        if (subscriptions.length === 0) {
            return res.status(404).send({ status: RESPONSE_STATUS.ERROR, msg: 'No subscriptions available' });
        }

        const timestamp = Date.now();
        const lastUpdated = formatDateToMMDDYYYY(timestamp);

        // Update subscriptions if needed
        if (isBeforeCurrentDate(subscriptions[0].last_updated_timestamp)) {
            for (const subscription of subscriptions) {
                const days = daysRemaining(formatDate(timestamp), subscription.expires_at);
                const updateData = {
                    days_remaining: days,
                    last_updated: lastUpdated,
                    last_updated_timestamp: timestamp,
                };

                if (days <= 0) {
                    updateData.is_expired = true;
                    if (subscription.is_active) {
                        updateData.is_active = false;
                        await User.updateOne({ _id: subscription.user_id }, {
                            is_subscribed: false,
                            is_featured: false,
                            featured_days_remaining: 0,
                            subscription_plan: SUBSCRIPTION_PLAN_DEFAULT,
                        });
                    }
                }

                await Subscription.updateOne({ _id: subscription._id }, updateData);
            }
        }

        return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Success', });
    } catch (error) {
        return handleError(res, error, 'Failed to fetch subscriptions');
    }
});

// endpoint to deduct call token
router.post('/deduct_call_token', userAuth, async (req, res) => {
    const { user_id } = req.body;

    // check for required fields
    if (!user_id)
        return res.status(400).send({ status: RESPONSE_STATUS.ERROR, msg: 'All fields must be entered' });
    try {
        // update subscription document
        const sub = await Subscription.findOneAndUpdate({ user_id, is_active: true, plan: {$ne: 'elite'} }, { $inc: { no_of_calls_remaining: -1 } }, { new: true }).lean();

        return res.status(200).send({ status: RESPONSE_STATUS.OK, msg: 'Call token deducted successfully', subscription: sub });
    } catch (error) {
        return handleError(res, error, 'Failed to deduct call token');
    }
});

module.exports = router;