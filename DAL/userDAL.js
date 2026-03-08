const db = require("./db");

module.exports = {

    async createUser({ name, email, password, role }) {
        const sql = `INSERT INTO Users (name, email, password, role)
                     VALUES (?, ?, ?, ?)`;
        const [result] = await db.execute(sql, [name, email, password, role]);
        return { id: result.insertId, name, email, role };
    },

    async findByEmail(email) {
        const [rows] = await db.execute(
            `SELECT * FROM Users WHERE email = ?`,
            [email]
        );
        return rows[0] || null;
    },

    async findById(id) {
        const [rows] = await db.execute(
            `SELECT id, name, email, role, password, image
             FROM Users WHERE id = ?`,
            [id]
        );
        return rows[0] || null;
    },

    async getAll() {
        const [rows] = await db.execute(
            `SELECT id, name, email, role, image FROM Users`
        );
        return rows;
    },

    async updateUser(id, { name, email, role }) {
        await db.execute(
            `UPDATE Users SET name = ?, email = ?, role = ? WHERE id = ?`,
            [name, email, role, id]
        );
    },

    async deleteUser(id) {
        await db.execute(
            `DELETE FROM Users WHERE id = ?`,
            [id]
        );
    },

    async updateUserInfo(id, { name, email }) {
        await db.execute(
            `UPDATE Users SET name = ?, email = ? WHERE id = ?`,
            [name, email, id]
        );
    },

    async updatePassword(id, newHashedPassword) {
        await db.execute(
            `UPDATE Users SET password = ? WHERE id = ?`,
            [newHashedPassword, id]
        );
    },

    async updateImage(id, filename) {
        await db.execute(
            `UPDATE Users SET image = ? WHERE id = ?`,
            [filename, id]
        );
    },

};
