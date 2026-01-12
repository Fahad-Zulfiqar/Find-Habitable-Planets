import { Router } from "express";
import {
  httpGetAllLaunches,
  httpAddNewLaunch,
  httpAbortLaunch,
} from "./launches.controller.js";

const launchesRouter = Router();

launchesRouter.route("/").get(httpGetAllLaunches);
launchesRouter.route("/").post(httpAddNewLaunch);
launchesRouter.route("/:id").delete(httpAbortLaunch);

export default launchesRouter;
