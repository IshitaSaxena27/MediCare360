const API = "http://127.0.0.1:8000";

export const getToken = () => localStorage.getItem("mc_token");

export const setSession = (data) => {
    localStorage.setItem("mc_token", data.access_token);
    localStorage.setItem("mc_user", JSON.stringify(data.user));
};

export const clearSession = () => {
    localStorage.removeItem("mc_token");
    localStorage.removeItem("mc_user");
};

async function request(path, options = {}, auth = true) {
    const headers = { ...(options.headers || {}) };
    if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;

    let response;
    try {
        response = await fetch(`${API}${path}`, { ...options, headers });
    } catch {
        throw new Error("Cannot connect to MediCare360 API. Make sure the backend is running.");
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        if (response.status === 401 && auth) {
            clearSession();
            window.location.reload();
        }
        throw new Error(error.detail || "API request failed");
    }
    return response.json();
}

const jsonOptions = (data) => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
});

export const register = (data) => request("/auth/register", jsonOptions(data), false);
export const login = (data) => request("/auth/login", jsonOptions(data), false);
export const getDashboard = () => request("/dashboard");
export const getProfile = () => request("/profile/");
export const saveProfile = (data) => request("/profile/", jsonOptions(data));
export const getReadings = () => request("/health/");
export const addReading = (data) => request("/health/", jsonOptions(data));
export const getMedications = () => request("/medications/");
export const addMedication = (data) => request("/medications/", jsonOptions(data));
export const getWaterIntake = (day) => request(`/water/?day=${encodeURIComponent(day)}`);
export const saveWaterIntake = (data) => request("/water/", jsonOptions(data));
export const getNutritionRecommendations = () => request("/nutrition/recommendations");
export const getDatasets = () => request("/datasets", {}, false);
export const getDatasetPreview = (key) => request(`/datasets/${key}/preview?limit=8`, {}, false);
export const getDatasetAnalytics = (key) => request(`/datasets/${key}/analytics`, {}, false);
export const searchFoods = (query) => request(`/nutrition/search?q=${encodeURIComponent(query)}`, {}, false);
