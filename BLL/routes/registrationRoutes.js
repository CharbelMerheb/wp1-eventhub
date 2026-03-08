const express = require("express");
const router = express.Router();

const registrationBLL = require("../registrationBLL");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, async (req, res) => {
    try {
        const { userId, eventId } = req.body;
        const result = await registrationBLL.add(userId, eventId);
        res.json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get("/:userId", protect, async (req, res) => {
    try {
        const events = await registrationBLL.getByUser(req.params.userId);
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.delete("/", protect, async (req, res) => {
    try {
        const { userId, eventId } = req.body;
        const result = await registrationBLL.remove(userId, eventId);
        res.json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
