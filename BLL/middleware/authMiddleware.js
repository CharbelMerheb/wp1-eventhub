const jwt = require("jsonwebtoken");
const userDAL = require("../../DAL/userDAL");

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

async function protect(req, res, next) {
  try {
    console.log("\n==============================");
    console.log("PROTECT MIDDLEWARE FIRED");

    const authHeader = req.headers.authorization || "";
    console.log("Authorization Header:", authHeader);

    if (!authHeader.startsWith("Bearer ")) {
      console.log("No Bearer token provided");
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const token = authHeader.split(" ")[1];
    console.log("Extracted Token:", token);

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
      console.log("Decoded Token:", decoded);
    } catch (err) {
      console.log("Token verification failed:", err.message);
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const user = await userDAL.findById(decoded.id);
    console.log("User from DB:", user);

    if (!user) {
      console.log("User not found in DB");
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role?.toLowerCase(),
      image: user.image || null
    };

    console.log("PROTECT SUCCESS — User Authenticated:", req.user);
    console.log("==============================\n");

    next();
  } catch (err) {
    console.log("UNEXPECTED ERROR IN PROTECT:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = { protect };
