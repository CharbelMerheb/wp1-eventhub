
console.log("DASHBOARD VERSION -- FINAL PETER FIX");

let joinedEvents = [];
let filteredJoined = [];
let currentStudentPage = 1;
const studentPerPage = 9;

let organizerEvents = [];
let adminEvents = [];
let adminUsers = [];

document.addEventListener("DOMContentLoaded", () => {
    const user = Store.get("user");
    const token = getToken();

    if (!user || !token) return (window.location.href = "/views/login.html");

    const role = user.role;

    if (role === "student") {
        document.getElementById("studentSection").classList.remove("d-none");
        setupStudentFilters();
        loadJoinedEvents(user.id);
    }

    if (role === "organizer") {
        document.getElementById("organizerSection").classList.remove("d-none");
        setupOrganizerFilters();
        setupCreateEventForm(user);
        loadOrganizerEvents(user.id);
    }

    if (role === "admin") {
        document.getElementById("adminSection").classList.remove("d-none");
        setupAdminUserFilters();
        setupAdminEventFilters();
        loadAdminUsers();
        loadAdminEvents();
    }

    document.getElementById("navLogout")?.classList.remove("d-none");
    document.getElementById("navLogout")?.addEventListener("click", clearSession);
});


function setupStudentFilters() {
    const search = document.getElementById("studentSearch");
    if (!search) return;

    const cat = document.getElementById("studentFilterCategory");
    const dateIn = document.getElementById("studentFilterDate");
    const timeIn = document.getElementById("studentFilterTime");
    const locIn = document.getElementById("studentFilterLocation");
    const capIn = document.getElementById("studentFilterCapacity");
    const clearTimeBtn = document.getElementById("studentClearTimeBtn");
    const clearAllBtn = document.getElementById("studentClearAllBtn");

    const apply = () => applyStudentFilters();

    search.addEventListener("input", apply);
    cat.addEventListener("change", apply);
    dateIn.addEventListener("change", apply);
    timeIn.addEventListener("change", apply);
    locIn.addEventListener("input", apply);
    capIn.addEventListener("input", apply);

    clearTimeBtn.addEventListener("click", () => {
        timeIn.value = "";
        applyStudentFilters();
    });

    clearAllBtn.addEventListener("click", () => {
        search.value = "";
        cat.value = "";
        dateIn.value = "";
        timeIn.value = "";
        locIn.value = "";
        capIn.value = "";
        applyStudentFilters();
    });
}


async function loadJoinedEvents(userId) {
    const wrap = document.getElementById("joinedList");
    wrap.innerHTML = `<p class="text-muted">Loading...</p>`;

    try {
        joinedEvents = await apiFetch(`/registrations/${userId}`);
        applyStudentFilters();
    } catch (err) {
        wrap.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
}


function applyStudentFilters() {
    const search = document.getElementById("studentSearch");
    if (!search) return;

    const cat = document.getElementById("studentFilterCategory");
    const dateIn = document.getElementById("studentFilterDate");
    const timeIn = document.getElementById("studentFilterTime");
    const locIn = document.getElementById("studentFilterLocation");
    const capIn = document.getElementById("studentFilterCapacity");

    const q = search.value.toLowerCase();
    const catVal = cat.value;
    const d = dateIn.value;
    const t = timeIn.value;
    const loc = locIn.value.toLowerCase();
    const cap = parseInt(capIn.value) || 0;

    filteredJoined = joinedEvents.filter(ev => {
        const evDate = new Date(ev.date);
        const evTime = evDate.toTimeString().slice(0, 5);

        const matchesSearch =
            ev.title.toLowerCase().includes(q) ||
            ev.location.toLowerCase().includes(q) ||
            String(ev.id).includes(q) ||
            ev.category.toLowerCase().includes(q);

        return (
            matchesSearch &&
            (!catVal || ev.category === catVal) &&
            (!d || ev.date.startsWith(d)) &&
            (!t || evTime === t) &&
            (!loc || ev.location.toLowerCase().includes(loc)) &&
            ev.capacity >= cap
        );
    });

    currentStudentPage = 1;
    renderStudentPagination();
    renderJoinedCards();
}


function renderJoinedCards() {
    const wrap = document.getElementById("joinedList");
    if (!filteredJoined.length) {
        wrap.innerHTML = `<p class="text-muted">You haven’t joined any matching events.</p>`;
        return;
    }

    const start = (currentStudentPage - 1) * studentPerPage;
    const end = start + studentPerPage;
    const slice = filteredJoined.slice(start, end);

    wrap.innerHTML = slice.map(ev => {
        const img = ev.image
            ? `/uploads/events/${ev.image}`
            : `/assets/default-event.png`;

        return `
        <div class="col-md-4" id="event-${ev.id}">
            <div class="card bg-dark border-secondary shadow h-100">

                <img src="${img}"
                     class="card-img-top"
                     style="height:170px; object-fit:cover;">

                <div class="card-body text-center text-light">
                    <h5 class="text-info">${ev.title}</h5>
                    <p>${ev.location}</p>
                    <p><small>${new Date(ev.date).toLocaleString()}</small></p>

                    <a href="/views/event-details.html?id=${ev.id}"
                       class="btn btn-outline-info w-100 mb-2">
                       View Details
                    </a>

                    <button class="btn btn-danger w-100"
                            onclick="leaveEvent(${ev.id}, ${ev.userId || 0})">
                        Leave Event
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join("");
}


function renderStudentPagination() {
    const totalPages = Math.ceil(filteredJoined.length / studentPerPage);
    const pag = document.getElementById("studentPagination");

    pag.innerHTML = "";
    if (totalPages <= 1) return;

    const addItem = (page, label, disabled = false, active = false) => {
        pag.innerHTML += `
            <li class="page-item ${disabled ? "disabled" : ""} ${active ? "active" : ""}">
                <a class="page-link" href="#" onclick="changeStudentPage(${page}); return false;">
                    ${label}
                </a>
            </li>`;
    };

    addItem(currentStudentPage - 1, "Previous", currentStudentPage === 1);

    for (let i = 1; i <= totalPages; i++) {
        addItem(i, i, false, i === currentStudentPage);
    }

    addItem(currentStudentPage + 1, "Next", currentStudentPage === totalPages);
}

window.changeStudentPage = function (page) {
    const total = Math.ceil(filteredJoined.length / studentPerPage);
    if (page < 1 || page > total) return;
    currentStudentPage = page;
    renderStudentPagination();
    renderJoinedCards();
};


async function leaveEvent(eventId, userId) {
    if (!userId) userId = Store.get("user")?.id;

    try {
        await apiFetch(`/registrations`, {
            method: "DELETE",
            body: JSON.stringify({ userId, eventId })
        });

        joinedEvents = joinedEvents.filter(ev => ev.id !== eventId);
        applyStudentFilters();
    } catch (err) {
        alert(err.message);
    }
}

function setupCreateEventForm(user) {
    const form = document.getElementById("createEventForm");
    if (!form) return;

    const clearTimeBtn = document.getElementById("clearTimeOrg");
    clearTimeBtn?.addEventListener("click", () => {
        form.time.value = "";
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
            const token = getToken();
            const fd = new FormData();

            fd.append("title", form.title.value.trim());
            fd.append("category", form.category.value);
            fd.append("date", `${form.date.value} ${form.time.value}`);
            fd.append("location", form.location.value.trim());
            fd.append("capacity", form.capacity.value);
            fd.append("organizerId", user.id);

            const file = form.image.files[0];
            if (file) fd.append("image", file);

            const res = await fetch("/api/events", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: fd
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || "Failed to create event");
            }

            alert("Event created successfully!");
            form.reset();
            loadOrganizerEvents(user.id);

        } catch (err) {
            alert(err.message);
        }
    });
}

async function loadOrganizerEvents(organizerId) {
    const body = document.getElementById("createdEventsBody");
    body.innerHTML = `<tr><td colspan="8">Loading...</td></tr>`;

    try {
        const events = await apiFetch("/events"); 
        organizerEvents = events.filter(ev => ev.organizerId === organizerId);
        applyOrganizerFilters();
    } catch (err) {
        body.innerHTML = `<tr><td colspan="8">${err.message}</td></tr>`;
    }
}

function setupOrganizerFilters() {
    const search = document.getElementById("orgSearch");
    if (!search) return;

    const cat = document.getElementById("orgFilterCategory");
    const dateIn = document.getElementById("orgFilterDate");
    const timeIn = document.getElementById("orgFilterTime");
    const locIn = document.getElementById("orgFilterLocation");
    const capIn = document.getElementById("orgFilterCapacity");
    const clearTimeBtn = document.getElementById("orgClearTimeBtn");
    const clearAllBtn = document.getElementById("orgClearAllBtn");

    const apply = () => applyOrganizerFilters();

    search.addEventListener("input", apply);
    cat.addEventListener("change", apply);
    dateIn.addEventListener("change", apply);
    timeIn.addEventListener("change", apply);
    locIn.addEventListener("input", apply);
    capIn.addEventListener("input", apply);

    clearTimeBtn.addEventListener("click", () => {
        timeIn.value = "";
        applyOrganizerFilters();
    });

    clearAllBtn.addEventListener("click", () => {
        search.value = "";
        cat.value = "";
        dateIn.value = "";
        timeIn.value = "";
        locIn.value = "";
        capIn.value = "";
        applyOrganizerFilters();
    });
}


function applyOrganizerFilters() {
    const body = document.getElementById("createdEventsBody");
    const search = document.getElementById("orgSearch");
    if (!search) return;

    const cat = document.getElementById("orgFilterCategory");
    const dateIn = document.getElementById("orgFilterDate");
    const timeIn = document.getElementById("orgFilterTime");
    const locIn = document.getElementById("orgFilterLocation");
    const capIn = document.getElementById("orgFilterCapacity");

    const q = search.value.toLowerCase();
    const catVal = cat.value;
    const d = dateIn.value;
    const t = timeIn.value;
    const loc = locIn.value.toLowerCase();
    const cap = parseInt(capIn.value) || 0;

    const filtered = organizerEvents.filter(ev => {
        const evDate = new Date(ev.date);
        const evTime = evDate.toTimeString().slice(0, 5);

        return (
            (
                ev.title.toLowerCase().includes(q) ||
                ev.location.toLowerCase().includes(q) ||
                String(ev.id).includes(q) ||
                ev.category.toLowerCase().includes(q)
            ) &&
            (!catVal || ev.category === catVal) &&
            (!d || ev.date.startsWith(d)) &&
            (!t || evTime === t) &&
            (!loc || ev.location.toLowerCase().includes(loc)) &&
            ev.capacity >= cap
        );
    });

    if (!filtered.length) {
        body.innerHTML = `<tr><td colspan="8">No events match the filters.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(ev => `
        <tr>
            <td>${ev.id}</td>
            <td>${ev.title}</td>
            <td>${ev.category}</td>
            <td>${new Date(ev.date).toLocaleString()}</td>
            <td>${ev.location}</td>
            <td>${ev.capacity}</td>

            <td>
                <a class="btn btn-info btn-sm" 
                   href="/views/event-details.html?id=${ev.id}">
                    See Details
                </a>
            </td>

            <td>
                <button class="btn btn-warning btn-sm" onclick="editEvent(${ev.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteEvent(${ev.id})">Delete</button>
            </td>
        </tr>
    `).join("");
}


async function editEvent(id) {
    try {
        const ev = await apiFetch(`/events/${id}`);

        document.getElementById("editEventId").value = ev.id;
        document.getElementById("editTitle").value = ev.title;
        document.getElementById("editCategory").value = ev.category;
        document.getElementById("editDate").value = ev.date.slice(0, 16);
        document.getElementById("editLocation").value = ev.location;
        document.getElementById("editCapacity").value = ev.capacity;

        new bootstrap.Modal(
            document.getElementById("editEventModal")
        ).show();

    } catch (err) {
        alert(err.message);
    }
}


async function saveEventEdits() {
    const id = document.getElementById("editEventId").value;

    const updated = {
        title: document.getElementById("editTitle").value.trim(),
        category: document.getElementById("editCategory").value,
        date: document.getElementById("editDate").value,
        location: document.getElementById("editLocation").value.trim(),
        capacity: parseInt(document.getElementById("editCapacity").value),
    };

    try {
        await apiFetch(`/events/${id}`, {
            method: "PUT",
            body: JSON.stringify(updated),
        });

        alert("Event updated!");
        window.location.href = "/views/dashboard.html";

    } catch (err) {
        alert(err.message);
    }
}


async function deleteEvent(id) {
    if (!confirm("Delete this event?")) return;

    try {
        await apiFetch(`/events/${id}`, { method: "DELETE" });
        alert("Event deleted!");
        window.location.href = "/views/dashboard.html";
    } catch (err) {
        alert(err.message);
    }
}

function setupAdminUserFilters() {
    const search = document.getElementById("userSearch");
    if (!search) return;

    const roleSel = document.getElementById("userFilterRole");
    const clearAllBtn = document.getElementById("userClearAllBtn");

    const apply = () => applyAdminUserFilters();

    search.addEventListener("input", apply);
    roleSel.addEventListener("change", apply);

    clearAllBtn.addEventListener("click", () => {
        search.value = "";
        roleSel.value = "";
        applyAdminUserFilters();
    });
}


async function loadAdminUsers() {
    const body = document.getElementById("adminUsersBody");
    body.innerHTML = `<tr><td colspan="6">Loading...</td></tr>`;

    try {
        // IMPORTANT: Admin users must be loaded from /admin/users
        adminUsers = await apiFetch("/admin/users");
        applyAdminUserFilters();

    } catch (err) {
        body.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
    }
}


function applyAdminUserFilters() {
    const body = document.getElementById("adminUsersBody");
    const search = document.getElementById("userSearch");
    if (!search) return;

    const roleSel = document.getElementById("userFilterRole");

    const q = search.value.toLowerCase();
    const roleVal = roleSel.value;

    const filtered = adminUsers.filter(u => {
        return (
            (
                String(u.id).includes(q) ||
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.role.toLowerCase().includes(q)
            ) &&
            (!roleVal || u.role === roleVal)
        );
    });

    if (!filtered.length) {
        body.innerHTML = `<tr><td colspan="6">No users match these filters.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.role}</td>

            <td>
                <a class="btn btn-info btn-sm"
                   href="/views/user-details.html?id=${u.id}">
                    See Details
                </a>
            </td>

            <td>
                <button class="btn btn-warning btn-sm" onclick="editUser(${u.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${u.id})">Delete</button>
            </td>
        </tr>
    `).join("");
}

async function editUser(id) {
    const u = adminUsers.find(x => x.id === id);
    if (!u) return;

    document.getElementById("editUserId").value = u.id;
    document.getElementById("editUserName").value = u.name;
    document.getElementById("editUserEmail").value = u.email;
    document.getElementById("editUserRole").value = u.role;

    new bootstrap.Modal(document.getElementById("editUserModal")).show();
}

async function saveUserEdits() {
    const id = document.getElementById("editUserId").value;

    const updated = {
        name: document.getElementById("editUserName").value.trim(),
        email: document.getElementById("editUserEmail").value.trim(),
        role: document.getElementById("editUserRole").value,
    };

    try {
        await apiFetch(`/admin/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(updated),
        });

        alert("User updated!");
        window.location.href = "/views/dashboard.html";

    } catch (err) {
        alert(err.message);
    }
}


async function deleteUser(id) {
    if (!confirm("Delete this user?")) return;

    try {
        await apiFetch(`/admin/users/${id}`, { method: "DELETE" });
        alert("User deleted!");
        window.location.href = "/views/dashboard.html";

    } catch (err) {
        alert(err.message);
    }
}


async function loadAdminEvents() {
    const body = document.getElementById("adminEventsBody");
    body.innerHTML = `<tr><td colspan="8">Loading...</td></tr>`;

    try {
        adminEvents = await apiFetch("/events");
        applyAdminEventFilters();
    } catch (err) {
        body.innerHTML = `<tr><td colspan="8">${err.message}</td></tr>`;
    }
}

function setupAdminEventFilters() {
    const search = document.getElementById("adminEventSearch");
    if (!search) return;

    const cat = document.getElementById("adminEventFilterCategory");
    const dateIn = document.getElementById("adminEventFilterDate");
    const timeIn = document.getElementById("adminEventFilterTime");
    const locIn = document.getElementById("adminEventFilterLocation");
    const capIn = document.getElementById("adminEventFilterCapacity");

    const clearTimeBtn = document.getElementById("adminEventClearTimeBtn");
    const clearAllBtn = document.getElementById("adminEventClearAllBtn");

    const apply = () => applyAdminEventFilters();

    search.addEventListener("input", apply);
    cat.addEventListener("change", apply);
    dateIn.addEventListener("change", apply);
    timeIn.addEventListener("change", apply);
    locIn.addEventListener("input", apply);
    capIn.addEventListener("input", apply);

    clearTimeBtn.addEventListener("click", () => {
        timeIn.value = "";
        applyAdminEventFilters();
    });

    clearAllBtn.addEventListener("click", () => {
        search.value = "";
        cat.value = "";
        dateIn.value = "";
        timeIn.value = "";
        locIn.value = "";
        capIn.value = "";
        applyAdminEventFilters();
    });
}


function applyAdminEventFilters() {
    const body = document.getElementById("adminEventsBody");
    const search = document.getElementById("adminEventSearch");

    const cat = document.getElementById("adminEventFilterCategory");
    const dateIn = document.getElementById("adminEventFilterDate");
    const timeIn = document.getElementById("adminEventFilterTime");
    const locIn = document.getElementById("adminEventFilterLocation");
    const capIn = document.getElementById("adminEventFilterCapacity");

    const q = search.value.toLowerCase();
    const catVal = cat.value;
    const d = dateIn.value;
    const t = timeIn.value;
    const loc = locIn.value.toLowerCase();
    const cap = parseInt(capIn.value) || 0;

    const filtered = adminEvents.filter(ev => {
        const evDate = new Date(ev.date);
        const evTime = evDate.toTimeString().slice(0, 5);

        return (
            (
                ev.title.toLowerCase().includes(q) ||
                ev.location.toLowerCase().includes(q) ||
                String(ev.id).includes(q) ||
                ev.category.toLowerCase().includes(q)
            ) &&
            (!catVal || ev.category === catVal) &&
            (!d || ev.date.startsWith(d)) &&
            (!t || evTime === t) &&
            (!loc || ev.location.toLowerCase().includes(loc)) &&
            ev.capacity >= cap
        );
    });

    if (!filtered.length) {
        body.innerHTML = `<tr><td colspan="8">No events match these filters.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(ev => `
        <tr>
            <td>${ev.id}</td>
            <td>${ev.title}</td>
            <td>${ev.category}</td>
            <td>${new Date(ev.date).toLocaleString()}</td>
            <td>${ev.location}</td>
            <td>${ev.capacity}</td>

            <td>
                <a class="btn btn-info btn-sm"
                   href="/views/event-details.html?id=${ev.id}">
                    See Details
                </a>
            </td>

            <td>
                <button class="btn btn-warning btn-sm" onclick="editEvent(${ev.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteEvent(${ev.id})">Delete</button>
            </td>
        </tr>
    `).join("");
}

async function adminCreateEvent() {
    const title = document.getElementById("adminEventTitle").value.trim();
    const category = document.getElementById("adminEventCategory").value;
    const date = document.getElementById("adminEventDate").value;
    const location = document.getElementById("adminEventLocation").value.trim();
    const capacity = parseInt(document.getElementById("adminEventCapacity").value);
    const imageFile = document.getElementById("adminEventImage").files[0];

    try {
        const fd = new FormData();
        fd.append("title", title);
        fd.append("category", category);
        fd.append("date", date);
        fd.append("location", location);
        fd.append("capacity", capacity);
        fd.append("organizerId", 1);

        if (imageFile) fd.append("image", imageFile);

        const res = await fetch("/api/events", {
            method: "POST",
            headers: { Authorization: `Bearer ${getToken()}` },
            body: fd
        });

        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.message || "Failed to create event");
        }

        alert("Event created!");
        window.location.href = "/views/dashboard.html";

    } catch (err) {
        alert(err.message);
    }
}


async function apiFetch(url, options = {}) {
    const token = getToken();

    const headers = options.headers || {};
    if (!options.body || !(options.body instanceof FormData)) {
        headers["Content-Type"] = headers["Content-Type"] || "application/json";
    }
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`/api${url}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        let msg = "Request failed";
        try {
            const data = await res.json();
            msg = data.message || msg;
        } catch {}
        throw new Error(msg);
    }

    return res.json();
}

async function createUser() {
    const name = document.getElementById("newUserName").value.trim();
    const email = document.getElementById("newUserEmail").value.trim();
    const password = document.getElementById("newUserPassword").value.trim();
    const role = document.getElementById("newUserRole").value;

    if (!name || !email || !password) {
        return alert("Please fill all fields");
    }

    try {
        await apiFetch("/admin/users", {
            method: "POST",
            body: JSON.stringify({ name, email, password, role }),
        });

        alert("User created successfully!");

        const modal = bootstrap.Modal.getInstance(
            document.getElementById("createUserModal")
        );
        modal.hide();

        loadAdminUsers();

        document.getElementById("newUserName").value = "";
        document.getElementById("newUserEmail").value = "";
        document.getElementById("newUserPassword").value = "";
        document.getElementById("newUserRole").value = "student";

    } catch (err) {
        alert(err.message);
    }
}

