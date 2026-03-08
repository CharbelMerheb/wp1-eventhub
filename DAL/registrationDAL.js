const db = require("./db");

module.exports = {
    async add({ userId, eventId }) {
        const sql = `INSERT INTO event_participants (user_id, event_id) VALUES (?, ?)`;
        const [res] = await db.execute(sql, [userId, eventId]);
        return { id: res.insertId, userId, eventId };
    },

    async exists(userId, eventId) {
        const [rows] = await db.execute(
            `SELECT * FROM event_participants WHERE user_id = ? AND event_id = ?`,
            [userId, eventId]
        );
        return rows.length > 0;
    },

    async getByUser(userId) {
        const [rows] = await db.execute(
            `SELECT e.* 
         FROM Events e
         JOIN event_participants ep ON e.id = ep.event_id
        WHERE ep.user_id = ?`,
            [userId]
        );
        return rows;
    },

    async remove(userId, eventId) {
        const [res] = await db.execute(
            `DELETE FROM event_participants WHERE user_id = ? AND event_id = ?`,
            [userId, eventId]
        );
        return res.affectedRows > 0;
    },
};
