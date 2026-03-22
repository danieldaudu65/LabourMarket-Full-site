const express = require('express');
const dotenv = require('dotenv');

const User = require('../../models/user');
const userAuth = require('../../middleware/user_auth');

dotenv.config();
const router = express.Router();

// endpoint to view multiple artisans
router.post('/view_artisans', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;

        // fetch artisans documents
        const artisans = await User.find({ _id: { $ne: _id }, is_deleted: false, role: 'artisan' }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view multiple artisans (NOT LOGGED IN USERS)
router.post('/not_logged_in_view_artisans', async (req, res) => {
    try {

        // fetch artisans documents
        const artisans = await User.find({ is_deleted: false, role: 'artisan' }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view single artisan
router.post('/view_artisan', userAuth, async (req, res) => {
    const { artisan_id } = req.body;

    // check for required artisans
    if (!artisan_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // fetch artisan
        const artisan = await User.findOne({ _id: artisan_id, is_deleted: false, role: 'artisan' }).lean();

        // check if artisan exists
        if (!artisan)
            return res.status(200).send({ status: 'ok', msg: 'no artisan found' });

        return res.status(200).send({ status: 'ok', msg: 'success', artisan });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view top rateed artisans
router.post('/view_top_rated_artisans', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;

        // fetch artisans documents
        const artisans = await User.find({ _id: { $ne: _id }, is_deleted: false, role: 'artisan' }).sort({ rating: -1 }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view top rateed artisans (NOT LOGGED IN USERS)
router.post('/not_logged_in_view_top_rated_artisans', async (req, res) => {
    try {
        // fetch artisans documents
        const artisans = await User.find({ is_deleted: false, role: 'artisan' }).sort({ rating: -1 }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view featured artisans
router.post('/view_featured_artisans', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;

        // fetch artisans documents
        const artisans = await User.find({ _id: { $ne: _id }, is_deleted: false, is_featured: true, role: 'artisan' }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view featured artisans (NOT LOGGED IN USERS)
router.post('/not_logged_in_view_featured_artisans', async (req, res) => {
    try {
        // fetch artisans documents
        const artisans = await User.find({ is_deleted: false, is_featured: true, role: 'artisan' }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to favourite or unfavourite an artisan
router.post('/favourite_artisan', userAuth, async (req, res) => {
    const { artisan_id } = req.body;

    // check for required fields
    if (!artisan_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const user = req.user;

        const found = user.favourite_artisans.includes(artisan_id);

        if (found) {
            // remove user from favourites
            await User.updateOne({ _id: user._id }, { $pull: { favourite_artisans: artisan_id } });

            // update user object
            user.favourite_artisans = user.favourite_artisans.filter(id => id !== artisan_id);
        } else {
            // add user to favourites
            await User.updateOne({ _id: user._id }, { $push: { favourite_artisans: artisan_id } });

            // update user object
            user.favourite_artisans.push(artisan_id);
        }

        return res.status(200).send({ status: 'ok', msg: 'success', user });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view favourite artisans
router.post('/view_favourite_artisans', userAuth, async (req, res) => {
    try {
        const { favourite_artisans } = req.user;

        if (favourite_artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no favourite artisans at the moment', count: 0, artisans: [] });

        // fetch artisans documents
        const artisans = await User.find({ is_deleted: false, role: 'artisan', _id: { $in: favourite_artisans } }).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no favourite artisans at the moment', count: 0, artisans: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to search for artisans
router.post('/search_artisans', userAuth, async (req, res) => {
    const { search_string, pagec } = req.body;

    // check for required fields
    if (!search_string || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const { _id } = req.user;

        // search for artisans
        const artisans = await User.find({
            _id: { $ne: _id },
            is_deleted: false,
            role: 'artisan',
            $or: [
                { fullname: { $regex: search_string, $options: 'i' } },
                { service_category: { $regex: search_string, $options: 'i' } },
                { specific_service: { $regex: search_string, $options: 'i' } },
                { short_desc: { $regex: search_string, $options: 'i' } },
                { long_desc: { $regex: search_string, $options: 'i' } }
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans found', count: 0, artisans: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to search for artisans (NOT LOGGED IN USERS)
router.post('/not_logged_in_search_artisans', async (req, res) => {
    const { search_string, pagec } = req.body;

    // check for required fields
    if (!search_string || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // search for artisans
        const artisans = await User.find({
            is_deleted: false,
            role: 'artisan',
            $or: [
                { fullname: { $regex: search_string, $options: 'i' } },
                { service_category: { $regex: search_string, $options: 'i' } },
                { specific_service: { $regex: search_string, $options: 'i' } },
                { short_desc: { $regex: search_string, $options: 'i' } },
                { long_desc: { $regex: search_string, $options: 'i' } }
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans found', count: 0, artisans: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to filter for artisans
router.post('/filter_artisans', userAuth, async (req, res) => {
    const { user_title, state, city, specific_service, pagec, min_charge, max_charge } = req.body;

    // check for required fields
    if (!specific_service || !state || !city || !pagec || min_charge === undefined || max_charge === undefined)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const { _id } = req.user;

        // search for artisans with charge range
        const artisans = await User.find({
            _id: { $ne: _id },
            is_deleted: false,
            specific_service,
            state,
            city,
            role: 'artisan',
            min_service_charge: { $gte: min_charge },
            max_service_charge: { $lte: max_charge },
            user_title: { $regex: user_title || "", $options: 'i' }
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans found', count: 0, artisans: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to filter for artisans (NOT LOGGED IN USERS)
router.post('/not_logged_in_filter_artisans', async (req, res) => {
    const { user_title, state, city, specific_service, pagec, min_charge, max_charge } = req.body;

    // check for required fields
    if (!specific_service || !state || !city || !pagec || min_charge === undefined || max_charge === undefined)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // search for artisans with charge range
        const artisans = await User.find({
            is_deleted: false,
            specific_service,
            state,
            city,
            role: 'artisan',
            min_service_charge: { $gte: min_charge },
            max_service_charge: { $lte: max_charge },
            user_title: { $regex: user_title || "", $options: 'i' }
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if artisans exist
        if (artisans.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no artisans found', count: 0, artisans: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', artisans, count: artisans.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// update artisan search count
router.post('/update_artisan_search_count', userAuth, async (req, res) => {
    const { artisan_id } = req.body;

    // check for required fields
    if (!artisan_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // update artisan document
        await User.updateOne({ _id: artisan_id }, { $inc: { no_of_searches: 1 } });

        return res.status(200).send({ status: 'ok', msg: 'success' });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

module.exports = router;