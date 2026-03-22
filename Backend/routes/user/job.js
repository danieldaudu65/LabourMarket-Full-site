const express = require('express');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

const Job = require('../../models/job');
const User = require('../../models/user');
const userAuth = require('../../middleware/user_auth');

dotenv.config();
const router = express.Router();

/** Endpoint to create job
 * @param {string} job_desc - the job_desc where the bug was found (e.g., app, web)
 */
router.post('/create_job', userAuth, async (req, res) => {
    const { job_title, job_desc, key_responsibilities, key_requirements, service_category, specific_service, state, city, is_featured, is_fixed_price, max_budget, min_budget } = req.body;

    // check for required fields
    if (!key_responsibilities || !key_requirements || !job_title || !job_desc || !service_category || !specific_service || !state || !city || is_featured === undefined || is_fixed_price === undefined)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const user = req.user;

        // check if user is subscribed
        if (!user.is_subscribed)
            return res.status(403).send({ status: 'error', msg: 'you need to be subscribed to post a job' });

        // create a new job document and populate it
        const job = new Job;
        job.fullname = user.fullname;
        job.email = user.email;
        job.phone_no = user.phone_no;
        job.user_id = user._id;
        job.user_img_url = user.img_url;
        job.job_title = job_title;
        job.job_desc = job_desc;
        job.key_responsibilities = key_responsibilities;
        job.key_requirements = key_requirements;
        job.service_category = service_category;
        job.specific_service = specific_service;
        job.state = state;
        job.city = city;
        job.is_featured = is_featured;
        job.is_fixed_price = is_fixed_price;
        job.max_budget = max_budget || 0;
        job.min_budget = min_budget || 0;
        job.timestamp = Date.now();

        await job.save();

        return res.status(200).send({ status: 'ok', msg: 'success', job });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view single job
router.post('/view_single_job', userAuth, async (req, res) => {
    const { job_id } = req.body;

    // check for required fields
    if (!job_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // fetch jobs document
        const job = await Job.findById(job_id).lean();

        return res.status(200).send({ status: 'ok', msg: 'success', job });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view multiple jobs
router.post('/view_jobs', userAuth, async (req, res) => {
    try {
        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false }).sort({timestamp: -1}).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view multiple jobs NOT LOGGED IN
router.post('/not_logged_in_view_jobs', async (req, res) => {
    try {
        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false }).sort({timestamp: -1}).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view featured jobs
router.post('/view_featured_jobs', userAuth, async (req, res) => {
    try {
        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false, is_featured: true }).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view featured jobs NOT LOGGED IN
router.post('/not_logged_in_view_featured_jobs',  async (req, res) => {
    try {
        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false, is_featured: true }).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs at the moment', count: 0 });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to favourite or unfavourite a job
router.post('/favourite_job', userAuth, async (req, res) => {
    const { job_id } = req.body;

    // check for required fields
    if (!job_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        const user = req.user;

        const found = user.favourite_jobs.includes(job_id);

        if (found) {
            // remove job from favourites
            await User.updateOne({ _id: user._id }, { $pull: { favourite_jobs: job_id } });

            // update user object
            user.favourite_jobs = user.favourite_jobs.filter(id => id !== job_id);
        } else {
            // add job to favourites
            await User.updateOne({ _id: user._id }, { $push: { favourite_jobs: job_id } });

            // update user object
            user.favourite_jobs.push(job_id);
        }

        return res.status(200).send({ status: 'ok', msg: 'success', user });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view favourite jobs
router.post('/view_favourite_jobs', userAuth, async (req, res) => {
    try {
        const { favourite_jobs } = req.user;

        if (favourite_jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no favourite jobs at the moment', count: 0, jobs: [] });

        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false, _id: { $in: favourite_jobs }, is_taken: false }).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no favourite jobs at the moment', count: 0, jobs: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to view jobs posted by a user
router.post('/view_user_jobs', userAuth, async (req, res) => {
    try {
        const { _id } = req.user;

        // fetch jobs documents
        const jobs = await Job.find({ is_deleted: false, user_id: _id }).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no user jobs at the moment', count: 0, jobs: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to mark job as taken
router.post('/mark_job_as_taken', userAuth, async (req, res) => {
    const { job_id } = req.body;

    // check for required fields
    if (!job_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
            // update job document
            await Job.updateOne({ _id: job_id }, { is_taken: true });

        return res.status(200).send({ status: 'ok', msg: 'success' });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to search for jobs
router.post('/search_jobs', userAuth, async (req, res) => {
    const { search_string, pagec } = req.body;

    // check for required fields
    if (!search_string || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {

        // search for jobs
        const jobs = await Job.find({
            is_deleted: false, is_taken: false,
            $or: [
                { job_title: { $regex: search_string, $options: 'i' } },
                { job_desc: { $regex: search_string, $options: 'i' } },
                { service_category: { $regex: search_string, $options: 'i' } },
                { specific_service: { $regex: search_string, $options: 'i' } }
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs found', count: 0, jobs: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to filter for jobs
router.post('/filter_jobs', userAuth, async (req, res) => {
    const { job_title, state, city, specific_service, pagec } = req.body;

    // check for required fields
    if (!specific_service || !state || !city || !pagec)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // search for jobs
        const jobs = await Job.find({
            is_deleted: false, specific_service, state, city, is_taken: false,
            $or: [
                { job_title: { $regex: job_title || "", $options: 'i' } }
            ]
        }).skip((pagec - 1) * 10).limit(10).lean();

        // check if jobs exist
        if (jobs.length === 0)
            return res.status(200).send({ status: 'ok', msg: 'no jobs found', count: 0, jobs: [] });

        return res.status(200).send({ status: 'ok', msg: 'success', jobs, count: jobs.length });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

// endpoint to delete job
router.post('/delete_job', userAuth, async (req, res) => {
    const { token, job_id } = req.body;

    // check for required fields
    if (!token || !job_id)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        // verify token
        jwt.verify(token, process.env.JWT_SECRET);

        // fetch jobs document
        await Job.updateOne({ _id: job_id }, { is_deleted: true }).lean();

        return res.status(200).send({ status: 'ok', msg: 'success' });

    } catch (e) {
        console.log(e);
        return res.status(500).send({ status: 'error', msg: 'some error occurred', e });
    }
});

module.exports = router;