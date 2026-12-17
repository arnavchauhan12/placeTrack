require("dotenv").config();

const mongoose = require("mongoose");
const ExcelJS = require("exceljs");
const path = require("path");
const crypto = require("crypto");

const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");

const BATCH = 2027;

function cleanText(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value).trim();
}

function cleanNumber(value) {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}

function cleanDate(value) {
    if (!value) return null;

    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === "number") {
        return new Date(
            Date.UTC(1899, 11, 30) + value * 86400000
        );
    }

    const date = new Date(value);

    return isNaN(date.getTime()) ? null : date;
}

function getValue(row, column) {
    const value = row.getCell(column).value;

    if (value && typeof value === "object" &&
        "result" in value) {
        return value.result;
    }

    return value;
}

async function importExcel() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully");

        const workbook = new ExcelJS.Workbook();

        const filePath = path.join(
            __dirname,
            "../data/batch2027.xlsx"
        );

        await workbook.xlsx.readFile(filePath);

        console.log("Excel file loaded successfully");

        const dataSheet = workbook.worksheets.find(
            sheet => sheet.name.trim() === "Data"
        );

        const typeSheet = workbook.worksheets.find(
            sheet => sheet.name.trim() === "Company Type"
        );

        if (!dataSheet || !typeSheet) {
            throw new Error("Required worksheets not found");
        }

        const companyTypes = new Map();

        typeSheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return;

            const name = cleanText(getValue(row, 1));
            const type = cleanText(getValue(row, 2));

            if (name && type) {
                companyTypes.set(name.toLowerCase(), type);
            }
        });

        console.log("Company classifications loaded");

        let inserted = 0;
        let existing = 0;
        let skipped = 0;
        let flagged = 0;

        for (let i = 2; i <= dataSheet.rowCount; i++) {

            const row = dataSheet.getRow(i);

            const companyName = cleanText(getValue(row, 1));

            if (!companyName) {
                skipped++;
                continue;
            }

            const driveDate = cleanDate(getValue(row, 2));

            const jobRole =
                cleanText(getValue(row, 3)) || "Not available";

            const location = cleanText(getValue(row, 4));

            const ctcMin = cleanNumber(getValue(row, 5));
            const ctcMax = cleanNumber(getValue(row, 6));

            const rawStipendMin = cleanNumber(getValue(row, 7));
            const rawStipendMax = cleanNumber(getValue(row, 8));

            const reviewNotes = [];

            if (!driveDate) {
                reviewNotes.push("Missing or invalid drive date");
            }

            if (ctcMin === null || ctcMax === null) {
                reviewNotes.push("Incomplete CTC information");
            }

            if (ctcMin !== null && ctcMax !== null &&
                ctcMin > ctcMax) {
                reviewNotes.push("Invalid CTC range");
            }

            if (rawStipendMin !== null ||
                rawStipendMax !== null) {
                reviewNotes.push("Verify stipend amount and units");
            }

            const companyType =
                companyTypes.get(companyName.toLowerCase()) ||
                "Unknown";

            const company = await Company.findOneAndUpdate(
                { name: companyName },
                {
                    $setOnInsert: {
                        name: companyName,
                        companyType: companyType
                    }
                },
                {
                    upsert: true,
                    new: true
                }
            );

            const importKey = crypto
                .createHash("sha256")
                .update(JSON.stringify([
                    BATCH,
                    companyName.toLowerCase(),
                    driveDate,
                    jobRole,
                    location,
                    ctcMin,
                    ctcMax,
                    rawStipendMin,
                    rawStipendMax
                ]))
                .digest("hex");

            const result = await PlacementDrive.updateOne(
                { importKey },
                {
                    $setOnInsert: {
                        importKey,
                        company: company._id,
                        batch: BATCH,
                        driveDate,
                        jobRole,
                        locations: location ? [location] : [],
                        ctcMin,
                        ctcMax,
                        stipendMin: null,
                        stipendMax: null,
                        rawStipendMin,
                        rawStipendMax,
                        numberOfRounds: null,
                        roundDetails: [],
                        source: "batch2027.xlsx",
                        needsReview: reviewNotes.length > 0,
                        reviewNotes,
                        status: driveDate
                            ? "completed"
                            : "unknown"
                    }
                },
                { upsert: true }
            );

            if (result.upsertedCount > 0) {
                inserted++;

                if (reviewNotes.length > 0) {
                    flagged++;
                }

                console.log(`Imported: ${companyName}`);
            } else {
                existing++;
            }
        }

        console.log("\n========== IMPORT SUMMARY ==========");

        console.log("New placement records:", inserted);
        console.log("Existing records:", existing);
        console.log("Skipped rows:", skipped);
        console.log("New records requiring review:", flagged);

        console.log(
            "Total companies:",
            await Company.countDocuments()
        );

        console.log(
            "Total Batch 2027 drives:",
            await PlacementDrive.countDocuments({ batch: BATCH })
        );

        console.log("====================================");

    } catch (error) {
        console.error("Import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

importExcel();