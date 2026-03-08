
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");


dotenv.config();

const app = express();
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


require("./DAL/db");


const authRoutes = require("./BLL/routes/authRoutes");
const eventRoutes = require("./BLL/routes/eventRoutes");
const registrationRoutes = require("./BLL/routes/registrationRoutes");
const adminRoutes = require("./BLL/routes/adminRoutes");
const userRoutes = require("./BLL/routes/userRoutes");
const profileRoutes = require("./BLL/routes/profileRoutes");


app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profile", profileRoutes);

const PL_PATH = path.join(__dirname, "PL");

const eventsUploadDir = path.join(PL_PATH, "uploads/events");
const usersUploadDir = path.join(PL_PATH, "uploads/users");
[eventsUploadDir, usersUploadDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(express.static(PL_PATH));

app.use("/scripts", express.static(path.join(PL_PATH, "scripts")));
app.use("/styles", express.static(path.join(PL_PATH, "styles")));
app.use("/uploads/events", express.static(eventsUploadDir));
app.use("/uploads/users", express.static(usersUploadDir));


app.get("/views/:page", (req, res) => {
    const file = req.params.page.endsWith(".html")
        ? req.params.page
        : req.params.page + ".html";

    res.sendFile(path.join(PL_PATH, "views", file));
});

app.get("/", (req, res) => {
    res.sendFile(path.join(PL_PATH, "views/index.html"));
});


app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        message: "EventHub backend running with MySQL",
    });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
