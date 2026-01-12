import http from "node:http";
// import path from "node:path";
// import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import app from "./app.js";
import { loadPlanetsData } from "./models/planets.model.js";
import { loadLaunchData } from "./models/launches.model.js";
import { mongoConnect } from "./services/mongo.js";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

dotenv.config({
  path: "./src/config/.env",
});

const PORT = process.env.PORT || 5050;

const server = http.createServer(app);

async function startServer() {
  await mongoConnect();
  await loadPlanetsData();
  await loadLaunchData();

  server.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
  });
}

startServer();
