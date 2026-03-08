
document.addEventListener("DOMContentLoaded", () => {
    const token = getToken();
    const user = Store.get("user");

    if (!user || !token) {
        return (window.location.href = "login.html");
    }

    loadProfile();
    setupInfoForm();
    setupPasswordForm();
    setupImageUpload();

    document.getElementById("navLogout")?.addEventListener("click", clearSession);
});

async function loadProfile() {
    try {
        const user = await apiFetch(`/profile/me`);

        document.getElementById("name").value = user.name;
        document.getElementById("email").value = user.email;

        const img = document.getElementById("profileImage");
        img.src = user.image
            ? `/uploads/users/${user.image}`
            : "../assets/default-user.png";

    } catch (err) {
        alert("Error loading profile: " + err.message);
    }
}

function setupInfoForm() {
    const form = document.getElementById("infoForm");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const updated = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
        };

        try {
            await apiFetch(`/profile/update-info`, {
                method: "PUT",
                body: JSON.stringify(updated),
            });

            alert("Profile updated!");

            const user = Store.get("user");
            user.name = updated.name;
            user.email = updated.email;
            Store.set("user", user);

        } catch (err) {
            alert(err.message);
        }
    });
}

function setupPasswordForm() {
    const form = document.getElementById("passwordForm");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const oldPass = document.getElementById("oldPassword").value.trim();
        const newPass = document.getElementById("newPassword").value.trim();

        if (!oldPass || !newPass) {
            return alert("Please fill both fields");
        }

        try {
            await apiFetch(`/profile/update-password`, {
                method: "PUT",
                body: JSON.stringify({ oldPass, newPass }),
            });

            alert("Password updated successfully!");
            form.reset();

        } catch (err) {
            alert(err.message);
        }
    });
}

function setupImageUpload() {
    const input = document.getElementById("uploadImage");
    const saveBtn = document.getElementById("saveImageBtn");
    const preview = document.getElementById("profileImage");

    input.addEventListener("change", () => {
        const file = input.files[0];
        if (file) preview.src = URL.createObjectURL(file);
    });

    saveBtn.addEventListener("click", async () => {
        const file = input.files[0];
        if (!file) return alert("Please select an image first");

        const fd = new FormData();
        fd.append("image", file);

        try {
            const token = getToken();

            const res = await fetch(`/api/profile/update-image`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: fd
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || "Image upload failed");
            }

            alert("Profile picture updated!");
            loadProfile();
            input.value = "";

        } catch (err) {
            alert(err.message);
        }
    });
}
