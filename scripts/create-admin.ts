import { ensureFirstAdmin } from "../src/server/admin-bootstrap";

async function main() {
  const result = await ensureFirstAdmin();
  if (result.reason === "missing") {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD. The password must be at least 10 characters.");
    process.exit(1);
  }
  if (result.reason === "exists") {
    console.log("That email already has an account. The password was left unchanged.");
    return;
  }
  console.log("Created the admin account.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
