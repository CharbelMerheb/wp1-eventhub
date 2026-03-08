const express = require("express");
const router = express.Router();
const userBLL = require("../userBLL");

router.post("/register", async (req, res) => {
    try {
        const user = await userBLL.register(req.body);
        res.json({ message: "User registered successfully", user });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.post("/login", async (req, res) => {
    try {
        const result = await userBLL.login(req.body);
        res.json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
