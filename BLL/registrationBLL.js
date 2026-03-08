const registrationDAL = require("../DAL/registrationDAL");

module.exports = {
    async add(userId, eventId) {
        if (!userId || !eventId) throw new Error("Missing fields");
        const exists = await registrationDAL.exists(userId, eventId);
        if (exists) throw new Error("Already registered");
        return await registrationDAL.add({ userId, eventId });
    },

    async remove(userId, eventId) {
        const ok = await registrationDAL.remove(userId, eventId);
        if (!ok) throw new Error("Registration not found");
        return { message: "Registration removed" };
    },

    async getByUser(userId) {
        return await registrationDAL.getByUser(userId);
    },
};
