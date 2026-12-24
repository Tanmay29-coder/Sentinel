
const validatePublicUrl = require("../utils/url-security");

async function checkWebsite(value) {
  const startTime = Date.now();
  let timeout;

  try {
    // Validate the URL before making a request
    const url = await validatePublicUrl(value);

    const controller = new AbortController();

    timeout = setTimeout(() => {
      controller.abort();
    }, 10000);

    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      redirect: "error"
    });

    return {
      success: response.status >= 200 && response.status < 400,
      statusCode: response.status,
      responseTime: Date.now() - startTime,
      checkedAt: new Date()
    };
  } catch (error) {
    return {
      success: false,
      statusCode: null,
      responseTime: Date.now() - startTime,
      error: error.name === "AbortError"
        ? "Request timed out"
        : error.message,
      checkedAt: new Date()
    };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = checkWebsite;
