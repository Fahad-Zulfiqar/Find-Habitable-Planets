import { Schema, model } from "mongoose";

const planetSchema = new Schema({
  keplerName: {
    type: String,
    required: true,
  },
});

const planetsModel = model("Planet", planetSchema);

export default planetsModel;
