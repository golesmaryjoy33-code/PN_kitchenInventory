
/* ========================================
   ROLE-BASED AUTHENTICATION
   STAFF VS COORDINATOR
   ======================================== */

function getUsers() {
    try {
        const list = JSON.parse(localStorage.getItem(USERS_KEY));
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}


/* ========================================
   EMAIL FORMAT VALIDATION
   ======================================== */

function validateEmail(email) {
    const emailPattern =
        /^(?=.{1,254}$)[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

    return emailPattern.test(email.trim());
}


/* ========================================
   LOGIN / SIGNUP TAB
   ======================================== */

function showAuthTab(which) {
    const isLogin = which === "login";

    document.getElementById("loginPanel").style.display =
        isLogin ? "block" : "none";

    document.getElementById("signupPanel").style.display =
        isLogin ? "none" : "block";

    document.getElementById("loginError").textContent = "";
    document.getElementById("signupError").textContent = "";
}

/* ========================================
   ROLE-BASED PERMISSIONS
   ======================================== */

function applyRolePermissions(user) {
    const isCoordinator = user.role === "coordinator";

    const staffElements = document.querySelectorAll(".staff-only");
    const rolePill = document.getElementById("rolePillBadge");
    const sidebarRoleBadge = document.getElementById("sidebarRoleBadge");
    const sidebarHelpText = document.getElementById("sidebarHelpText");

    if (isCoordinator) {
        staffElements.forEach(el => {
            el.style.display = "none";
        });

        if (rolePill) {
            rolePill.textContent = "Student Coordinator";
            rolePill.classList.add("coordinator");
        }

        if (sidebarRoleBadge) {
            sidebarRoleBadge.textContent = "Coordinator Station";
        }

        if (sidebarHelpText) {
            sidebarHelpText.textContent =
                "Log receipts & daily cooking usage.";
        }

        switchView("deliveries");

    } else {
        staffElements.forEach(el => {
            if (el.classList.contains("nav-link")) {
                el.style.display = "flex";
            } else {
                el.style.display = "";
            }
        });

        if (rolePill) {
            rolePill.textContent = "Kitchen Staff (Full Access)";
            rolePill.classList.remove("coordinator");
        }

        if (sidebarRoleBadge) {
            sidebarRoleBadge.textContent = "Smart Inventory System";
        }

        if (sidebarHelpText) {
            sidebarHelpText.textContent =
                "Simple Stock In & Out guide.";
        }

        switchView("dashboard");
    }
}

/* ========================================
   ENTER DASHBOARD
   ======================================== */

function enterDashboard(user) {
    currentLoggedInUser = user;

    const displayName = user.name || user.email;
    const initial = displayName.charAt(0).toUpperCase();

    document.getElementById("loginPage").style.display = "none";
    document.getElementById("dashboardApp").style.display = "flex";

    document.getElementById("userDisplay").textContent = displayName;
    document.getElementById("userAvatar").textContent = initial;

    document.getElementById("dropdownAvatar").textContent = initial;
    document.getElementById("dropdownFullName").textContent = displayName;

   const dropdownUsername = document.getElementById("dropdownUsername");

if (dropdownUsername) {
    dropdownUsername.textContent =
        `${user.email} (${user.role === "coordinator" ? "Coordinator" : "Staff"})`;
}

    if (typeof window.loadProfilePicture === "function") {
        window.loadProfilePicture(user.email);
    }

    document.getElementById("dashboardGreeting").textContent =
        `Welcome back, ${displayName}! 🌿`;

    sessionStorage.setItem(SESSION_KEY, user.email);

    refreshSystemData();
    applyRolePermissions(user);
}

/* ========================================
   PROFILE DROPDOWN
   ======================================== */

function initProfileDropdown() {
    const trigger = document.getElementById("userProfileTrigger");
    const dropdown = document.getElementById("profileDropdown");

    trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdown.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
        if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
            dropdown.classList.remove("active");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            dropdown.classList.remove("active");
        }
    });
}

/* ========================================
   SWITCH ACCOUNT
   ======================================== */

function switchAccount() {
    document.getElementById("profileDropdown").classList.remove("active");

    sendUserActivity(currentLoggedInUser, "Logout");

    sessionStorage.removeItem(SESSION_KEY);
    currentLoggedInUser = null;

    document.getElementById("userAvatar").style.backgroundImage = "none";
    document.getElementById("dropdownAvatar").style.backgroundImage = "none";

    document.getElementById("userAvatar").textContent = "?";
    document.getElementById("dropdownAvatar").textContent = "?";

    document.getElementById("dropdownFullName").textContent = "";
    document.getElementById("dropdownEmail").textContent = "";

    document.getElementById("dashboardApp").style.display = "none";
    document.getElementById("loginPage").style.display = "grid";

    document.getElementById("email").value = "";
    document.getElementById("password").value = "";

    showAuthTab("login");

    document.getElementById("email").focus();

    showToast("Please log in using your registered account.");
}

/* ========================================
   REGISTER NEW STAFF
   ======================================== */

function registerNewStaff() {
    document.getElementById("profileDropdown").classList.remove("active");

    sessionStorage.removeItem(SESSION_KEY);
    currentLoggedInUser = null;

    document.getElementById("dashboardApp").style.display = "none";
    document.getElementById("loginPage").style.display = "grid";

    showAuthTab("signup");

    document.getElementById("signupName").focus();
}

/* ========================================
   LOGOUT
   ======================================== */

function triggerLogout() {
    document.getElementById("profileDropdown").classList.remove("active");

    sendUserActivity(currentLoggedInUser, "Logout");

    // Clear only the active session.
    // Do not delete registered accounts.
    sessionStorage.removeItem(SESSION_KEY);
    currentLoggedInUser = null;

    document.getElementById("userAvatar").style.backgroundImage = "none";
    document.getElementById("dropdownAvatar").style.backgroundImage = "none";

    document.getElementById("userAvatar").textContent = "?";
    document.getElementById("dropdownAvatar").textContent = "?";

    document.getElementById("dropdownFullName").textContent = "";
    document.getElementById("dropdownUsername").textContent = "";

    document.getElementById("dashboardApp").style.display = "none";
    document.getElementById("loginPage").style.display = "grid";

    document.getElementById("email").value = "";
    document.getElementById("password").value = "";

    showAuthTab("login");

    document.getElementById("email").focus();

    showToast("Logged out successfully.");
}




function togglePasswordVisibility(inputId, button) {
    const passwordInput = document.getElementById(inputId);

    if (!passwordInput) {
        console.error("Password input not found:", inputId);
        return;
    }

    const showPassword = passwordInput.type === "password";

    passwordInput.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";
}


/* ========================================
   INITIALIZE AUTHENTICATION
   ======================================== */

function initAuth() {

    // Remove previously saved demo accounts.
   if (typeof removeOldDemoAccounts === "function") {
    removeOldDemoAccounts();
}

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const logoutButton = document.getElementById("logoutButton");

    document.getElementById("goSignup").addEventListener("click", (e) => {
        e.preventDefault();
        showAuthTab("signup");
    });

    document.getElementById("goLogin").addEventListener("click", (e) => {
        e.preventDefault();
        showAuthTab("login");
    });




/* ========================================
   SHOW / HIDE PASSWORD
======================================== */

function initPasswordToggles() {

    const passwordToggles = [
        {
            buttonId: "togglePassword",
            inputId: "password"
        },
        {
            buttonId: "toggleSignupPassword",
            inputId: "signupPassword"
        }
    ];

    passwordToggles.forEach(({ buttonId, inputId }) => {

        const button = document.getElementById(buttonId);
        const input = document.getElementById(inputId);

        if (!button || !input) {
            console.warn("Password toggle elements not found:", buttonId, inputId);
            return;
        }

        button.addEventListener("click", function () {

            const isHidden = input.type === "password";

            input.type = isHidden ? "text" : "password";
            button.textContent = isHidden ? "Hide" : "Show";

        });

    });
}

    /* ========================================
       LOGIN VALIDATION
       ONLY REGISTERED USERS CAN LOGIN
       ======================================== */

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const errorBox = document.getElementById("loginError");

        const emailInput = document
            .getElementById("email")
            .value.trim().toLowerCase();

        const passwordInput = document
            .getElementById("password")
            .value;

        // Check empty fields
        if (!emailInput || !passwordInput) {
            errorBox.textContent =
                "Please enter both your email and password.";
            return;
        }

        // Get saved registered accounts
        const users = getUsers();

        // Find registered email
        const user = users.find(u =>
            u &&
            typeof u.email === "string" &&
            u.email.trim().toLowerCase() === emailInput
        );

        // Reject unregistered email
        if (!user) {
            errorBox.textContent =
                "Account not found. Please register first.";

            document.getElementById("password").value = "";
            return;
        }

        // Check password
        if (
            typeof user.password !== "string" ||
            user.password !== passwordInput
        ) {
            errorBox.textContent =
                "Incorrect password. Please try again.";

            document.getElementById("password").value = "";
            return;
        }

        // Successful login
        errorBox.textContent = "";

        document.getElementById("email").value = "";
        document.getElementById("password").value = "";

        enterDashboard(user);


        // GOOGLE SHEETS TRACKING
        sendUserActivity(currentLoggedInUser, "Login");

        showToast(`Logged in as ${user.name || user.email}!`);
    });

    /* ========================================
       ACCOUNT REGISTRATION
       REGISTER ONLY ONCE
       ======================================== */

    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const errorBox = document.getElementById("signupError");

        const name = document.getElementById("signupName").value.trim();

        const role = document.getElementById("signupRole").value;

        const email = document
    .getElementById("signupEmail")
    .value.trim().toLowerCase();

        const password = document.getElementById("signupPassword").value;

        const confirm = document.getElementById("signupConfirm").value;

        // Validate full name
const nameInput = document.getElementById("signupName");

if (!name) {
    errorBox.textContent = "Please enter your full name.";
    nameInput.focus();
    return;
}

if (!isValidPersonName(name)) {
    errorBox.textContent =
        "Invalid full name. Use letters only. Numbers and special characters are not allowed.";
    nameInput.focus();
    return;
}

// Validate email format
if (!validateEmail(email)) {
    errorBox.textContent =
        "Invalid email format. Please enter a valid email address.";
    return;
}

       
       
// VALIDATE STRONG PASSWORD
const strongPasswordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

if (!strongPasswordPattern.test(password)) {
    errorBox.textContent =
        "Weak password! Use at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character.";
    document.getElementById("signupPassword").focus();
    return;
}
// CONFIRM PASSWORD
if (password !== confirm) {
    errorBox.textContent = "Passwords do not match.";
    return;
}


        // Check if username is already registered
        const users = getUsers();

        const existingUser = users.find(u =>
            u &&
            typeof u.email === "string" &&
            u.email.trim().toLowerCase() === email
        );

        if (existingUser) {
            // Do not register the same account again.
            showAuthTab("login");

            document.getElementById("loginError").textContent =
                "This account is already registered. Please log in instead.";

            document.getElementById("email").value = "";
            document.getElementById("password").value = "";

            return;
        }

        // Create new registered account
        const newUser = {
           email: email,
            name: name,
            password: password,
            role: role
        };

        users.push(newUser);

        // Save account permanently in localStorage
        saveUsers(users);

      // GOOGLE SHEETS TRACKING
       sendUserActivity(newUser, "Registration");


        // Clear registration form
        signupForm.reset();

        errorBox.textContent = "";

        // Return to login
        showAuthTab("login");

        // Keep login fields empty
        document.getElementById("email").value = "";
        document.getElementById("password").value = "";

        document.getElementById("email").focus();

        showToast(`Account created for ${name}! Please log in.`);
    });

    /* LOGOUT BUTTON */

    logoutButton.addEventListener("click", triggerLogout);

    /* ========================================
       SESSION HANDLING
       ======================================== */

    const activeSessionUser = sessionStorage.getItem(SESSION_KEY);

    if (activeSessionUser) {

        const found = getUsers().find(u =>
            u &&
            typeof u.email === "string" &&
            u.email.toLowerCase() === activeSessionUser.toLowerCase()
        );

        if (found) {
            enterDashboard(found);
            return;
        }

        sessionStorage.removeItem(SESSION_KEY);
    }

    /* INITIAL LOGIN PAGE */

    document.getElementById("loginPage").style.display = "grid";
    document.getElementById("dashboardApp").style.display = "none";

    document.getElementById("email").value = "";
    document.getElementById("password").value = "";

    showAuthTab("login");
}

/* ========================================
   CLEAR LOGIN FIELDS ON PAGE LOAD
   ======================================== */



document.addEventListener("DOMContentLoaded", function () {

    // Initialize password visibility buttons first
    initPasswordToggles();

    // Initialize login and registration
    initAuth();

    // Clear login fields
    document.getElementById("email").value = "";
    document.getElementById("password").value = "";

});

// VALIDATE PERSONAL NAMES
function isValidPersonName(name) {
    const cleanName = String(name || "").trim().replace(/\s+/g, " ");

    // Allows letters, spaces, hyphens, and apostrophes
    const namePattern = /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u;

    return namePattern.test(cleanName);
}

