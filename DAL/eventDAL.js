const db = require("./db");

module.exports = {

    async create(event) {
        const sql = `
            INSERT INTO Events (title, category, date, location, capacity, organizerId, image)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [res] = await db.execute(sql, [
            event.title,
            event.category,
            event.date,
            event.location,
            event.capacity,
            event.organizerId,
            event.image || null 
        ]);

        return { id: res.insertId, ...event };
    },

    async getAll() {
        const [rows] = await db.execute(`
            SELECT 
                e.*, 
                u.name AS organizerName
            FROM Events e
            LEFT JOIN Users u ON e.organizerId = u.id
            ORDER BY e.date ASC
        `);

        return rows;
    },

    async getById(id) {
        const [rows] = await db.execute(`
            SELECT 
                e.*, 
                u.name AS organizerName
            FROM Events e
            LEFT JOIN Users u ON e.organizerId = u.id
            WHERE e.id = ?
        `, [id]);

        return rows[0] || null;
    },

    async update(id, data) {
        const sql = `
            UPDATE Events
            SET 
                title = COALESCE(?, title),
                category = COALESCE(?, category),
                date = COALESCE(?, date),
                location = COALESCE(?, location),
                capacity = COALESCE(?, capacity),
                image = COALESCE(?, image)
            WHERE id = ?
        `;

        await db.execute(sql, [
            data.title ?? null,
            data.category ?? null,
            data.date ?? null,
            data.location ?? null,
            data.capacity ?? null,
            data.image ?? null,   
            id
        ]);

        return { id, ...data };
    },

    async delete(id) {
        const [res] = await db.execute(
            `DELETE FROM Events WHERE id = ?`,
            [id]
        );

        return res.affectedRows > 0;
    },

    async getByOrganizer(organizerId) {
        const [rows] = await db.execute(
            `SELECT * FROM Events WHERE organizerId = ?`,
            [organizerId]
        );

        return rows;
    },

    async countCreatedBy(userId) {
        const [rows] = await db.execute(
            `SELECT COUNT(*) AS total FROM Events WHERE organizerId = ?`,
            [userId]
        );
        return rows; 
    },

    async countRegisteredBy(userId) {
        const [rows] = await db.execute(
            `SELECT COUNT(*) AS total FROM event_participants WHERE user_id = ?`,
            [userId]
        );
        return rows;
    }
};
