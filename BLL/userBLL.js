const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userDAL = require("../DAL/userDAL");

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

module.exports = {
    async register({ name, email, password, role }) {
        if (!name || !email || !password) throw new Error("All fields are required");

        const exists = await userDAL.findByEmail(email);
        if (exists) throw new Error("Email already exists");

        const hashed = await bcrypt.hash(password, 10);
        const newUser = await userDAL.createUser({
            name,
            email,
            password: hashed,
            role: role || "student"
        });
        return newUser;
    },

    async login({ email, password }) {
        if (!email || !password) throw new Error("Email and password are required");

        const user = await userDAL.findByEmail(email);
        if (!user) throw new Error("User not found");

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) throw new Error("Invalid password");

        const token = jwt.sign(
            { id: user.id, role: user.role },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        const { password: _, ...safeUser } = user;
        return { token, user: safeUser };
    },

    async getAll() {
        return await userDAL.getAll();
    },

    async getById(id) {
        const user = await userDAL.findById(id);
        if (!user) throw new Error("User not found");
        return user;
    }
};
