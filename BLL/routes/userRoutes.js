const express = require("express");
const router = express.Router();

const userDAL = require("../../DAL/userDAL");
const { protect } = require("../middleware/authMiddleware");
const userUpload = require("../middleware/userUpload");
const bcrypt = require("bcryptjs");


router.get("/profile/me", protect, async (req, res) => {
    try {
        const user = await userDAL.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put("/profile/update", protect, async (req, res) => {
    try {
        const { name, email } = req.body;

        const existing = await userDAL.findByEmail(email);
        if (existing && existing.id !== req.user.id)
            return res.status(400).json({ message: "Email already in use" });

        await userDAL.updateUserInfo(req.user.id, { name, email });
        res.json({ message: "Profile updated successfully!" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put("/profile/password", protect, async (req, res) => {
    try {
        const { oldPass, newPass } = req.body;

        const user = await userDAL.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const match = await bcrypt.compare(oldPass, user.password);
        if (!match) return res.status(400).json({ message: "Incorrect old password" });

        const hash = await bcrypt.hash(newPass, 10);
        await userDAL.updatePassword(req.user.id, hash);

        res.json({ message: "Password updated" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post(
    "/profile/upload-image",
    protect,
    userUpload.single("image"),
    async (req, res) => {
        try {
            const fileName = req.file.filename;

            await userDAL.updateImage(req.user.id, fileName);

            res.json({
                message: "Image uploaded successfully",
                image: `/uploads/users/${fileName}`
            });

        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
);

router.get("/:id", async (req, res) => {
    try {
        const user = await userDAL.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
