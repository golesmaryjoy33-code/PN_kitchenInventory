
/* ========================================
   GOOGLE SHEETS USER ACTIVITY TRACKER
   ======================================== */

const GOOGLE_SHEETS_URL =
    "https://script.google.com/macros/s/AKfycbwJqk9guHHz3Eu4XNVufpBkSYnLA7mV0xJoKF5lcyrO0n5Kp4GsfDkKzEENBXqF6Afl/exec";

function sendUserActivity(user, activity) {

    if (!user) {
        console.error("No user information found.");
        return;
    }

    const payload = {
        name: user.name || "",
        email: user.email || "",
        role: user.role || "Staff",
        activity: activity
    };

    const formData = new URLSearchParams();

    formData.append(
        "payload",
        JSON.stringify(payload)
    );

    fetch(GOOGLE_SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        body: formData
    }).catch(error => {
        console.error(
            "Google Sheets tracking error:",
            error
        );
    });
}
