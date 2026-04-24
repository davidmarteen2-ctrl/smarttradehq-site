const https = require("https");

const fetchURL = (url) =>
  new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error("Invalid JSON")); }
      });
    }).on("error", reject);
  });

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  const { action, session, id } = event.queryStringParameters || {};

  try {
    let data;
    if (action === "login") {
      const email = encodeURIComponent(process.env.MFB_EMAIL);
      const pass  = encodeURIComponent(process.env.MFB_PASSWORD);
      data = await fetchURL(`https://www.myfxbook.com/api/login.json?email=${email}&password=${pass}`);
    } else if (action === "accounts" && session) {
      data = await fetchURL(`https://www.myfxbook.com/api/get-my-accounts.json?session=${session}`);
    } else if (action === "open" && session && id) {
      data = await fetchURL(`https://www.myfxbook.com/api/get-open-trades.json?session=${session}&id=${id}`);
    } else if (action === "history" && session && id) {
      data = await fetchURL(`https://www.myfxbook.com/api/get-history.json?session=${session}&id=${id}`);
    } else {
      return { statusCode: 400, headers, body: JSON.stringify({ error: true, message: "Invalid action" }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: true, message: err.message }) };
  }
};
