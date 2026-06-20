// Ambient module declaration to satisfy TypeScript when ExcelJS is not installed.
// This keeps the code compiling when using a dynamic import and a CSV fallback.
declare module "exceljs" {
  const ExcelJS: typeof import("exceljs");
  export default ExcelJS;
}
