import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Normalizes and validates the backend prediction response so the UI
 * always receives a predictable structure without inventing scores.
 */
function validateResponse(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Received an empty or invalid response from the server.");
  }

  if (typeof data.prediction !== "string" || !data.prediction.trim()) {
    throw new Error("Server response is missing a valid prediction status.");
  }

  const riskProbability =
    data.risk_probability === null || data.risk_probability === undefined
      ? null
      : Number(data.risk_probability);

  if (riskProbability !== null && Number.isNaN(riskProbability)) {
    throw new Error("Server returned an invalid risk probability value.");
  }

  return {
    prediction: data.prediction.trim(),
    risk_probability: riskProbability,
    warning: typeof data.warning === "string" ? data.warning : null,
    red_flags: Array.isArray(data.red_flags) ? data.red_flags : [],
    suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
    disclaimer:
      typeof data.disclaimer === "string"
        ? data.disclaimer
        : "This is an automated screening result, not proof that a job or recruiter is genuine or fraudulent.",
  };
}

/**
 * Sends a job message to the FastAPI /predict endpoint for scam screening.
 * @param {string} message
 * @returns {Promise<object>}
 */
export async function analyzeJobMessage(message) {
  const trimmed = typeof message === "string" ? message.trim() : "";

  if (!trimmed) {
    throw new Error("Please paste a job message before running the analysis.");
  }

  if (trimmed.length < 10) {
    throw new Error(
      "Message is too short. Please enter at least 10 characters for screening."
    );
  }

  if (trimmed.length > 10000) {
    throw new Error(
      "Message exceeds the 10,000-character limit. Please shorten the text."
    );
  }

  try {
    const response = await apiClient.post("/predict", { message: trimmed });
    return validateResponse(response.data);
  } catch (error) {
    if (error.response) {
      const detail = error.response.data?.detail;
      if (Array.isArray(detail) && detail.length > 0) {
        throw new Error(detail[0]?.msg || "Invalid request format.");
      }
      if (typeof detail === "string") {
        throw new Error(detail);
      }
      throw new Error(
        `Backend returned HTTP ${error.response.status}. Please try again.`
      );
    }

    if (error.code === "ECONNABORTED") {
      throw new Error(
        "The analysis request timed out. Please verify the backend server is responsive."
      );
    }

    if (error.request) {
      throw new Error(
        `Unable to reach the detection API at ${API_BASE_URL}. Make sure the FastAPI backend is running.`
      );
    }

    throw new Error(error.message || "An unexpected error occurred.");
  }
}
