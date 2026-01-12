import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import MetricsCard from "../../components/Dashboard/MetricsCard";
import { LuUsers } from "react-icons/lu";
import { MdPendingActions } from "react-icons/md";
import { FaTasks } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import {
  fetchCampusLocation,
  fetchStudyProgram,
  fetchSalesTeam,
  fetchAcademicBody,
  fetchMetrics,
  fetchVisaStatusData,
  fetchEnrollmentByLocation,
  fetchEnrollmentBySalesTeam,
  fetchMatriculationVsStudyProgram,
  fetchMatriculationVsSalesTeam,
} from "../../services/dashboard.js";
import { MatrixTable } from "../../components/MatrixTable.jsx";
import { hasPermission } from "../../utils/checkPermission.js";
import { usePermissions } from "../../context/permissionContext.jsx";

const COLORS = [
  "#0055A4", // Blue
  "#ffb347", // Soft Orange
  "#6c5ce7", // Soft Purple
  "#00b894", // Green
  "#e17055", // Coral
  "#0984e3", // Sky Blue
  "#fdcb6e", // Yellow
  "#d63031", // Red
  "#00cec9", // Teal
  "#2d3436", // Charcoal
];

const BsbiIetSuitabilityDashboard = () => {
  const [filters, setFilters] = useState({
    campusLocation: "",
    studyProgram: "",
    salesTeam: "",
    academicBody: "",
    studentId: "",
  });

  const [debouncedStudentId] = useDebounce(filters.studentId, 500); // 500ms debounce
  const customLabel = ({ value, cx, cy, midAngle, outerRadius }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 30;
    let x = cx + radius * Math.cos(-midAngle * RADIAN);
    let y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#000"
        textAnchor="middle"
        dominantBaseline="central"
        fontWeight="bold"
        fontSize={16}
      >
        {value}
      </text>
    );
  };

  const renderBoldLegend = (props) => {
    const { payload } = props;

    return (
      <ul className="flex flex-wrap justify-center gap-x-1 text-ellipsis">
        {payload.map((entry, index) => (
          <li key={`item-${index}`} className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            ></span>
            <span className="font-bold text- text-gray-800">{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length > 0) {
      const validData = payload.filter((item) => item.value > 0);

      return (
        <div className="bg-white p-2 rounded shadow border text-sm">
          {validData.map((entry, index) => (
            <p key={index}>
              <span className="font-bold">{entry.name}:</span> {entry.value}
            </p>
          ))}
        </div>
      );
    }

    return null;
  };

  const EmptyDataMessage = () => (
    <div className="flex items-center justify-center min-h-[175px]">
      <p className="text-gray-500 text-lg font-bold">No data to Display</p>
    </div>
  );

  const { permissions, loading } = usePermissions();
  const university = "bsbi";

  // Immediate (critical) queries
  const { data: campusLocation = [], isLoading: isLoadingCampus } = useQuery({
    queryKey: ["CampusLocation", university],
    queryFn: () => fetchCampusLocation(university),
    enabled: hasPermission(permissions, 1)
  });

  const { data: studyProgram = [], isLoading: isLoadingStudy } = useQuery({
    queryKey: ["StudyProgram", university],
    queryFn: () => fetchStudyProgram(university),
    enabled: hasPermission(permissions, 1)
  });

  const { data: salesTeam = [], isLoading: isLoadingSales } = useQuery({
    queryKey: ["SalesTeam", university],
    queryFn: () => fetchSalesTeam(university),
    enabled: hasPermission(permissions, 1)
  });

  const { data: academicBody = [], isLoading: isLoadingAcademic } = useQuery({
    queryKey: ["AcademicBody", university],
    queryFn: () => fetchAcademicBody(university),
    enabled: hasPermission(permissions, 1)
  });

  const { data: metrics = [], isLoading: isLoadingMetrics } = useQuery({
    queryKey: [
      "Metrics",
      { university, filters: { ...filters, studentId: debouncedStudentId } },
    ],
    queryFn: () =>
      fetchMetrics({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  // Deferred / heavy queries
  const {
    data: visaStatus = [],
    isLoading: isLoadingVisaStatus,
    refetch: refetchVisaStatus,
  } = useQuery({
    queryKey: [
      "VisaStatus",
      {
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      },
    ],
    queryFn: () =>
      fetchVisaStatusData({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: locationEnrollment = [],
    isLoading: isLoadingLocationEnrollment,
    refetch: refetchLocationEnrollment,
  } = useQuery({
    queryKey: [
      "LocationEnrollment",
      {
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      },
    ],
    queryFn: () =>
      fetchEnrollmentByLocation({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: salesEnrollment = [],
    isLoading: isLoadingSalesEnrollment,
    refetch: refetchSalesEnrollment,
  } = useQuery({
    queryKey: [
      "SalesEnrollment",
      {
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      },
    ],
    queryFn: () =>
      fetchEnrollmentBySalesTeam({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: matriculationVsStudyProgram = [],
    isLoading: isLoadingMatriculationVsStudyProgram,
    refetch: refetchMatriculationVsStudyProgram,
  } = useQuery({
    queryKey: [
      "MatriculationVsStudyProgram",
      {
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      },
    ],
    queryFn: () =>
      fetchMatriculationVsStudyProgram({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: matriculationVsSalesTeam = [],
    isLoading: isLoadingMatriculationVsSalesTeam,
    refetch: refetchMatriculationVsSalesTeam,
  } = useQuery({
    queryKey: [
      "MatriculationVsSalesTeam",
      {
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      },
    ],
    queryFn: () =>
      fetchMatriculationVsSalesTeam({
        university,
        filters: { ...filters, studentId: debouncedStudentId },
      }),
    enabled: hasPermission(permissions, 1)
  });

  // Trigger lazy loading after mount
  useEffect(() => {
    refetchVisaStatus();
    refetchLocationEnrollment();
    refetchSalesEnrollment();
    refetchMatriculationVsStudyProgram();
    refetchMatriculationVsSalesTeam();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const getIcon = (icon) => {
    const iconMapping = {
      LuUsers: <LuUsers />,
      MdPendingActions: <MdPendingActions />,
      FaTasks: <FaTasks />,
    };
    return iconMapping[icon];
  };

  const metricCards = metrics.filter((metric) => !metric.title);
  const pieCharts = metrics.filter((metric) => metric.title);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <svg
          className="animate-spin"
          width="50"
          height="50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 200 200"
        >
          <radialGradient
            id="a3"
            cx=".66"
            fx=".66"
            cy=".3125"
            fy=".3125"
            gradientTransform="scale(1.5)"
          >
            <stop offset="0" stopColor="#FF156D"></stop>
            <stop offset=".3" stopColor="#FF156D" stopOpacity=".9"></stop>
            <stop offset=".6" stopColor="#FF156D" stopOpacity=".6"></stop>
            <stop offset=".8" stopColor="#FF156D" stopOpacity=".3"></stop>
            <stop offset="1" stopColor="#FF156D" stopOpacity="0"></stop>
          </radialGradient>
          <circle
            transform-origin="center"
            fill="none"
            stroke="url(#a3)"
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray="200 1000"
            strokeDashoffset="0"
            cx="100"
            cy="100"
            r="70"
          >
            <animateTransform
              type="rotate"
              attributeName="transform"
              calcMode="spline"
              dur="2"
              values="360;0"
              keyTimes="0;1"
              keySplines="0 0 1 1"
              repeatCount="indefinite"
            ></animateTransform>
          </circle>
          <circle
            transform-origin="center"
            fill="none"
            opacity=".2"
            stroke="#FF156D"
            strokeWidth="15"
            strokeLinecap="round"
            cx="100"
            cy="100"
            r="70"
          ></circle>
        </svg>
      </div>
    )
  }

  return (
    <>
      {
        hasPermission(permissions, 1) ?
          (
            <div className="p-6 space-y-6">
              {/* Main Page Heading */}
              <h2 className="text-2xl font-bold">BSBI Enrollment Dashboard</h2>

              {/* Search Options */}
              <div className="flex flex-wrap md:flex-row gap-4 mb-5">
                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Campus Location
                  </label>
                  <select
                    name="campusLocation"
                    value={filters.campusLocation}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {campusLocation.map((loc, index) => (
                      <option key={index} value={loc.name || loc}>
                        {loc.name || loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Study Programme
                  </label>
                  <select
                    name="studyProgram"
                    value={filters.studyProgram}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {studyProgram.map((study, index) => (
                      <option key={index} value={study.name || study}>
                        {study.name || study}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Sales Team
                  </label>
                  <select
                    name="salesTeam"
                    value={filters.salesTeam}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {salesTeam.map((sales, index) => (
                      <option key={index} value={sales.name || sales}>
                        {sales.name || sales}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Academic Body
                  </label>
                  <select
                    name="academicBody"
                    value={filters.academicBody}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {academicBody.map((academic, index) => (
                      <option key={index} value={academic.name || academic}>
                        {academic.name || academic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Student ID
                  </label>
                  <input
                    name="studentId"
                    value={filters.studentId}
                    onChange={handleChange}
                    type="text"
                    placeholder="Search"
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  />
                </div>
              </div>

              {isLoadingMetrics ? (
                <div className="flex justify-center items-center h-64">
                  <svg
                    className="animate-spin"
                    width="50"
                    height="50"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 200 200"
                  >
                    <radialGradient
                      id="a3"
                      cx=".66"
                      fx=".66"
                      cy=".3125"
                      fy=".3125"
                      gradientTransform="scale(1.5)"
                    >
                      <stop offset="0" stopColor="#FF156D"></stop>
                      <stop offset=".3" stopColor="#FF156D" stopOpacity=".9"></stop>
                      <stop offset=".6" stopColor="#FF156D" stopOpacity=".6"></stop>
                      <stop offset=".8" stopColor="#FF156D" stopOpacity=".3"></stop>
                      <stop offset="1" stopColor="#FF156D" stopOpacity="0"></stop>
                    </radialGradient>
                    <circle
                      transform-origin="center"
                      fill="none"
                      stroke="url(#a3)"
                      strokeWidth="15"
                      strokeLinecap="round"
                      strokeDasharray="200 1000"
                      strokeDashoffset="0"
                      cx="100"
                      cy="100"
                      r="70"
                    >
                      <animateTransform
                        type="rotate"
                        attributeName="transform"
                        calcMode="spline"
                        dur="2"
                        values="360;0"
                        keyTimes="0;1"
                        keySplines="0 0 1 1"
                        repeatCount="indefinite"
                      ></animateTransform>
                    </circle>
                    <circle
                      transform-origin="center"
                      fill="none"
                      opacity=".2"
                      stroke="#FF156D"
                      strokeWidth="15"
                      strokeLinecap="round"
                      cx="100"
                      cy="100"
                      r="70"
                    ></circle>
                  </svg>
                </div>
              ) : (
                <div className="flex flex-wrap gap-6">
                  {/* Left: 2x2 Metrics Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-2 flex-1 min-w-[50px]">
                    {metricCards.map((metric, index) => (
                      <MetricsCard
                        key={index}
                        title={metric.name}
                        value={metric.value}
                        icon={getIcon(metric.icon)}
                      />
                    ))}
                  </div>

                  {/* Right: 2 Pie Charts side by side */}
                  <div className="flex flex-row flex-1 gap-6 flex-wrap justify-center min-w-[200px]">
                    {pieCharts.map((metric, index) => (
                      <div
                        key={index}
                        className="bg-white rounded-2xl shadow-md p-4 flex-1 min-w-[200px] max-w-[500px]"
                      >
                        <h2 className="text-lg font-semibold mb-2">{metric.title}</h2>
                        {
                          metric.data.length > 0 ?
                            <ResponsiveContainer width="100%" height={175}>
                              <PieChart>
                                <Pie
                                  data={metric.data}
                                  dataKey="value"
                                  nameKey="name"
                                  cx="50%"
                                  cy="100%"
                                  startAngle={180}
                                  endAngle={0}
                                  innerRadius={50}
                                  outerRadius={90}
                                  label={customLabel}
                                >
                                  {metric.data.map((entry, i) => (
                                    <Cell
                                      key={`cell-${i}`}
                                      fill={COLORS[i + (index % COLORS.length)]}
                                    />
                                  ))}
                                </Pie>
                                <Tooltip
                                  content={<CustomTooltip />}
                                  cursor={{ fill: "transparent" }}
                                />
                                <Legend content={renderBoldLegend} />
                              </PieChart>
                            </ResponsiveContainer> :
                            <EmptyDataMessage />
                        }
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Pie Chart - By Visa Status */}
                <div className="bg-white rounded-lg shadow p-4">
                  <h3 className="text-lg font-semibold mb-2"> Visa Status</h3>
                  {
                    visaStatus.length === 0 ? (
                      <EmptyDataMessage />
                    ) :
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={visaStatus}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={80}
                            label={customLabel}
                          >
                            {visaStatus.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                  }
                </div>

                {/* {/* Pie Chart - By Location */}
                <div className="bg-white rounded-lg shadow p-4">
                  <h3 className="text-lg font-semibold mb-2">Enrollment by Location</h3>
                  {
                    locationEnrollment.length === 0 ? (
                      <EmptyDataMessage />
                    ) :
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={locationEnrollment}
                            dataKey="count"
                            nameKey="Location"
                            innerRadius={40}
                            outerRadius={80}
                            label={customLabel}
                          >
                            {locationEnrollment.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[(index + 4) % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                  }
                </div>

                {/* Bar Chart - By Sales Team */}
                <div className="bg-white rounded-lg shadow p-4">
                  <h3 className="text-lg font-semibold mb-2">
                    Enrollment by Sales Team
                  </h3>
                  {
                    salesEnrollment.length === 0 ? (
                      <EmptyDataMessage />
                    ) :
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={salesEnrollment}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="Enrolled" fill="#0055A4" />
                          <Bar dataKey="Pending" fill="#ffb347" />
                        </BarChart>
                      </ResponsiveContainer>
                  }
                </div>
              </div>

              <div className="flex flex-wrap gap-6 sm:grid sm:grid-cols-1 md:grid-cols-2">
                {/* Study Programme Matrix */}
                {matriculationVsStudyProgram.length !== 0 && (
                  <MatrixTable
                    title="By Study Programme"
                    headers={matriculationVsStudyProgram.headers}
                    rows={matriculationVsStudyProgram.rows}
                    total={matriculationVsStudyProgram.total}
                    university={university}
                  />
                )}

                {/* Sales Team Matrix */}
                {matriculationVsSalesTeam.length !== 0 && (
                  <MatrixTable
                    title="By Sales Team"
                    headers={matriculationVsSalesTeam.headers}
                    rows={matriculationVsSalesTeam.rows}
                    total={matriculationVsSalesTeam.total}
                    university={university}
                  />
                )}
              </div>
            </div>
          )
          :
          (<div className="flex justify-center items-center h-64">
            <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded shadow-md max-w-md text-center">
              <p className="font-semibold text-lg">Access Denied</p>
              <p>You don't have permission to view this data.</p>
            </div>
          </div>)
      }
    </>
  );
};

export default BsbiIetSuitabilityDashboard;
