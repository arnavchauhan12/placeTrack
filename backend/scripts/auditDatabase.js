require("dotenv").config();

const mongoose = require("mongoose");

const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");
const Experience = require("../models/Experience");
const User = require("../models/User");

async function auditDatabase() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("\nMongoDB connected successfully");

        console.log("\n================================");
        console.log("    PLACETRACK DATABASE AUDIT");
        console.log("================================\n");

        const [
            totalCompanies,
            totalPlacements,
            totalExperiences,
            totalAdmins,
            importedPlacements,
            manualPlacements,
            reviewRecords,
            pendingExperiences,
            approvedExperiences,
            rejectedExperiences
        ] = await Promise.all([

            Company.countDocuments(),

            PlacementDrive.countDocuments(),

            Experience.countDocuments(),

            User.countDocuments({ role: "admin" }),

            PlacementDrive.countDocuments({
                source: "batch2027.xlsx"
            }),

            PlacementDrive.countDocuments({
                source: "manual"
            }),

            PlacementDrive.countDocuments({
                needsReview: true
            }),

            Experience.countDocuments({
                approvalStatus: "pending"
            }),

            Experience.countDocuments({
                approvalStatus: "approved"
            }),

            Experience.countDocuments({
                approvalStatus: "rejected"
            })

        ]);

        console.log("DATABASE SUMMARY\n");

        console.table({
            Companies: totalCompanies,
            Placements: totalPlacements,
            ImportedPlacements: importedPlacements,
            ManualPlacements: manualPlacements,
            Experiences: totalExperiences,
            PendingExperiences: pendingExperiences,
            ApprovedExperiences: approvedExperiences,
            RejectedExperiences: rejectedExperiences,
            Admins: totalAdmins,
            ReviewRecords: reviewRecords
        });


        // Identify possible test companies

        const testCompanies = await Company.find({
            name: /test|demo|dummy|sample/i
        }).lean();

        console.log("\n================================");
        console.log("POSSIBLE TEST COMPANIES");
        console.log("================================\n");

        if (testCompanies.length === 0) {

            console.log("No possible test companies found.");

        } else {

            const companyRows = await Promise.all(

                testCompanies.map(async company => ({

                    ID: company._id.toString(),

                    Name: company.name,

                    Type: company.companyType,

                    Placements: await PlacementDrive.countDocuments({
                        company: company._id
                    })

                }))

            );

            console.table(companyRows);

        }


        // Identify manually added placement records

        const manualRecords = await PlacementDrive.find({
            source: "manual"
        })
            .populate("company", "name")
            .lean();

        console.log("\n================================");
        console.log("MANUAL PLACEMENT RECORDS");
        console.log("================================\n");

        if (manualRecords.length === 0) {

            console.log("No manual placements found.");

        } else {

            console.table(

                manualRecords.map(record => ({

                    ID: record._id.toString(),

                    Company: record.company?.name || "Unknown",

                    Role: record.jobRole,

                    Batch: record.batch,

                    CTC: record.ctcMax,

                    Status: record.status

                }))

            );

        }


        // Identify possible test experiences

        const testExperiences = await Experience.find({

            $or: [

                {
                    studentName: /test|demo|dummy|sample/i
                },

                {
                    studentEmail: /@example\.com$/i
                }

            ]

        })
            .populate({
                path: "placementDrive",
                populate: {
                    path: "company",
                    select: "name"
                }
            })
            .lean();

        console.log("\n================================");
        console.log("POSSIBLE TEST EXPERIENCES");
        console.log("================================\n");

        if (testExperiences.length === 0) {

            console.log("No possible test experiences found.");

        } else {

            console.table(

                testExperiences.map(experience => ({

                    ID: experience._id.toString(),

                    Student: experience.studentName,

                    Company:
                        experience.placementDrive?.company?.name ||
                        "Unknown",

                    Status: experience.approvalStatus

                }))

            );

        }


        // Display records requiring verification

        const flaggedRecords = await PlacementDrive.find({
            needsReview: true
        })
            .populate("company", "name")
            .lean();

        console.log("\n================================");
        console.log("RECORDS REQUIRING REVIEW");
        console.log("================================\n");

        if (flaggedRecords.length === 0) {

            console.log("No records require review.");

        } else {

            console.table(

                flaggedRecords.map(record => ({

                    ID: record._id.toString(),

                    Company: record.company?.name || "Unknown",

                    CTCMin: record.ctcMin,

                    CTCMax: record.ctcMax,

                    RawStipendMin: record.rawStipendMin,

                    RawStipendMax: record.rawStipendMax,

                    Issues: record.reviewNotes?.join("; ")

                }))

            );

        }


        // Check for placements with missing companies

        const allPlacements = await PlacementDrive.find()
            .select("company jobRole source")
            .populate("company", "name")
            .lean();

        const orphanPlacements = allPlacements.filter(
            record => !record.company
        );

        console.log("\n================================");
        console.log("DATABASE INTEGRITY CHECK");
        console.log("================================\n");

        console.log(
            "Placements with missing companies:",
            orphanPlacements.length
        );

        if (orphanPlacements.length > 0) {

            console.table(

                orphanPlacements.map(record => ({

                    ID: record._id.toString(),

                    Role: record.jobRole,

                    Source: record.source

                }))

            );

        }

        const allExperiences = await Experience.find()
            .select("placementDrive")
            .populate("placementDrive", "_id")
            .lean();

        const orphanExperiences = allExperiences.filter(
            experience => !experience.placementDrive
        );

        console.log(
            "Experiences with missing placements:",
            orphanExperiences.length
        );

        if (orphanExperiences.length > 0) {

            console.table(
                orphanExperiences.map(experience => ({
                    ID: experience._id.toString()
                }))
            );

        }

        console.log("\n================================");
        console.log("AUDIT COMPLETED SUCCESSFULLY");
        console.log("No database records were modified.");
        console.log("================================\n");

    } catch (error) {

        console.error("Audit failed:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}

auditDatabase();