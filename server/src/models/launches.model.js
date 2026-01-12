import axios from "axios";
import launchModel from "./launches.mongo.js";
import planetsModel from "./planets.mongo.js";

// const launches = new Map();

// let latestFlightNumber = 100;
let DEFAULT_FLIGHT_NUMBER = 100;
let SPACEX_LAUNCH_URL = "https://api.spacexdata.com/v4/launches/query";

// const launch = {
//   flightNumber: 100,
//   mission: "Kepler Exploration X",
//   rocket: "Explorer IS1",
//   launchDate: new Date("December 27, 2030"),
//   customers: ["ZTM", "NASA"],
//   upcoming: true,
//   success: true,
// };

// saveLaunch(launch);
// launches.set(launches.flightNumber, launch);

async function populateLaunches() {
  console.log("Download lauch data");
  const response = await axios.post(SPACEX_LAUNCH_URL, {
    query: {},
    options: {
      pagination: false,
      populate: [
        {
          path: "rocket",
          select: {
            name: 1,
          },
        },
        {
          path: "payloads",
          select: {
            customers: 1,
          },
        },
      ],
    },
  });

  if (response.status !== 200) {
    console.log("Problem downloading launch data");
    throw new Error("Launch data download failed");
  }

  const launchDocs = response.data.docs;

  for (const launchDoc of launchDocs) {
    const payloads = launchDoc["payloads"];
    const customers = payloads.flatMap((payload) => {
      return payload["customers"];
    });

    const launch = {
      flightNumber: launchDoc["flight_number"],
      mission: launchDoc["name"],
      rocket: launchDoc["rocket"]["name"],
      launchDate: launchDoc["date_local"],
      upcoming: launchDoc["upcoming"],
      success: launchDoc["success"],
      customers,
    };

    console.log(`${launch.flightNumber} ${launch.mission}`);

    await saveLaunch(launch);
  }
}

async function loadLaunchData() {
  const firstLauch = await findLaunch({
    flightNumber: 1,
    mission: "FalconSat",
    rocket: "Falcon 1",
  });

  if (firstLauch) {
    console.log("launch data already loaded");
  } else {
    await populateLaunches();
  }
}

async function findLaunch(filter) {
  return await launchModel.findOne(filter);
}

async function existsLaunchId(launchId) {
  // return launches.has(launchId);
  return await findLaunch({ flightNumber: launchId });
}

async function getLatestFlightNumber() {
  const latestFlight = await launchModel.findOne().sort("-flightNumber");

  if (!latestFlight) {
    return DEFAULT_FLIGHT_NUMBER;
  }

  return latestFlight.flightNumber;
}

async function getAllLaunches(skip, limit) {
  // return Array.from(launches.values());
  return await launchModel
    .find({}, { _id: 0, __v: 0 })
    .sort({ flightNumber: 1 })
    .skip(skip)
    .limit(limit);
}

async function saveLaunch(launch) {
  try {
    await launchModel.findOneAndUpdate(
      {
        flightNumber: launch.flightNumber,
      },
      launch,
      {
        upsert: true,
      }
    );
  } catch (err) {
    console.error(`Count not save launch ${err}`);
  }
}

async function scheduleNewLaunch(launch) {
  const planet = await planetsModel.findOne({ keplerName: launch.target });

  if (!planet) {
    throw new Error("No matching planet found");
  }
  const newFlightNumber = (await getLatestFlightNumber()) + 1;
  const newLaunch = Object.assign(launch, {
    success: true,
    upcoming: true,
    customers: ["Zero to mastery", "NASA"],
    flightNumber: newFlightNumber,
  });

  await saveLaunch(newLaunch);
}

// function addNewLaunch(launch) {
//   latestFlightNumber++;

//   return launches.set(
//     latestFlightNumber,
//     Object.assign(launch, {
//       flightNumber: latestFlightNumber,
//       customers: ["Zero to mastery", "NASA"],
//       success: true,
//       upcoming: true,
//     })
//   );
// }

async function abortLaunchById(launchId) {
  const aborted = await launchModel.updateOne(
    { flightNumber: launchId },
    { success: false, upcoming: false }
  );

  return aborted.matchedCount === 1 && aborted.acknowledged === true;

  // return aborted.ok === 1 && aborted.nModified === 1;
  // const aborted = launches.get(launchId);
  // aborted.success = false;
  // aborted.upcoming = false;
  // return aborted;
}

export {
  loadLaunchData,
  existsLaunchId,
  getAllLaunches,
  scheduleNewLaunch,
  abortLaunchById,
};
