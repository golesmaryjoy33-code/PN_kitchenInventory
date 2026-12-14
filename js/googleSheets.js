/* ========================================
   GOOGLE SHEETS USER ACTIVITY TRACKER
   ======================================== */

// Your Google Apps Script Web App URL
const GOOGLE_SHEETS_URL =
    "https://script.google.com/macros/s/AKfycbwJqk9guHHz3Eu4XNVufpBkSYnLA7mV0xJoKF5lcyrO0n5Kp4GsfDkKzEENBXqF6Afl/exec";


/* ========================================
   SEND USER ACTIVITY TO GOOGLE SHEETS
   ======================================== */

function sendUserActivity(user, activity) {

    // Check if user information exists
    if (!user) {
        console.error("No user information found.");
        return;
    }

    // Allow only supported activities
    const allowedActivities = [
        "Registration",
        "Login",
        "Logout"
    ];

    if (!allowedActivities.includes(activity)) {
        console.error("Invalid user activity:", activity);
        return;
    }

    // Prepare user information
    const payload = {
        name: user.name || "",
        email: user.email || "",
        role: user.role || "Staff",
        activity: activity
    };

    // Check required information
    if (!payload.name || !payload.email || !payload.role) {
        console.error("Missing required user information:", payload);
        return;
    }

    // Convert payload into form data
    const formData = new URLSearchParams();

    formData.append(
        "payload",
        JSON.stringify(payload)
    );

    // Send activity to Google Apps Script
    fetch(GOOGLE_SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        body: formData
    })
    .then(() => {
        console.log(
            `User activity sent: ${activity}`,
            payload.email
        );
    })
    .catch(error => {
        console.error(
            "Google Sheets tracking error:",
            error
        );
    });

}
