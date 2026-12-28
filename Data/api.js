const API_BASE_URL = "http://localhost:5089/api/session";

async function apiRequest(endpoint = "", method = "GET", body = null) {
    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    if (!response.ok) {
        let errorMessage = `API request failed: ${response.status}`;

        try {
            const error = await response.json();
            errorMessage = error.message || errorMessage;
        } catch {
            // Response did not contain JSON.
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}

// Session operations
async function createSession() {
    return await apiRequest("", "POST");
}

async function getSession() {
    return await apiRequest("", "GET");
}

async function endSession() {
    return await apiRequest("", "DELETE");
}

// Pause and resume
async function pauseSession(reason) {
    return await apiRequest("/pause", "POST", { reason });
}

async function resumeSession(reason) {
    return await apiRequest("/resume", "POST", { reason });
}

// Plane switching
async function switchPlane(targetPlane) {
    return await apiRequest("/plane", "POST", { targetPlane });
}
// Make API functions available to the frontend
window.VialTimerAPI = {
    createSession,
    getSession,
    endSession,
    pauseSession,
    resumeSession,
    switchPlane
};