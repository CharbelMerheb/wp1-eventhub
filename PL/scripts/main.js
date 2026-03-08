

const API_BASE = "http://localhost:5000/api";

const Store = {
    set(key, val) {
        localStorage.setItem(key, JSON.stringify(val));
    },
    get(key, def = null) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? def;
        } catch {
            return def;
        }
    },
    del(key) {
        localStorage.removeItem(key);
    },
};

function getToken() {
    return localStorage.getItem("token");
}
function getUser() {
    return Store.get("user");
}
function isAuthed() {
    return !!getToken();
}

function clearSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/views/login.html";
}

document.addEventListener("DOMContentLoaded", () => {

    const dashboard = document.querySelector(".navDashboard");
    const login     = document.querySelector(".navLogin");
    const register  = document.querySelector(".navRegister");
    const logout    = document.getElementById("navLogout");
    const profile   = document.querySelector(".navProfile");  

    logout?.addEventListener("click", (e) => {
        e.preventDefault();
        clearSession();
    });

    if (isAuthed()) {
        login?.classList.add("d-none");
        register?.classList.add("d-none");
        dashboard?.classList.remove("d-none");
        logout?.classList.remove("d-none");
        profile?.classList.remove("d-none");  
    } else {
        login?.classList.remove("d-none");
        register?.classList.remove("d-none");
        dashboard?.classList.add("d-none");
        logout?.classList.add("d-none");
        profile?.classList.add("d-none");      
    }

    const joinNow = document.getElementById("joinNowBtn");

    if (joinNow) {
        if (isAuthed()) joinNow.classList.add("d-none");
        else joinNow.classList.remove("d-none");
    }
});

async function apiFetch(url, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...options.headers,
    };

    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Server error");
    }

    return res.json();
}

async function apiFetchForm(url, options = {}) {
    const token = getToken();

    const headers = {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
       
    };

    const res = await fetch(`${API_BASE}${url}`, {
        ...options,
        headers
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Server error");
    }

    return res.json();
}
