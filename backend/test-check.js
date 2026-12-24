
const checkWebsite = require("./src/services/monitor-check.service");

async function main() {
  const result = await checkWebsite("https://example.com");

  console.log("Website check result:");
  console.log(result);
}

main().catch((error) => {
  console.error("Test failed:", error.message);
});
