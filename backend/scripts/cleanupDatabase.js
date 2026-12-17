require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");
const Experience = require("../models/Experience");
const User = require("../models/User");

const TEST_COMPANIES = [
    {
        id: "6b22eca60c384d65f5967ea2",
        name: "PlaceTrack Demo Technologies"
    },
    {
        id: "6b224407e76a57bf92254c29",
        name: "PlaceTrack Test Company"
    }
];

const TEST_EXPERIENCE = {
    id: "6b2242bce76a57bf92254c22",
    studentName: "Test Student"
};

const execute = process.argv.includes("--execute");

async function getCounts() {

    const [
        companies,
        placements,
        importedPlacements,
        experiences,
        admins,
        reviewRecords
    ] = await Promise.all([

        Company.countDocuments(),

        PlacementDrive.countDocuments(),

        PlacementDrive.countDocuments({
            source: "batch2027.xlsx"
        }),

        Experience.countDocuments(),

        User.countDocuments({
            role: "admin"
        }),

        PlacementDrive.countDocuments({
            needsReview: true
        })

    ]);

    return {
        companies,
        placements,
        importedPlacements,
        experiences,
        admins,
        reviewRecords
    };
}

async function cleanupDatabase() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("\nMongoDB connected successfully");

        console.log("\n================================");
        console.log("   PLACETRACK DATABASE CLEANUP");
        console.log("================================");

        console.log(
            "\nMode:",
            execute ? "EXECUTE" : "PREVIEW"
        );

        const before = await getCounts();

        console.log("\nBEFORE CLEANUP\n");

        console.table(before);

        if (before.importedPlacements !== 254) {

            throw new Error(
                "Expected 254 imported placements. Cleanup aborted."
            );

        }

        const companiesToDelete = [];

        for (const target of TEST_COMPANIES) {

            const company = await Company.findById(
                target.id
            ).lean();

            if (!company) {

                console.log(
                    "Company already absent:",
                    target.name
                );

                continue;
            }

            if (company.name !== target.name) {

                throw new Error(
                    `Company name mismatch: ${target.id}`
                );

            }

            const linkedPlacements =
                await PlacementDrive.countDocuments({
                    company: company._id
                });

            if (linkedPlacements > 0) {

                throw new Error(
                    `${company.name} has linked placements.`
                );

            }

            companiesToDelete.push(company);

        }

        const experienceToDelete =
            await Experience.findById(
                TEST_EXPERIENCE.id
            )
                .select("+studentEmail")
                .lean();

        if (
            experienceToDelete &&
            experienceToDelete.studentName !==
                TEST_EXPERIENCE.studentName
        ) {

            throw new Error(
                "Experience name mismatch. Cleanup aborted."
            );

        }

        console.log("\nCOMPANIES SELECTED FOR DELETION\n");

        console.table(

            companiesToDelete.map(company => ({
                ID: company._id.toString(),
                Name: company.name
            }))

        );

        console.log("\nEXPERIENCE SELECTED FOR DELETION\n");

        if (experienceToDelete) {

            console.table([{
                ID: experienceToDelete._id.toString(),
                Student: experienceToDelete.studentName,
                Status: experienceToDelete.approvalStatus
            }]);

        } else {

            console.log("Test experience already absent.");

        }

        if (!execute) {

            console.log("\n================================");
            console.log("PREVIEW COMPLETED");
            console.log("No records were deleted.");
            console.log("================================");

            console.log(
                "\nRun with --execute to perform cleanup."
            );

            return;

        }

        if (
            companiesToDelete.length === 0 &&
            !experienceToDelete
        ) {

            console.log("\nNothing to delete.");

            return;

        }

        // Back up the selected records

        const backupDirectory = path.join(
            __dirname,
            "../backups"
        );

        fs.mkdirSync(backupDirectory, {
            recursive: true
        });

        const timestamp = new Date()
            .toISOString()
            .replace(/[:.]/g, "-");

        const backupPath = path.join(
            backupDirectory,
            `cleanup-${timestamp}.json`
        );

        const backup = {

            createdAt: new Date(),

            database: mongoose.connection.name,

            countsBeforeCleanup: before,

            companies: companiesToDelete,

            experiences: experienceToDelete
                ? [experienceToDelete]
                : []

        };

        fs.writeFileSync(
            backupPath,
            JSON.stringify(backup, null, 2),
            {
                encoding: "utf8",
                flag: "wx"
            }
        );

        console.log("\nBackup created successfully:");

        console.log(backupPath);

        // Perform deletions in a transaction

        const session = await mongoose.startSession();

        let deletedCompanies = 0;
        let deletedExperiences = 0;

        try {

            await session.withTransaction(async () => {

                deletedCompanies = 0;
                deletedExperiences = 0;

                if (experienceToDelete) {

                    const result = await Experience.deleteOne(
                        {
                            _id: experienceToDelete._id,
                            studentName:
                                TEST_EXPERIENCE.studentName
                        },
                        { session }
                    );

                    if (result.deletedCount !== 1) {
                        throw new Error(
                            "Test experience changed during cleanup."
                        );
                    }

                    deletedExperiences = result.deletedCount;

                }

                for (const company of companiesToDelete) {

                    const linkedPlacements =
                        await PlacementDrive.countDocuments({
                            company: company._id
                        }).session(session);

                    if (linkedPlacements > 0) {

                        throw new Error(
                            `${company.name} has linked placements.`
                        );

                    }

                    const result = await Company.deleteOne(
                        {
                            _id: company._id,
                            name: company.name
                        },
                        { session }
                    );

                    if (result.deletedCount !== 1) {
                        throw new Error(
                            "Company changed during cleanup."
                        );
                    }

                    deletedCompanies += result.deletedCount;

                }

                const importedCount =
                    await PlacementDrive.countDocuments({
                        source: "batch2027.xlsx"
                    }).session(session);

                if (importedCount !== 254) {

                    throw new Error(
                        "Imported placement count changed."
                    );

                }

            });

        } finally {

            await session.endSession();

        }

        console.log("\nDELETION SUMMARY\n");

        console.table({
            DeletedCompanies: deletedCompanies,
            DeletedExperiences: deletedExperiences,
            DeletedPlacements: 0,
            DeletedAdmins: 0
        });

        const after = await getCounts();

        console.log("\nAFTER CLEANUP\n");

        console.table(after);

        if (
            after.placements !== before.placements ||
            after.importedPlacements !==
                before.importedPlacements ||
            after.admins !== before.admins ||
            after.reviewRecords !== before.reviewRecords
        ) {

            throw new Error(
                "Unexpected database count change. Inspect the audit."
            );

        }

        console.log("\n================================");
        console.log("CLEANUP COMPLETED SUCCESSFULLY");
        console.log("All imported placements preserved.");
        console.log("================================\n");

    } catch (error) {

        console.error("\nCleanup failed:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}

cleanupDatabase();