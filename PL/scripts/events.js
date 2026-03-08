

let allEvents = [];
let filteredEvents = [];
let currentPage = 1;
const eventsPerPage = 9;

document.addEventListener("DOMContentLoaded", () => {
    const searchInput     = document.getElementById("q");
    const filterCategory  = document.getElementById("filterCategory");
    const filterDate      = document.getElementById("filterDate");
    const filterTime      = document.getElementById("filterTime");
    const filterLocation  = document.getElementById("filterLocation");
    const filterCapacity  = document.getElementById("filterCapacity");
    const clearTimeBtn    = document.getElementById("clearTimeBtn");
    const clearAllBtn     = document.getElementById("clearAllFilters");
    const list            = document.getElementById("eventsList");

    if (!list) return;

    async function loadEvents() {
        list.innerHTML = `<p class="text-muted text-center">Loading events...</p>`;
        try {
            allEvents = await apiFetch("/events");
            applyFilters();
        } catch (err) {
            list.innerHTML = `<div class="alert alert-danger text-center">❌ ${err.message}</div>`;
        }
    }

    function applyFilters() {
        const q   = searchInput.value.toLowerCase();
        const cat = filterCategory.value;
        const d   = filterDate.value;
        const t   = filterTime.value;
        const loc = filterLocation.value.toLowerCase();
        const cap = parseInt(filterCapacity.value) || 0;

        filteredEvents = allEvents.filter(ev => {
            const evDate = new Date(ev.date);
            const evTime = evDate.toTimeString().slice(0, 5);

            return (
                (ev.title.toLowerCase().includes(q) || ev.location.toLowerCase().includes(q)) &&
                (!cat || ev.category === cat) &&
                (!d || ev.date.startsWith(d)) &&
                (!t || evTime === t) &&
                (!loc || ev.location.toLowerCase().includes(loc)) &&
                (ev.capacity >= cap)
            );
        });

        currentPage = 1; 
        renderPagination();
        renderEvents();
    }

    function renderEvents() {
        const list = document.getElementById("eventsList");

        if (!filteredEvents.length) {
            list.innerHTML = `<p class="text-center text-warning">No events found.</p>`;
            return;
        }

        const start = (currentPage - 1) * eventsPerPage;
        const end   = start + eventsPerPage;
        const eventsToShow = filteredEvents.slice(start, end);

        list.innerHTML = eventsToShow.map(ev => {
            const imageUrl = ev.image
                ? `/uploads/events/${ev.image}`
                : `/assets/default-event.png`;

            return `
                <div class="col-md-4">
                    <div class="card bg-dark border-secondary shadow h-100">

                        <img 
                            src="${imageUrl}"
                            class="card-img-top"
                            style="height:180px; object-fit:cover;"
                            alt="Event Image"
                        >

                        <div class="card-body text-center text-light">
                            <h5 class="text-info">${ev.title}</h5>
                            <p class="mb-1">${ev.location}</p>

                            <p><small>${new Date(ev.date).toLocaleString()}</small></p>

                            <span class="badge bg-info text-dark">${ev.category}</span>

                            <a href="event-details.html?id=${ev.id}"
                               class="btn btn-outline-info btn-sm mt-3 w-100">
                               View Details
                            </a>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderPagination() {
        const pagination = document.getElementById("pagination");
        const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

        if (!pagination) return;

        pagination.innerHTML = "";

        if (totalPages <= 1) return; 

        pagination.innerHTML += `
            <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
                <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">Previous</a>
            </li>
        `;

        for (let i = 1; i <= totalPages; i++) {
            pagination.innerHTML += `
                <li class="page-item ${i === currentPage ? "active" : ""}">
                    <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
                </li>
            `;
        }

        pagination.innerHTML += `
            <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
                <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">Next</a>
            </li>
        `;
    }

    window.changePage = function(page) {
        const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
        if (page < 1 || page > totalPages) return;

        currentPage = page;
        renderPagination();
        renderEvents();
    };

    clearTimeBtn.addEventListener("click", () => {
        filterTime.value = "";
        applyFilters();
    });

    if (clearAllBtn) {
        clearAllBtn.addEventListener("click", () => {
            searchInput.value = "";
            filterCategory.value = "";
            filterDate.value = "";
            filterTime.value = "";
            filterLocation.value = "";
            filterCapacity.value = "";

            applyFilters();
        });
    }

    searchInput.addEventListener("input", applyFilters);
    filterCategory.addEventListener("change", applyFilters);
    filterDate.addEventListener("change", applyFilters);
    filterTime.addEventListener("change", applyFilters);
    filterLocation.addEventListener("input", applyFilters);
    filterCapacity.addEventListener("input", applyFilters);

    loadEvents();
});
