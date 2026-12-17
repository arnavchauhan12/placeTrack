const PlacementDrive = require("../models/PlacementDrive");

const getAnalytics = async (req, res) => {

    try {

        const filter = {};

        if (req.query.batch) {

            const batch = Number(req.query.batch);

            if (!Number.isInteger(batch) || batch < 2000 || batch > 2100) {
                return res.status(400).json({
                    message: "Invalid batch"
                });
            }

            filter.batch = batch;

        }

        const placements = await PlacementDrive
            .find(filter)
            .populate("company", "name companyType")
            .lean();

        const companies = new Map();
        const companyPackages = new Map();
        const monthlyCounts = {};
        const locationCounts = {};
        const companyTypeCounts = {};

        const packageValues = [];

        const distribution = [
            { range: "Below 5 LPA", count: 0 },
            { range: "5–10 LPA", count: 0 },
            { range: "10–15 LPA", count: 0 },
            { range: "15–20 LPA", count: 0 },
            { range: "20–30 LPA", count: 0 },
            { range: "30+ LPA", count: 0 }
        ];

        for (const placement of placements) {

            const company = placement.company;

            // Unique companies

            if (company) {
                companies.set(
                    String(company._id),
                    company
                );
            }

            // CTC analytics

            const ctc = placement.ctcMax;

            if (Number.isFinite(ctc) && ctc > 0) {

                packageValues.push(ctc);

                if (ctc < 5) {
                    distribution[0].count++;
                } else if (ctc < 10) {
                    distribution[1].count++;
                } else if (ctc < 15) {
                    distribution[2].count++;
                } else if (ctc < 20) {
                    distribution[3].count++;
                } else if (ctc < 30) {
                    distribution[4].count++;
                } else {
                    distribution[5].count++;
                }

                if (company) {

                    const id = String(company._id);
                    const existing = companyPackages.get(id);

                    if (!existing || ctc > existing.ctc) {

                        companyPackages.set(id, {
                            companyId: id,
                            company: company.name,
                            ctc
                        });

                    }

                }

            }

            // Monthly placement trends

            if (placement.driveDate) {

                const date = new Date(placement.driveDate);

                if (!Number.isNaN(date.getTime())) {

                    const month = date.toISOString().slice(0, 7);

                    monthlyCounts[month] =
                        (monthlyCounts[month] || 0) + 1;

                }

            }

            // Location analytics

            const uniqueLocations = new Set(
                (placement.locations || [])
                    .map(location => location.trim())
                    .filter(Boolean)
            );

            for (const location of uniqueLocations) {

                locationCounts[location] =
                    (locationCounts[location] || 0) + 1;

            }

        }

        // Company type distribution

        for (const company of companies.values()) {

            const type =
                company.companyType?.trim() || "Unknown";

            companyTypeCounts[type] =
                (companyTypeCounts[type] || 0) + 1;

        }

        // Package statistics

        packageValues.sort((a, b) => a - b);

        const totalPackages = packageValues.length;

        const highestCTC = totalPackages
            ? packageValues[totalPackages - 1]
            : null;

        const averageCTC = totalPackages
            ? packageValues.reduce((sum, value) => sum + value, 0)
                / totalPackages
            : null;

        let medianCTC = null;

        if (totalPackages > 0) {

            const middle = Math.floor(totalPackages / 2);

            medianCTC = totalPackages % 2 === 0
                ? (packageValues[middle - 1] +
                    packageValues[middle]) / 2
                : packageValues[middle];

        }

        const monthlyTrends = Object.entries(monthlyCounts)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, count]) => ({
                month,
                count
            }));

        const topCompanies = [...companyPackages.values()]
            .sort((a, b) => b.ctc - a.ctc)
            .slice(0, 10);

        const topLocations = Object.entries(locationCounts)
            .map(([location, count]) => ({
                location,
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        const companyTypes = Object.entries(companyTypeCounts)
            .map(([type, count]) => ({
                type,
                count
            }))
            .sort((a, b) => b.count - a.count);

        res.json({

            success: true,

            data: {

                summary: {

                    totalCompanies: companies.size,

                    totalPlacements: placements.length,

                    highestCTC,

                    averageCTC: averageCTC === null
                        ? null
                        : Number(averageCTC.toFixed(2)),

                    medianCTC: medianCTC === null
                        ? null
                        : Number(medianCTC.toFixed(2)),

                    disclosedPackages: totalPackages,

                    undisclosedPackages:
                        placements.length - totalPackages

                },

                monthlyTrends,

                packageDistribution: distribution,

                topCompanies,

                topLocations,

                companyTypes

            }

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to calculate placement analytics"
        });

    }

};

module.exports = { getAnalytics };