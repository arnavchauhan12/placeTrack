const mongoose = require("mongoose");

const PlacementDrive = require("../models/PlacementDrive");
const Company = require("../models/Company");

const privateFields =
    "-rawStipendMin -rawStipendMax -reviewNotes -importKey";

const escapeRegex = value => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// Get placement records

const getPlacements = async (req, res) => {

    try {

        const {
            batch,
            search,
            location,
            companyType,
            minCTC,
            maxCTC,
            status,
            sort,
            page,
            limit
        } = req.query;

        const filter = {};

        // Batch filter

        if (batch) {

            const batchNumber = Number(batch);

            if (
                typeof batch !== "string" ||
                !Number.isInteger(batchNumber) ||
                batchNumber < 2000 ||
                batchNumber > 2100
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid graduation batch"
                });

            }

            filter.batch = batchNumber;

        }


        // Company search and company type filter

        const companyFilter = {};

        if (search) {

            if (
                typeof search !== "string" ||
                search.length > 150
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid search value"
                });

            }

            companyFilter.name = {
                $regex: escapeRegex(search.trim()),
                $options: "i"
            };

        }

        if (companyType) {

            if (
                typeof companyType !== "string" ||
                companyType.length > 100
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid company type"
                });

            }

            companyFilter.companyType = companyType;

        }

        if (Object.keys(companyFilter).length > 0) {

            const companies = await Company.find(
                companyFilter
            )
                .select("_id")
                .lean();

            filter.company = {
                $in: companies.map(company => company._id)
            };

        }


        // Location filter

        if (location) {

            if (
                typeof location !== "string" ||
                location.length > 150
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid location"
                });

            }

            filter.locations = {
                $regex: escapeRegex(location.trim()),
                $options: "i"
            };

        }


        // CTC filters

        const hasMinCTC =
            minCTC !== undefined && minCTC !== "";

        const hasMaxCTC =
            maxCTC !== undefined && maxCTC !== "";

        if (hasMinCTC || hasMaxCTC) {

            filter.ctcMax = {};

            if (hasMinCTC) {

                const minimum = Number(minCTC);

                if (
                    typeof minCTC !== "string" ||
                    minCTC.trim() === "" ||
                    !Number.isFinite(minimum) ||
                    minimum < 0
                ) {

                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum CTC"
                    });

                }

                filter.ctcMax.$gte = minimum;

            }

            if (hasMaxCTC) {

                const maximum = Number(maxCTC);

                if (
                    typeof maxCTC !== "string" ||
                    maxCTC.trim() === "" ||
                    !Number.isFinite(maximum) ||
                    maximum < 0
                ) {

                    return res.status(400).json({
                        success: false,
                        message: "Invalid maximum CTC"
                    });

                }

                filter.ctcMax.$lte = maximum;

            }

            if (
                hasMinCTC &&
                hasMaxCTC &&
                Number(minCTC) > Number(maxCTC)
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Minimum CTC cannot exceed maximum CTC"
                });

            }

        }


        // Status filter

        if (status) {

            const allowedStatuses = [
                "upcoming",
                "ongoing",
                "completed",
                "unknown"
            ];

            if (!allowedStatuses.includes(status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid placement status"
                });

            }

            filter.status = status;

        }


        // Sorting

        const sortOptions = new Map([

            [
                "date_new",
                { driveDate: -1, _id: -1 }
            ],

            [
                "date_old",
                { driveDate: 1, _id: 1 }
            ],

            [
                "ctc_high",
                { ctcMax: -1, _id: -1 }
            ],

            [
                "ctc_low",
                { ctcMax: 1, _id: 1 }
            ],

            [
                "stipend_high",
                { stipendMax: -1, _id: -1 }
            ]

        ]);

        if (
            sort !== undefined &&
            !sortOptions.has(sort)
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid sorting option"
            });

        }

        const sortQuery =
            sortOptions.get(sort) ||
            sortOptions.get("date_new");


        // Check whether pagination is requested

        const paginationEnabled =
            page !== undefined ||
            limit !== undefined;


        // Backward compatibility

        if (!paginationEnabled) {

            const placements = await PlacementDrive.find(
                filter
            )
                .populate("company")
                .select(privateFields)
                .sort(sortQuery)
                .lean();

            return res.status(200).json({

                success: true,

                count: placements.length,

                data: placements

            });

        }


        // Pagination validation

        const requestedPage =
            page === undefined ? "1" : page;

        const requestedLimit =
            limit === undefined ? "12" : limit;

        if (
            typeof requestedPage !== "string" ||
            !/^[1-9]\d*$/.test(requestedPage) ||
            typeof requestedLimit !== "string" ||
            !/^[1-9]\d*$/.test(requestedLimit)
        ) {

            return res.status(400).json({
                success: false,
                message: "Page and limit must be positive integers"
            });

        }

        const currentPage = Number(requestedPage);

        const recordsPerPage = Number(requestedLimit);

        if (
            !Number.isSafeInteger(currentPage) ||
            currentPage < 1 ||
            currentPage > 100000
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid page number"
            });

        }

        if (
            !Number.isSafeInteger(recordsPerPage) ||
            recordsPerPage < 1 ||
            recordsPerPage > 100
        ) {

            return res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 100"
            });

        }


        // Calculate skipped records

        const skip =
            (currentPage - 1) * recordsPerPage;


        // Fetch records and total count concurrently

        const [placements, totalRecords] =
            await Promise.all([

                PlacementDrive.find(filter)

                    .populate("company")

                    .select(privateFields)

                    .sort(sortQuery)

                    .skip(skip)

                    .limit(recordsPerPage)

                    .lean(),

                PlacementDrive.countDocuments(filter)

            ]);


        // Calculate total pages

        const totalPages = Math.ceil(
            totalRecords / recordsPerPage
        );


        // Send paginated response

        return res.status(200).json({

            success: true,

            count: placements.length,

            pagination: {

                currentPage,

                totalPages,

                totalRecords,

                limit: recordsPerPage,

                hasNextPage:
                    currentPage < totalPages,

                hasPreviousPage:
                    currentPage > 1 &&
                    totalPages > 0

            },

            data: placements

        });

    } catch (error) {

        console.error(
            "Get placements error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch placements"
        });

    }

};


// Get a single placement record

const getPlacementById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid placement ID"
            });

        }

        const placement = await PlacementDrive.findById(id)

            .populate("company")

            .select(privateFields)

            .lean();

        if (!placement) {

            return res.status(404).json({
                success: false,
                message: "Placement not found"
            });

        }

        return res.status(200).json({

            success: true,

            data: placement

        });

    } catch (error) {

        console.error(
            "Get placement error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch placement details"
        });

    }

};


// Get available graduation batches

const getBatches = async (req, res) => {

    try {

        const batches = await PlacementDrive.distinct(
            "batch"
        );

        batches.sort((a, b) => b - a);

        return res.status(200).json({

            success: true,

            count: batches.length,

            data: batches

        });

    } catch (error) {

        console.error(
            "Get batches error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch batches"
        });

    }

};


module.exports = {

    getPlacements,

    getPlacementById,

    getBatches

};