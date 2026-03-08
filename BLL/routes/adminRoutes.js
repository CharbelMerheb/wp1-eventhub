const express = require("express");
const router = express.Router();

const userDAL = require("../../DAL/userDAL");
const eventDAL = require("../../DAL/eventDAL");
const bcrypt = require("bcryptjs");
const { protect } = require("../middleware/authMiddleware");

function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Admins only" });
    }
    next();
}

router.get("/users", protect, adminOnly, async (req, res) => {
    try {
        const users = await userDAL.getAll();
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get("/users/:id", protect, adminOnly, async (req, res) => {
    try {
        const id = req.params.id;

        const user = await userDAL.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const [created] = await eventDAL.countCreatedBy(id);
        const [registered] = await eventDAL.countRegisteredBy(id);

        res.json({
            ...user,
            eventsCreated: created?.total || 0,
            eventsRegistered: registered?.total || 0
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post("/users", protect, adminOnly, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        const user = await userDAL.createUser({
            name,
            email,
            password: hashed,
            role,
        });

        res.json(user);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put("/users/:id", protect, adminOnly, async (req, res) => {
    try {
        const { name, email, role } = req.body;

        await userDAL.updateUser(req.params.id, { name, email, role });

        res.json({ message: "User updated successfully" });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete("/users/:id", protect, adminOnly, async (req, res) => {
    try {
        await userDAL.deleteUser(req.params.id);
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router;
