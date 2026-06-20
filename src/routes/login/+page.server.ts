// src/routes/login/+page.server.js
import { COOKIES_SESSION } from "$lib/constants";
import { redirect } from "@sveltejs/kit";

export const load = ({ cookies }) => {
  // Check if the session cookie exists
  const sessionCookie = cookies.get(COOKIES_SESSION); // Use the name of your session cookie

  // If a session cookie is found, redirect the user
  if (sessionCookie) {
    throw redirect(303, "/dashboard"); // or '/dashboard'
  }

  // If no session cookie is found, the page will load normally
  return {};
};
