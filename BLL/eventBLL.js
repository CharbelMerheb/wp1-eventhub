const eventDAL = require("../DAL/eventDAL");
const registrationDAL = require("../DAL/registrationDAL");
const userDAL = require("../DAL/userDAL");

module.exports = {

    async getAll() {
        return await eventDAL.getAll(); 
    },

    async getById(id) {
        const event = await eventDAL.getById(id);
        if (!event) throw new Error("Event not found");

        const org = await userDAL.findById(event.organizerId);
        event.organizerName = org ? org.name : "Unknown";

        return event;
    },

    async create(data) {
        const { title, category, date, location, capacity, organizerId } = data;

        if (!title || !category || !date || !location || !capacity || !organizerId) {
            throw new Error("Missing required fields");
        }

        return await eventDAL.create(data);
    },

    async update(id, data) {
        const existing = await eventDAL.getById(id);
        if (!existing) throw new Error("Event not found");

        const clean = {
            title: data.title ?? existing.title,
            category: data.category ?? existing.category,
            date: data.date ?? existing.date,
            location: data.location ?? existing.location,
            capacity: data.capacity ?? existing.capacity,
            image: data.image ?? existing.image 
        };

        await eventDAL.update(id, clean);
        return { message: "Event updated successfully" };
    },

    async delete(id) {
        const ok = await eventDAL.delete(id);
        if (!ok) throw new Error("Event not found");

        return { message: "Event deleted successfully" };
    },

    async join(userId, eventId) {
        if (!userId || !eventId) throw new Error("Missing userId or eventId");

        const exists = await registrationDAL.exists(userId, eventId);
        if (exists) throw new Error("Already joined this event");

        await registrationDAL.add({ userId, eventId });
        return { message: "Joined event successfully" };
    },

    async getJoined(userId) {
        return await registrationDAL.getByUser(userId);
    }
};
