const express = require("express");
require('dotenv').config();

const Role = require("../../models/role");

const userAuth = require("../../middleware/user_auth");

const router = express.Router();

/**
 * Endpoint to add an admin role
 */
router.post("/add_role", userAuth, async (req, res) => {
    const { role } = req.body;

    // check for required fields
    if (!role)
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update document
        const roleM = await Role.findOneAndUpdate({}, { $push: { roles: role } }, { upsert: true, new: true }).lean();

        return res.status(200).send({ status: "ok", msg: "success", role: roleM.roles, count: roleM.roles.length });
    } catch (e) {
        console.error(e);
        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpoint to view all roles
router.post("/view_role", userAuth, async (req, res) => {

    try {
        //fetch documents
        const role = await Role.findOne({}).lean();

        if (!role)
            return res.status(200).send({ status: "ok", msg: 'no role at the moment', roles: [], count: 0 });

        return res.status(200).send({ status: "ok", msg: "success", role: role.roles, count: role.roles.length });
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

// endpont to delete role
router.post("/delete_role", userAuth, async (req, res) => {
    const { role } = req.body;

    if (!role) 
        return res.status(400).send({ status: "error", msg: "required fields must be filled" });

    try {
        // update document
        const roleM = await Role.findOneAndUpdate({}, { $pull: { roles: role } }, { new: true }).lean();

        return res.status(200).send({ status: "ok", msg: "success", role: roleM.roles, count: roleM.roles.length });
    } catch (e) {
        console.error(e);
        if (e.name === 'JsonWebTokenError')
            return res.status(401).send({ status: "error", msg: "Token verification failed" });

        return res.status(500).send({ status: "error", msg: "An error occured" });
    }
});

module.exports = router;