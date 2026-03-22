const express = require('express');
require('dotenv').config();
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');
const userAuth = require('../middleware/user_auth');

const router = express.Router();

// endpoint to generate agora access token
router.post('/generate_access_token', userAuth, (req, res) => {
    const { channel, role } = req.body;
    if (!channel)
        return res.status(400).send({ status: 'error', msg: 'all fields must be filled' });

    try {
        let callRole = RtcRole.SUBSCRIBER;
        if (role === 'publisher')
            callRole = RtcRole.PUBLISHER;

        let expireTime = 3600;

        // calculate priviledge expire time
        const timestamp = Date.now();
        const currentTime = Math.floor(timestamp / 1000);
        const privilegeExpireTime = currentTime + expireTime;

        const call_token = RtcTokenBuilder.buildTokenWithUid(
            process.env.AGORA_USER_APP_ID,
            process.env.AGORA_USER_APP_CERTIFICATE,
            channel,
            timestamp, // use timestamp as the uuid
            callRole,
            privilegeExpireTime
        );

        return res.status(200).send({ status: 'ok', msg: 'Success', call_token });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

module.exports = router;