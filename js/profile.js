
document.addEventListener("DOMContentLoaded", function () {
    const changeProfileBtn = document.getElementById("changeProfileBtn");
    const profileImageInput = document.getElementById("profileImageInput");

    const userAvatar = document.getElementById("userAvatar");
    const dropdownAvatar = document.getElementById("dropdownAvatar");

    const dropdownFullName = document.getElementById("dropdownFullName");
    const dropdownUsername = document.getElementById("dropdownUsername");

    // Get the username of the currently logged-in user
   function getCurrentUsername() {
    if (currentLoggedInUser && currentLoggedInUser.email) {
        return currentLoggedInUser.email.trim().toLowerCase();
    }

    return "";
}

    // Display the correct profile picture for an account
    function loadProfilePicture(username) {
        if (!username) return;

        const savedPicture = localStorage.getItem(
            "profilePicture_" + username.toLowerCase()
        );

        const fullName = dropdownFullName.textContent.trim();
        const initial = fullName ? fullName.charAt(0).toUpperCase() : "?";

        [userAvatar, dropdownAvatar].forEach(function (avatar) {
            if (!avatar) return;

            if (savedPicture) {
                avatar.style.backgroundImage = `url("${savedPicture}")`;
                avatar.textContent = "";
            } else {
                avatar.style.backgroundImage = "none";
                avatar.textContent = initial;
            }
        });
    }

    // Make this function available to your login system
    window.loadProfilePicture = loadProfilePicture;

    // Open the computer's photo/file picker
    if (changeProfileBtn && profileImageInput) {
        changeProfileBtn.addEventListener("click", function () {
            profileImageInput.click();
        });

        profileImageInput.addEventListener("change", function () {
            const file = profileImageInput.files[0];

            if (!file) return;

            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                alert("Please select a JPG, PNG, or WEBP image.");
                profileImageInput.value = "";
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                alert("Image must not exceed 2 MB.");
                profileImageInput.value = "";
                return;
            }

            const username = getCurrentUsername();

            if (!username) {
                alert("Please log in first.");
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                const imageData = event.target.result;

                // Save the image under the current user's account
                localStorage.setItem(
                    "profilePicture_" + username,
                    imageData
                );

                loadProfilePicture(username);
            };

            reader.readAsDataURL(file);
            profileImageInput.value = "";
        });
    }
});

// ========================================
// EDIT PROFILE
// ========================================

// OPEN EDIT PROFILE MODAL
function openEditProfile() {

    if (!currentLoggedInUser) {
        alert("No user is currently logged in.");
        return;
    }

    const modal = document.getElementById("editProfileModal");
    const usernameInput = document.getElementById("editUsername");
    const errorMessage = document.getElementById("editProfileError");

    // Display the current username
    usernameInput.value = currentLoggedInUser.name || "";

    // Clear previous errors
    errorMessage.textContent = "";

    // Show modal
    modal.style.display = "flex";
}


// CLOSE EDIT PROFILE MODAL
function closeEditProfile() {

    const modal = document.getElementById("editProfileModal");

    modal.style.display = "none";

}


// SAVE PROFILE CHANGES

function saveProfileChanges() {

    console.log("1. Save function started.");

    const usernameInput = document.getElementById("editUsername");
    const errorMessage = document.getElementById("editProfileError");

    const newName = usernameInput.value.trim();

    // VALIDATION
    if (!newName) {
        errorMessage.textContent = "Name cannot be empty.";
        return;
    }

    if (newName.length < 3 || newName.length > 50) {
        errorMessage.textContent = "Name must contain 3 to 50 characters.";
        return;
    }

    // CHECK CURRENT USER
    if (typeof currentLoggedInUser === "undefined" || !currentLoggedInUser) {
        errorMessage.textContent = "No logged-in account found.";
        console.error("Current user is missing.");
        return;
    }

    console.log("2. Current user:", currentLoggedInUser);

    try {

        // GET REGISTERED USERS
        const users = getUsers();

        console.log("3. Registered users:", users);

        if (!Array.isArray(users)) {
            throw new Error("getUsers() did not return an array.");
        }

        // FIND THE CURRENT USER USING EMAIL
        const userIndex = users.findIndex(user =>
            user.email &&
            currentLoggedInUser.email &&
            user.email.trim().toLowerCase() ===
            currentLoggedInUser.email.trim().toLowerCase()
        );

        console.log("4. User index:", userIndex);

        if (userIndex === -1) {
            errorMessage.textContent = "Account not found in registered users.";
            return;
        }

        // UPDATE THE EXISTING NAME
        users[userIndex].name = newName;

        // SAVE TO LOCALSTORAGE
        saveUsers(users);

        console.log("5. Updated users:", getUsers());

        // UPDATE CURRENT LOGGED-IN USER
        currentLoggedInUser = users[userIndex];
        // Reload the saved profile picture using the account email
    if (typeof window.loadProfilePicture === "function") {
       window.loadProfilePicture(currentLoggedInUser.email);
     }

        // UPDATE DASHBOARD DISPLAY
        const userDisplay = document.getElementById("userDisplay");
        const dropdownFullName = document.getElementById("dropdownFullName");
        const userAvatar = document.getElementById("userAvatar");
        const dropdownAvatar = document.getElementById("dropdownAvatar");
        const greeting = document.getElementById("dashboardGreeting");

        if (userDisplay) userDisplay.textContent = newName;
        if (dropdownFullName) dropdownFullName.textContent = newName;

        const initial = newName.charAt(0).toUpperCase();

        if (userAvatar) userAvatar.textContent = initial;
        if (dropdownAvatar) dropdownAvatar.textContent = initial;

        if (greeting) {
            greeting.textContent = `Welcome back, ${newName}!`;
        }

        // CLOSE MODAL
        closeEditProfile();

        // SUCCESS MESSAGE
        if (typeof showToast === "function") {
            showToast("Profile updated successfully!");
        } else {
            alert("Profile updated successfully!");
        }

        console.log("6. Profile successfully updated.");

    } catch (error) {

        console.error("PROFILE UPDATE ERROR:", error);

        errorMessage.textContent =
            "Unable to update profile: " + error.message;
    }
}

// MAKE EDIT PROFILE FUNCTIONS ACCESSIBLE FROM HTML
window.openEditProfile = openEditProfile;
window.closeEditProfile = closeEditProfile;
window.saveProfileChanges = saveProfileChanges;