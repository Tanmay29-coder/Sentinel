
const dns = require("node:dns").promises;
const ipaddr = require("ipaddr.js");

async function validatePublicUrl(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid URL");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !url.hostname ||
    url.username ||
    url.password
  ) {
    throw new Error("Only valid public HTTP/HTTPS URLs are allowed");
  }

  // Only allow standard web ports
  if (
    url.port &&
    !(
      (url.protocol === "http:" && url.port === "80") ||
      (url.protocol === "https:" && url.port === "443")
    )
  ) {
    throw new Error("Only standard HTTP/HTTPS ports are allowed");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "");

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    throw new Error("Local network destinations are not allowed");
  }

  let addresses;

  if (ipaddr.isValid(hostname)) {
    addresses = [hostname];
  } else {
    try {
      addresses = (
        await dns.lookup(hostname, { all: true, verbatim: true })
      ).map((entry) => entry.address);
    } catch {
      throw new Error("Hostname could not be resolved");
    }
  }

  if (addresses.length === 0) {
    throw new Error("Hostname has no valid IP addresses");
  }

  for (const address of addresses) {
    const parsed = ipaddr.parse(address);

    if (parsed.range() !== "unicast") {
      throw new Error("Private or non-public destinations are not allowed");
    }
  }

  return url;
}

module.exports = validatePublicUrl;
