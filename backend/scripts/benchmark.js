require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const { performance } = require("perf_hooks");

const PlacementDrive = require("../models/PlacementDrive");

const BASE_URL = "http://localhost:5000/api";

const ITERATIONS = 15;
const WARMUP_REQUESTS = 2;

const tests = [

    {
        name: "All Placements",
        endpoint: "/placements"
    },

    {
        name: "Paginated Placements",
        endpoint: "/placements?page=1&limit=12"
    },

    {
        name: "Second Page",
        endpoint: "/placements?page=2&limit=12"
    },

    {
        name: "Batch Filter",
        endpoint: "/placements?batch=2027&page=1&limit=12"
    },

    {
        name: "Highest CTC",
        endpoint: "/placements?sort=ctc_high&page=1&limit=12"
    },

    {
        name: "Company Search",
        endpoint: "/placements?search=Meesho&page=1&limit=12"
    },

    {
        name: "CTC Filter",
        endpoint: "/placements?minCTC=10&page=1&limit=12"
    },

    {
        name: "Companies",
        endpoint: "/companies"
    },

    {
        name: "Analytics",
        endpoint: "/analytics?batch=2027"
    },

    {
        name: "Experiences",
        endpoint: "/experiences"
    }

];


// Round numeric results

function round(value) {

    return Number(value.toFixed(2));

}


// Calculate percentile

function percentile(values, p) {

    const sorted = [...values].sort((a, b) => a - b);

    const index = Math.ceil(
        (p / 100) * sorted.length
    ) - 1;

    return sorted[Math.max(0, index)];

}


// Execute a single API request

async function measureRequest(endpoint) {

    const start = performance.now();

    const response = await fetch(
        `${BASE_URL}${endpoint}`,
        {
            signal: AbortSignal.timeout(15000)
        }
    );

    const body = await response.text();

    const duration = performance.now() - start;

    if (!response.ok) {

        throw new Error(
            `HTTP ${response.status}: ${body.slice(0, 150)}`
        );

    }

    const result = JSON.parse(body);

    return {

        duration,

        bytes: Buffer.byteLength(body, "utf8"),

        records: Array.isArray(result.data)
            ? result.data.length
            : null

    };

}


// Benchmark an API endpoint

async function benchmarkEndpoint(test) {

    console.log(`\nTesting: ${test.name}`);

    // Warm-up requests

    for (let i = 0; i < WARMUP_REQUESTS; i++) {

        await measureRequest(test.endpoint);

    }

    const durations = [];
    const sizes = [];

    let records = null;
    let failures = 0;

    // Measured requests

    for (let i = 0; i < ITERATIONS; i++) {

        try {

            const result = await measureRequest(
                test.endpoint
            );

            durations.push(result.duration);

            sizes.push(result.bytes);

            records = result.records;

        } catch (error) {

            failures++;

            console.error(
                `Request ${i + 1} failed:`,
                error.message
            );

        }

    }

    if (durations.length === 0) {

        throw new Error(
            `All requests failed for ${test.name}`
        );

    }

    const average =
        durations.reduce((sum, value) => sum + value, 0)
        / durations.length;

    const averageBytes =
        sizes.reduce((sum, value) => sum + value, 0)
        / sizes.length;

    const result = {

        Endpoint: test.name,

        Requests: ITERATIONS,

        SuccessRate:
            round(
                durations.length / ITERATIONS * 100
            ),

        AverageMs: round(average),

        MinMs: round(Math.min(...durations)),

        MaxMs: round(Math.max(...durations)),

        MedianMs: round(percentile(durations, 50)),

        P95Ms: round(percentile(durations, 95)),

        ResponseBytes: Math.round(averageBytes),

        ResponseKB: round(averageBytes / 1024),

        Records: records,

        Failures: failures

    };

    console.log(
        `Average: ${result.AverageMs} ms`
    );

    console.log(
        `Response size: ${result.ResponseKB} KB`
    );

    return result;

}


// Extract query execution stages

function getQueryStages(plan, stages = []) {

    if (!plan || typeof plan !== "object") {

        return stages;

    }

    if (plan.stage) {

        stages.push(plan.stage);

    }

    for (const value of Object.values(plan)) {

        if (value && typeof value === "object") {

            getQueryStages(value, stages);

        }

    }

    return stages;

}


// Extract indexes used by MongoDB

function getIndexNames(plan, indexes = []) {

    if (!plan || typeof plan !== "object") {

        return indexes;

    }

    if (plan.indexName) {

        indexes.push(plan.indexName);

    }

    for (const value of Object.values(plan)) {

        if (value && typeof value === "object") {

            getIndexNames(value, indexes);

        }

    }

    return [...new Set(indexes)];

}


// Benchmark MongoDB query

async function explainQuery(name, query) {

    const explanation = await query.explain(
        "executionStats"
    );

    const stats = explanation.executionStats;

    const plan =
        explanation.queryPlanner.winningPlan;

    const stages = getQueryStages(plan);

    const indexes = getIndexNames(plan);

    return {

        Query: name,

        Returned: stats.nReturned,

        DocumentsExamined: stats.totalDocsExamined,

        KeysExamined: stats.totalKeysExamined,

        ExecutionMs: stats.executionTimeMillis,

        IndexUsed:
            indexes.length > 0
                ? indexes.join(", ")
                : "None reported",

        CollectionScan:
            stages.includes("COLLSCAN"),

        BlockingSort:
            stages.includes("SORT")

    };

}


// Benchmark database queries

async function benchmarkDatabase() {

    await mongoose.connect(process.env.MONGO_URI);

    console.log("\nMongoDB connected successfully");

    const results = [];

    results.push(

        await explainQuery(

            "All Placements",

            PlacementDrive.find({})
                .sort({
                    driveDate: -1,
                    _id: -1
                })

        )

    );

    results.push(

        await explainQuery(

            "First Page",

            PlacementDrive.find({})
                .sort({
                    driveDate: -1,
                    _id: -1
                })
                .limit(12)

        )

    );

    results.push(

        await explainQuery(

            "Second Page",

            PlacementDrive.find({})
                .sort({
                    driveDate: -1,
                    _id: -1
                })
                .skip(12)
                .limit(12)

        )

    );

    results.push(

        await explainQuery(

            "Batch Filter",

            PlacementDrive.find({
                batch: 2027
            })
                .sort({
                    driveDate: -1,
                    _id: -1
                })
                .limit(12)

        )

    );

    results.push(

        await explainQuery(

            "Highest CTC",

            PlacementDrive.find({})
                .sort({
                    ctcMax: -1,
                    _id: -1
                })
                .limit(12)

        )

    );

    results.push(

        await explainQuery(

            "Completed Placements",

            PlacementDrive.find({
                status: "completed"
            })
                .sort({
                    driveDate: -1,
                    _id: -1
                })
                .limit(12)

        )

    );

    results.push(

        await explainQuery(

            "Review Records",

            PlacementDrive.find({
                needsReview: true
            })

        )

    );

    return results;

}


// Main benchmark function

async function runBenchmark() {

    try {

        console.log("\n================================");
        console.log("   PLACETRACK PERFORMANCE TEST");
        console.log("================================");

        console.log(
            `Requests per endpoint: ${ITERATIONS}`
        );

        console.log(
            `Warm-up requests: ${WARMUP_REQUESTS}`
        );

        const apiResults = [];

        for (const test of tests) {

            const result = await benchmarkEndpoint(test);

            apiResults.push(result);

        }

        console.log("\n================================");
        console.log("       API BENCHMARK RESULTS");
        console.log("================================\n");

        console.table(apiResults);


        // Compare full and paginated responses

        const full = apiResults.find(
            item => item.Endpoint === "All Placements"
        );

        const paginated = apiResults.find(
            item => item.Endpoint === "Paginated Placements"
        );

        const sizeReduction = round(

            (
                (full.ResponseBytes - paginated.ResponseBytes)
                / full.ResponseBytes
            ) * 100

        );

        const latencyReduction = round(

            (
                (full.AverageMs - paginated.AverageMs)
                / full.AverageMs
            ) * 100

        );

        const recordReduction =
            full.Records > 0
                ? round(
                    (
                        (full.Records - paginated.Records)
                        / full.Records
                    ) * 100
                )
                : null;

        const comparison = {

            FullResponseKB: full.ResponseKB,

            PaginatedResponseKB: paginated.ResponseKB,

            ResponseSizeReductionPercent: sizeReduction,

            FullAverageMs: full.AverageMs,

            PaginatedAverageMs: paginated.AverageMs,

            LatencyReductionPercent: latencyReduction,

            FullRecords: full.Records,

            PaginatedRecords: paginated.Records,

            RecordReductionPercent: recordReduction

        };

        console.log("\n================================");
        console.log("      PAGINATION COMPARISON");
        console.log("================================\n");

        console.table(comparison);


        // Database benchmark

        console.log("\n================================");
        console.log("      MONGODB QUERY ANALYSIS");
        console.log("================================\n");

        const databaseResults =
            await benchmarkDatabase();

        console.table(databaseResults);


        // Save benchmark report

        const report = {

            generatedAt: new Date().toISOString(),

            nodeVersion: process.version,

            iterations: ITERATIONS,

            warmupRequests: WARMUP_REQUESTS,

            apiResults,

            comparison,

            databaseResults

        };

        const reportDirectory = path.join(
            __dirname,
            "../reports"
        );

        fs.mkdirSync(reportDirectory, {
            recursive: true
        });

        const timestamp = new Date()
            .toISOString()
            .replace(/[:.]/g, "-");

        const reportPath = path.join(
            reportDirectory,
            `benchmark-${timestamp}.json`
        );

        fs.writeFileSync(
            reportPath,
            JSON.stringify(report, null, 2)
        );

        console.log("\nReport saved to:");

        console.log(reportPath);

        console.log("\n================================");
        console.log("BENCHMARK COMPLETED SUCCESSFULLY");
        console.log("No placement records were modified.");
        console.log("================================\n");

    } catch (error) {

        console.error(
            "\nBenchmark failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}

runBenchmark();