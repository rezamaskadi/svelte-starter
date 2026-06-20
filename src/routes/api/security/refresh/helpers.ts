export const refresh = async () => {
  try {
    const response = await fetch("/api/security/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Login failed");
    }

    return body;
  } catch (error) {
    throw new Error(String(error));
  }
};
