const API_URL = "http://localhost:3000/users";

let editingUserId = null;
let editingListItem = null;

function setStatusMessage(message, isSuccess = false) {
    const statusEl = document.getElementById("statusMessage");
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("success", Boolean(message && isSuccess));
}

function resetFormState() {
    document.getElementById("username").value = "";
    document.getElementById("email").value = "";
    document.getElementById("phone").value = "";
    editingUserId = null;
    editingListItem = null;
    const submitBtn = document.getElementById("submitBtn");
    if (submitBtn) {
        submitBtn.textContent = "Submit";
    }
}

function createUserListItem(userDetails) {
    const userItem = document.createElement("li");
    userItem.dataset.id = userDetails.id;

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${userDetails.username} - ${userDetails.email} - ${userDetails.phone}`;
    userItem.appendChild(infoSpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "user-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    userItem.appendChild(actionsDiv);

    deleteBtn.addEventListener("click", () => {
        setStatusMessage("");
        axios
            .delete(`${API_URL}/${userDetails.id}`)
            .then(() => {
                userItem.remove();
                if (editingUserId === userDetails.id) {
                    resetFormState();
                }
            })
            .catch((error) => {
                const msg = error.response?.data?.message || "Failed to delete user";
                setStatusMessage(msg);
                console.error(error);
            });
    });

    editBtn.addEventListener("click", () => {
        setStatusMessage("");
        document.getElementById("username").value = userDetails.username;
        document.getElementById("email").value = userDetails.email;
        document.getElementById("phone").value = userDetails.phone;
        editingUserId = userDetails.id;
        editingListItem = userItem;
        const submitBtn = document.getElementById("submitBtn");
        if (submitBtn) {
            submitBtn.textContent = "Update";
        }
    });

    return userItem;
}

function displayUserOnScreen(userDetails) {
    const userList = document.getElementById("userList") || document.querySelector("ul");
    const userItem = createUserListItem(userDetails);
    userList.appendChild(userItem);
}

function handleFormSubmit(event) {
    event.preventDefault();
    setStatusMessage("");

    const userDetails = {
        username: event.target.username.value.trim(),
        email: event.target.email.value.trim(),
        phone: event.target.phone.value.trim()
    };

    if (!userDetails.username || !userDetails.email || !userDetails.phone) {
        setStatusMessage("Please fill in username, email, and phone.");
        return;
    }

    if (editingUserId !== null) {
        const targetItem = editingListItem;
        axios
            .put(`${API_URL}/${editingUserId}`, userDetails)
            .then((response) => {
                const updatedUser = response.data.data || response.data;
                if (targetItem && targetItem.parentNode) {
                    targetItem.replaceWith(createUserListItem(updatedUser));
                } else {
                    displayUserOnScreen(updatedUser);
                }
                resetFormState();
                setStatusMessage("User updated successfully.", true);
            })
            .catch((error) => {
                const msg = error.response?.data?.message || "Failed to update user";
                setStatusMessage(msg);
                console.error(error);
            });
        return;
    }

    axios
        .post(API_URL, userDetails)
        .then((response) => {
            const createdUser = response.data.data || response.data;
            displayUserOnScreen(createdUser);
            resetFormState();
            setStatusMessage("User added successfully.", true);
        })
        .catch((error) => {
            const msg = error.response?.data?.message || "Failed to add user";
            setStatusMessage(msg);
            console.error(error);
        });
}

function loadUsers() {
    axios
        .get(API_URL)
        .then((response) => {
            const users = Array.isArray(response.data) ? response.data : response.data.data || [];
            const userList = document.getElementById("userList") || document.querySelector("ul");
            userList.innerHTML = "";
            users.forEach((userDetails) => {
                displayUserOnScreen(userDetails);
            });
        })
        .catch((error) => {
            const msg = error.response?.data?.message || "Unable to load users from server";
            setStatusMessage(msg);
            console.error(error);
        });
}

document.addEventListener("DOMContentLoaded", loadUsers);
