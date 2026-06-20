/**
 * Converts a path string (e.g., '/data/abc') into an array of path segments.
 *
 * @param {string} pathString - The input path string.
 * @returns {string[]} An array of path segments.
 */
function getPathSegments(pathString: string) {
  const segments = pathString.split("/").filter((segment) => segment !== "");
  return segments.map(
    (segment) => segment.charAt(0).toUpperCase() + segment.slice(1),
  );
}

export default getPathSegments;
