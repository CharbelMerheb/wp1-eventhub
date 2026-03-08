document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const userId = params.get("id");

    if (!userId) {
        alert("Invalid user");
        return history.back();
    }

    try {
        const res = await fetch(`/api/users/${userId}`, {
            headers: {
                Authorization: "Bearer " + localStorage.getItem("token")
            }
        });

        const user = await res.json();
        if (!res.ok) throw new Error(user.message);

        const card = document.getElementById("detailsCard");

        const imageUrl = user.image
            ? `/uploads/users/${user.image}`
            : `/assets/default-user.png`;

        card.innerHTML = `
            <div class="text-center mb-3">
                <img src="${imageUrl}"
                     style="width:150px;height:150px;border-radius:50%;border:3px solid #00bfff;">
            </div>

            <p><b>Name:</b> ${user.name}</p>
            <p><b>Email:</b> ${user.email}</p>
            <p><b>Role:</b> ${user.role}</p>
            <p><b>Created at:</b> ${user.created_at || "N/A"}</p>
            <p><b>Total Events Created:</b> ${user.eventsCreated || 0}</p>
            <p><b>Total Events Registered:</b> ${user.eventsRegistered || 0}</p>
        `;

    } catch (err) {
        alert(err.message);
    }
});
