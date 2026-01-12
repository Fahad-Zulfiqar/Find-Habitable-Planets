import { Router } from "express";
import { httpGetAllPlanets } from "./planets.controller.js";

const planetsRouter = Router();

planetsRouter.route("/").get(httpGetAllPlanets);

export default planetsRouter;
