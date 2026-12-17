import { useEffect, useState } from "react";

import {
    Building2,
    BriefcaseBusiness,
    TrendingUp,
    IndianRupee,
    BarChart3
} from "lucide-react";

import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";

import api from "../services/api";

const COLORS = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#9333ea",
    "#0891b2",
    "#dc2626",
    "#64748b",
    "#ec4899"
];

function Analytics() {

    const [analytics, setAnalytics] = useState(null);
    const [batches, setBatches] = useState([]);
    const [batch, setBatch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        api.get("/placements/batches")
            .then(response => {
                setBatches(response.data.data);
            })
            .catch(() => {
                setBatches([]);
            });

    }, []);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        api.get("/analytics", {

            params: batch ? { batch } : {},

            signal: controller.signal

        })
            .then(response => {
                setAnalytics(response.data.data);
            })
            .catch(error => {

                if (error.code !== "ERR_CANCELED") {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load analytics."
                    );

                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [batch]);

    const formatCTC = value =>
        value == null ? "Not disclosed" : `${value} LPA`;

    const formatMonth = value => {

        const date = new Date(`${value}-01T00:00:00Z`);

        return date.toLocaleDateString("en-IN", {
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        });

    };

    const summary = analytics?.summary;

    const stats = summary ? [

        {
            label: "Total Companies",
            value: summary.totalCompanies,
            icon: Building2
        },

        {
            label: "Placement Opportunities",
            value: summary.totalPlacements,
            icon: BriefcaseBusiness
        },

        {
            label: "Highest Offered CTC",
            value: formatCTC(summary.highestCTC),
            icon: TrendingUp
        },

        {
            label: "Average Maximum CTC",
            value: formatCTC(summary.averageCTC),
            icon: IndianRupee
        },

        {
            label: "Median Maximum CTC",
            value: formatCTC(summary.medianCTC),
            icon: BarChart3
        }

    ] : [];

    return (

        <main className="container analytics-page">

            <div className="analytics-heading">

                <div>

                    <h1>Placement Analytics</h1>

                    <p>
                        Explore placement trends, salary packages
                        and company insights.
                    </p>

                </div>

                <div className="filter-field">

                    <label htmlFor="analyticsBatch">
                        Graduation Batch
                    </label>

                    <select
                        id="analyticsBatch"
                        value={batch}
                        onChange={e => setBatch(e.target.value)}
                    >

                        <option value="">All Batches</option>

                        {batches.map(year => (

                            <option key={year} value={year}>
                                Batch {year}
                            </option>

                        ))}

                    </select>

                </div>

            </div>

            {loading ? (

                <div className="empty-state">
                    Loading placement analytics...
                </div>

            ) : error ? (

                <p className="error">{error}</p>

            ) : analytics && (

                <>

                    <div className="analytics-stats">

                        {stats.map(stat => {

                            const Icon = stat.icon;

                            return (

                                <div
                                    className="analytics-stat-card"
                                    key={stat.label}
                                >

                                    <div className="analytics-stat-icon">

                                        <Icon size={25} />

                                    </div>

                                    <p>{stat.label}</p>

                                    <h2>{stat.value}</h2>

                                </div>

                            );

                        })}

                    </div>

                    <div className="analytics-data-note">

                        Salary statistics are based on
                        {" "}
                        <strong>
                            {summary.disclosedPackages}
                        </strong>
                        {" "}
                        opportunities with disclosed maximum CTC.
                        {" "}
                        {summary.undisclosedPackages}
                        {" "}
                        opportunities have no usable maximum CTC.

                    </div>

                    <div className="analytics-charts">

                        {/* Monthly Trends */}

                        <section className="analytics-chart-card">

                            <h2>Monthly Placement Trends</h2>

                            <p>
                                Placement opportunities recorded each month
                            </p>

                            <ResponsiveContainer width="100%" height={300}>

                                <LineChart
                                    data={analytics.monthlyTrends}
                                    margin={{
                                        top: 15,
                                        right: 20,
                                        left: 0,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="month"
                                        tickFormatter={formatMonth}
                                        fontSize={11}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        fontSize={12}
                                    />

                                    <Tooltip
                                        labelFormatter={formatMonth}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        name="Opportunities"
                                        stroke="#2563eb"
                                        strokeWidth={3}
                                        dot={{ r: 4 }}
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </section>

                        {/* Package Distribution */}

                        <section className="analytics-chart-card">

                            <h2>Package Distribution</h2>

                            <p>
                                Opportunities grouped by maximum CTC
                            </p>

                            <ResponsiveContainer width="100%" height={300}>

                                <BarChart
                                    data={analytics.packageDistribution}
                                    margin={{
                                        top: 15,
                                        right: 10,
                                        left: 0,
                                        bottom: 25
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="range"
                                        fontSize={10}
                                        interval={0}
                                        angle={-20}
                                        textAnchor="end"
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        fontSize={12}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="count"
                                        name="Opportunities"
                                        fill="#2563eb"
                                        radius={[6, 6, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </section>

                        {/* Top Paying Companies */}

                        <section className="analytics-chart-card">

                            <h2>Top 10 Paying Companies</h2>

                            <p>
                                Ranked by highest advertised CTC
                            </p>

                            <ResponsiveContainer width="100%" height={380}>

                                <BarChart
                                    data={analytics.topCompanies}
                                    layout="vertical"
                                    margin={{
                                        top: 10,
                                        right: 25,
                                        left: 15,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        horizontal={false}
                                    />

                                    <XAxis
                                        type="number"
                                        fontSize={12}
                                    />

                                    <YAxis
                                        type="category"
                                        dataKey="company"
                                        width={120}
                                        fontSize={11}
                                    />

                                    <Tooltip
                                        formatter={value =>
                                            [`${value} LPA`, "Maximum CTC"]
                                        }
                                    />

                                    <Bar
                                        dataKey="ctc"
                                        fill="#16a34a"
                                        radius={[0, 5, 5, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </section>

                        {/* Company Types */}

                        <section className="analytics-chart-card">

                            <h2>Company Classification</h2>

                            <p>
                                Distribution of unique companies by type
                            </p>

                            <ResponsiveContainer width="100%" height={380}>

                                <PieChart>

                                    <Pie
                                        data={analytics.companyTypes}
                                        dataKey="count"
                                        nameKey="type"
                                        innerRadius={65}
                                        outerRadius={105}
                                        paddingAngle={2}
                                    >

                                        {analytics.companyTypes.map(
                                            (item, index) => (

                                                <Cell
                                                    key={item.type}
                                                    fill={
                                                        COLORS[
                                                            index % COLORS.length
                                                        ]
                                                    }
                                                />

                                            )
                                        )}

                                    </Pie>

                                    <Tooltip />

                                    <Legend
                                        wrapperStyle={{
                                            fontSize: "12px"
                                        }}
                                    />

                                </PieChart>

                            </ResponsiveContainer>

                        </section>

                        {/* Top Locations */}

                        <section className="analytics-chart-card full-width-chart">

                            <h2>Top Job Locations</h2>

                            <p>
                                Most frequently listed placement locations
                            </p>

                            <ResponsiveContainer width="100%" height={400}>

                                <BarChart
                                    data={analytics.topLocations}
                                    layout="vertical"
                                    margin={{
                                        top: 10,
                                        right: 30,
                                        left: 15,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        horizontal={false}
                                    />

                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                    />

                                    <YAxis
                                        type="category"
                                        dataKey="location"
                                        width={150}
                                        fontSize={11}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="count"
                                        name="Opportunities"
                                        fill="#9333ea"
                                        radius={[0, 6, 6, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </section>

                    </div>

                    <p className="analytics-disclaimer">

                        These statistics represent advertised placement
                        opportunities, not actual student placement
                        outcomes or accepted salary packages.

                    </p>

                </>

            )}

        </main>

    );

}

export default Analytics;