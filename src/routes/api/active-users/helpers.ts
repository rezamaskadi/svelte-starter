export const deleteActiveUser = async (id: string) => {
  try {
    const response = await fetch(
      `/api/active-users?id=${encodeURIComponent(id)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();
    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete active user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete active user: ${String(error)}`);
  }
};
