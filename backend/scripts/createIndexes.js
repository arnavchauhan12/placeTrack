require("dotenv").config();

const mongoose = require("mongoose");

const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");
const Experience = require("../models/Experience");
const User = require("../models/User");

async function createIndexes() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("\nMongoDB connected successfully");

        console.log("\n================================");
        console.log("    PLACETRACK DATABASE INDEXES");
        console.log("================================\n");

        const models = [
            Company,
            PlacementDrive,
            Experience,
            User
        ];

        for (const model of models) {

            console.log(
                `\nCreating indexes for ${model.modelName}...`
            );

            await model.createIndexes();

            const indexes =
                await model.collection.indexes();

            console.table(

                indexes.map(index => ({

                    Name: index.name,

                    Fields: JSON.stringify(index.key),

                    Unique: index.unique || false,

                    Sparse: index.sparse || false

                }))

            );

            console.log(
                `${model.modelName}: ${indexes.length} indexes`
            );

        }

        console.log("\n================================");
        console.log("INDEX CREATION COMPLETED");
        console.log("No placement records were modified.");
        console.log("================================\n");

    } catch (error) {

        console.error(
            "\nIndex creation failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}

createIndexes();