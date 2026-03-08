document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("eventContainer");
    const params = new URLSearchParams(location.search);
    const id = params.get("id");

    if (!id) {
        container.innerHTML = `<div class="alert alert-warning">Missing event ID.</div>`;
        return;
    }

    try {
        const ev = await apiFetch(`/events/${id}`);
        const organizerName = ev.organizerName || "Unknown";

        const imageUrl = ev.image
            ? `/uploads/events/${ev.image}`
            : `/assets/default-event.png`;

        const dt = new Date(ev.date);
        const formattedDate = dt.toLocaleDateString();
        const formattedTime = dt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        const user = getUser();
        let alreadyJoined = false;

        if (user?.id && user.role === "student") {
            const myEvents = await apiFetch(`/registrations/${user.id}`);
            alreadyJoined = myEvents.some(e => e.id == id);
        }

        container.innerHTML = `
            <div class="col-md-8">
                <div class="card bg-dark border-secondary shadow p-4">

                    <!-- EVENT IMAGE -->
                    <img 
                        src="${imageUrl}" 
                        class="img-fluid rounded mb-4 border border-secondary"
                        alt="Event Image"
                        style="max-height:300px; object-fit:cover;"
                    >

                    <h3 class="text-info mb-3">${ev.title}</h3>

                    <p><strong>Category:</strong> ${ev.category}</p>
                    <p><strong>Date:</strong> ${formattedDate}</p>
                    <p><strong>Time:</strong> ${formattedTime}</p>
                    <p><strong>Location:</strong> ${ev.location}</p>
                    <p><strong>Capacity:</strong> ${ev.capacity}</p>
                    <p><strong>Organizer:</strong> ${organizerName}</p>

                    ${
                        user?.role === "student"
                        ? `<button id="joinBtn" class="btn btn-${alreadyJoined ? "danger" : "info"} mt-3 w-100 fw-semibold">
                                ${alreadyJoined ? "Leave Event" : "Join Event"}
                           </button>`
                        : `<p class="text-muted mt-3 fst-italic">Only students can join events.</p>`
                    }
                </div>
            </div>
        `;

        const joinBtn = document.getElementById("joinBtn");

        if (joinBtn) {
            joinBtn.addEventListener("click", async () => {
                try {
                    if (!alreadyJoined) {
                        await apiFetch(`/registrations`, {
                            method: "POST",
                            body: JSON.stringify({
                                userId: user.id,
                                eventId: id,
                            }),
                        });
                        alert("Joined event!");
                    } else {
                        await apiFetch(`/registrations`, {
                            method: "DELETE",
                            body: JSON.stringify({
                                userId: user.id,
                                eventId: id,
                            }),
                        });
                        alert("You left the event.");
                    }

                    location.reload();
                } catch (err) {
                    alert(err.message);
                }
            });
        }

    } catch (err) {
        container.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
});
