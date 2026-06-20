export const getAdministrativeAreas = async ({
  parent_id,
}: {
  parent_id: string;
}) => {
  try {
    const response = await fetch(
      `/api/administrative-area?parent_id=${encodeURIComponent(parent_id)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to get administrative areas: ${String(error)}`);
  }
};
