export interface User {
  id: string;
  email: string;
  name: string;
}

export interface ScanResult {
  id: string;
  userId: string;
  timestamp: number;
  imageData: string;
  acneType: string;
  severity: string;
  confidence: number;
  recommendations: string[];
}

export const getAuthToken = () => localStorage.getItem("token");

const authHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { "Authorization": `Bearer ${token}` } : {};
};

export const login = async (email: string, password: string): Promise<User> => {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Login failed");
  }

  const data = await response.json();
  localStorage.setItem("token", data.token);
  localStorage.setItem("currentUser", JSON.stringify(data.user));
  return data.user;
};

export const signup = async (email: string, password: string, name: string): Promise<User> => {
  const response = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Signup failed");
  }

  const data = await response.json();
  localStorage.setItem("token", data.token);
  localStorage.setItem("currentUser", JSON.stringify(data.user));
  return data.user;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("currentUser");
  window.location.reload();
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
};

export const saveScanResult = async (result: Omit<ScanResult, "id" | "userId" | "timestamp">): Promise<ScanResult> => {
  const payload = {
    ...result,
    image_data: result.imageData,
  };

  const response = await fetch("/api/scans", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to save scan");
  }

  return await response.json();
};

export const getUserScans = async (): Promise<ScanResult[]> => {
  const response = await fetch("/api/scans", {
    headers: {
      ...authHeaders()
    }
  });

  if (!response.ok) {
    if (response.status === 401) {
      logout(); // Token expired or invalid
      window.location.reload();
    }
    throw new Error("Failed to fetch scans");
  }

  return await response.json();
};

export const getScanById = async (id: string): Promise<ScanResult | null> => {
  try {
    const response = await fetch(`/api/scans/${id}`, {
      headers: {
        ...authHeaders()
      }
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (err) {
    return null;
  }
};
