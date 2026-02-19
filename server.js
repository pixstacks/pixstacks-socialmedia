require('dotenv').config();
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const cron = require("node-cron");

const hostname = process.env.HOSTNAME || 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev: false });
const handle = app.getRequestHandler();
let { scheduleCron, checkTokens } = require("./src/app/api/common.js");
const dbConnect = require('./src/lib/db.js');

app.prepare()
  .then(async () => {
    await dbConnect();
    console.log("DB connected on server start");

    createServer(async (req, res) => {
      // Global CORS headers
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }
      try {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.log(err)
        res.statusCode = 500;
        console.error(err);
        res.end("Internal Server Error");
      }
    })
      .once("error", (err) => {
        console.error("Server error:", err);
      })
      .listen(port, () => {
        console.log(`Server started on http://${hostname}:${port}`);
      });
  })
  .catch((err) => {
    console.error("Server failed to start:", err);
  });

cron.schedule("*/10 * * * * *", async () => {
  console.log("scheduleCron executed at:", new Date().toLocaleTimeString());
  try {
    await scheduleCron();
  } catch (error) {
    console.error("Error in scheduleCron:", error);
  }
});
// // Run checkTokens every 6 hours
// const jobCheckTokens = cron.schedule("0 */6 * * *", async () => {
//   console.log("checkTokens executed at:", new Date().toLocaleTimeString());
//   try {
//     await checkTokens();
//   } catch (error) {
//     console.error("Error in checkTokens:", error);
//   }
// });
