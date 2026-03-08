
document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("featured");
    if (!container) return;

    container.innerHTML = `<p class="text-muted text-center">Loading events...</p>`;

    try {
        const events = await apiFetch("/events");

        if (!events.length) {
            container.innerHTML = `<p class="text-muted text-center">No upcoming events yet.</p>`;
            return;
        }

        container.innerHTML = events
            .slice(0, 3)
            .map(
                (ev) => `
        <div class="col-md-4">
          <div class="card bg-dark border-secondary shadow h-100">
            <div class="card-body text-center">
              <h5 class="text-info">${ev.title}</h5>
              <p class="mb-1">${ev.location}</p>
              <p><small>${new Date(ev.date).toLocaleString()}</small></p>
              <p><span class="badge bg-info text-dark">${ev.category}</span></p>
              <a href="event-details.html?id=${ev.id}" class="btn btn-outline-info btn-sm mt-2">View Details</a>
            </div>
          </div>
        </div>`
            )
            .join("");
    } catch (err) {
        console.error("Failed to load events:", err.message);
        container.innerHTML = `<div class="alert alert-danger text-center"> ${err.message}</div>`;
    }
});
