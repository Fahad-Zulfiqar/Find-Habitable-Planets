import { after, before, describe, test } from "node:test";
import { deepStrictEqual } from "node:assert";
import request from "supertest";
import app from "../../app.js";
import { mongoConnect, mongoDisconnet } from "../../services/mongo.js";
import { loadPlanetsData } from "../../models/planets.model.js";

describe("Launch API.", () => {
  before(async () => {
    await mongoConnect();
    await loadPlanetsData();
  });

  after(async () => {
    await mongoDisconnet();
  });

  describe("Test GET /launches", () => {
    test("It should respond with 200 success", async () => {
      const response = await request(app)
        .get("/v1/launches")
        .expect("Content-Type", /json/)
        .expect(200);
      // expect(response.statusCode).toBe(200);
    });
  });

  describe("Test POST /launches", () => {
    const completeLaunchData = {
      mission: "NCC155",
      rocket: "NC IS1",
      target: "Kepler-62 f",
      launchDate: "January 4, 2025",
    };

    const launchDataWithOutDate = {
      mission: "NCC155",
      rocket: "NC IS1",
      target: "Kepler-62 f",
    };

    const launchDataWithInvalidDate = {
      mission: "NCC155",
      rocket: "NC IS1",
      target: "Kepler-62 f",
      launchDate: "zoot",
    };

    test("It should respond with 201 created", async () => {
      const response = await request(app)
        .post("/v1/launches")
        .send(completeLaunchData)
        .expect("Content-Type", /json/)
        .expect(201);

      const requestDate = new Date(completeLaunchData.launchDate).valueOf();
      const responseDate = new Date(response.body.launchDate).valueOf();

      // expect(responseDate).toBe(requestDate);
      deepStrictEqual(responseDate, requestDate);
      // expect(response.body).toMatchObject(launchDataWithOutDate);
      const { mission, rocket, target } = response.body;
      deepStrictEqual({ mission, rocket, target }, launchDataWithOutDate);
    });

    test("It should catch missing required properties", async () => {
      const response = await request(app)
        .post("/v1/launches")
        .send(launchDataWithOutDate)
        .expect("Content-Type", /json/)
        .expect(400);

      // expect(response.body).toStrictEqual({
      //   error: "Missing launch property",
      // });

      deepStrictEqual(response.body, {
        error: "Missing launch property",
      });
    });

    test("It should catch invalid dates", async () => {
      const response = await request(app)
        .post("/v1/launches")
        .send(launchDataWithInvalidDate)
        .expect("Content-Type", /json/)
        .expect(400);

      // expect(response.body).toStrictEqual({
      //   error: "Invalid launch date",
      // });

      deepStrictEqual(response.body, {
        error: "Invalid launch date",
      });
    });
  });
});
