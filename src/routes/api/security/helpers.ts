export const login = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  try {
    const response = await fetch("/api/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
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
