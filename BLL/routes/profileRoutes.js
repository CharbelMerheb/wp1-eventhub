const express = require("express");
const router = express.Router();
const userDAL = require("../../DAL/userDAL");
const bcrypt = require("bcryptjs");
const { protect } = require("../middleware/authMiddleware");

const multer = require("multer");
const path = require("path");
const fs = require("fs");


const uploadDir = path.join(__dirname, "../../PL/uploads/users");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

router.get("/me", protect, async (req, res) => {
    try {
        const user = await userDAL.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put("/update-info", protect, async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email)
            return res.status(400).json({ message: "Missing fields" });

        const existing = await userDAL.findByEmail(email);
        if (existing && existing.id !== req.user.id)
            return res.status(400).json({ message: "Email already in use" });

        await userDAL.updateUserInfo(req.user.id, { name, email });

        res.json({ message: "Profile updated successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put("/update-password", protect, async (req, res) => {
    try {
        const { oldPass, newPass } = req.body;

        const user = await userDAL.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const match = await bcrypt.compare(oldPass, user.password);
        if (!match) return res.status(400).json({ message: "Incorrect old password" });

        const hashed = await bcrypt.hash(newPass, 10);

        await userDAL.updatePassword(req.user.id, hashed);
        res.json({ message: "Password updated successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// =====================================
// PUT /api/profile/update-image
// =====================================
router.put("/update-image", protect, upload.single("image"), async (req, res) => {
    try {
        if (!req.file)
            return res.status(400).json({ message: "No image uploaded" });

        await userDAL.updateImage(req.user.id, req.file.filename);

        res.json({
            message: "Image uploaded successfully",
            image: `/uploads/users/${req.file.filename}`
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router;
