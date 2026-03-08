const express = require("express");
const router = express.Router();

const eventBLL = require("../eventBLL");
const { protect } = require("../middleware/authMiddleware");
const eventUpload = require("../middleware/eventUpload");

router.get("/joined/:userId", protect, async (req, res) => {
    try {
        res.json(await eventBLL.getJoined(req.params.userId));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post(
    "/",
    protect,
    eventUpload.single("image"),
    async (req, res) => {
        try {
            const data = req.body;

            if (req.file) {
                data.image = req.file.filename;
            }

            res.json(await eventBLL.create(data));
        } catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
);

router.post("/:id/join", protect, async (req, res) => {
    try {
        const { userId } = req.body;
        res.json(await eventBLL.join(userId, req.params.id));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put(
    "/:id",
    protect,
    eventUpload.single("image"),
    async (req, res) => {
        try {
            const data = req.body;

            if (req.file) data.image = req.file.filename;

            res.json(await eventBLL.update(req.params.id, data));
        } catch (err) {
            res.status(400).json({ message: err.message });
        }
    }
);

router.delete("/:id", protect, async (req, res) => {
    try {
        res.json(await eventBLL.delete(req.params.id));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        res.json(await eventBLL.getById(req.params.id));
    } catch (err) {
        res.status(404).json({ message: err.message });
    }
});

router.get("/", async (req, res) => {
    try {
        res.json(await eventBLL.getAll());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
