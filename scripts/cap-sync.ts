import { execSync } from "child_process";

const url = process.env.CAP_SERVER_URL;
if (process.env.CAP_RELEASE === "true" && !url?.startsWith("https://")) {
  console.error("CAP_RELEASE requires an https CAP_SERVER_URL");
  process.exit(1);
}
execSync("npx cap sync", { stdio: "inherit", env: process.env });
