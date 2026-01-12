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
  LabelList,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import MetricsCard from "../../components/Dashboard/MetricsCard";
// import MultiMetricCard from "../../components/Dashboard/MultiMetricCard.jsx";
import { LuUsers, LuUserX } from "react-icons/lu";
import { MdPendingActions, MdOutlineCancel } from "react-icons/md";
import { FaTasks } from "react-icons/fa";
import { BiBookAdd } from "react-icons/bi";
import { IoMdRepeat } from "react-icons/io";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { IoCheckmarkDoneSharp } from "react-icons/io5";
import { MatrixTable } from "../../components/MatrixTable.jsx";
import {
  fetchAppointmentStatus,
  fetchBookingStatus,
  fetchStaffAssigned,
  fetchInterviewBooking,
  fetchMetrics,
  fetchgismaBookingData,
  fetchAppointmentData,
  fetchserviceVsStaffChartData,
  fetchsGismaAppointmentsData,
} from "../../services/dashboard.js";
import { usePermissions } from "../../context/permissionContext.jsx";
import { hasPermission } from "../../utils/checkPermission.js";

const COLORS = [
  "#FF6384", // bright pink-red
  "#36A2EB", // bright sky blue
  "#FFCE56", // bright yellow
  "#4BC0C0", // aqua
  "#9966FF", // bright violet
  "#FF9F40", // orange
  "#00C49F", // turquoise
  "#FF6B6B", // coral red
  "#FFD700", // gold
  "#00BFFF", // deep sky blue
];

// const COLORS = [
//   "#191970", // midnight blue (darkest blue)
//   "#0000CD", // medium blue
//   "#0000FF", // pure blue
//   "#4169E1", // royal blue
//   "#4682B4", // steel blue
//   "#1E90FF", // dodger blue
//   "#7B68EE", // medium slate blue
//   "#6A5ACD", // slate blue
//   "#6495ED", // cornflower blue
//   "#00BFFF", // deep sky blue
//   "#ADD8E6", // light blue
//   "#87CEEB", // sky blue
//   "#B0E0E6", // powder blue
//   "#AFEEEE", // pale turquoise (lightest blue)
// ];

// const AppointmentStatus = [
//   { name: "(Blank)", value: "" },
//   { name: "No Show", value: "No Show" },
//   { name: "Completed", value: "Completed" },
// ];

// const BookingStatus = [
//   { name: "New", value: "New" },
//   { name: "Cancelled", value: "Cancelled" },
//   { name: "Rebook", value: "Rebook" },
// ];

// const StaffAssigned = [
//   { name: "Nitik Bisht", value: "Nitik Bisht" },
//   { name: "sara.ramzani@gisma.com", value: "sara.ramzani@gisma.com" },
//   { name: "Ronna Mesina GUS", value: "Ronna Mesina GUS" },
//   { name: "Prof.Dr. Sami Alsalamin", value: "Prof.Dr. Sami Alsalamin" },
// ];

// const InterviewBooking = [
//   { name: "MBA Interview", value: "MBA Interview" },
//   { name: "English Interview", value: "English Interview" },
//   { name: "Admissions Interview", value: "Admissions Interview" },
// ];

// const appointmentStatusChart = [
//   {
//     name: "(Blank)",
//     "MBA Interview": 47,
//     "English Interview": 88,
//     "Admissions Interview": 63,
//   },
//   {
//     name: "No Show",
//     "MBA Interview": 75,
//     "English Interview": 52,
//     "Admissions Interview": 91,
//   },
//   {
//     name: "Completed",
//     "MBA Interview": 34,
//     "English Interview": 69,
//     "Admissions Interview": 58,
//   },
// ];

// const bookingStatusData = [
//   { name: "New", Admissions: 25, English: 18, MBA: 12 },
//   { name: "Rebooked", Admissions: 40, English: 35, MBA: 20 },
//   { name: "Cancelled", Admissions: 15, English: 10, MBA: 5 },
// ];

// const metrics = [
//   { name: "Total Booking", value: 111, icon: "LuUsers" },
//   { name: "New Booking", value: 10, icon: "BiBookAdd" },
//   { name: "Rebooked", value: 79, icon: "IoMdRepeat" },
//   { name: "Cancelled", value: 22, icon: "MdOutlineCancel" },
//   { name: "Completed", value: "--", icon: "IoCheckmarkDoneSharp" },
//   { name: "No Show", value: 1, icon: "LuUserX" },
// ];

// const serviceVsStaffChartData = [
//   {
//     serviceName: "English interview",
//     "sara.ramzani@gisma.com": 3,
//     "Prof.Dr. Sami Alsalamin": 9,
//     "Nitik Bisht": 19,
//   },
//   {
//     serviceName: "Admissions Interview",
//     "Ronna Mesina GUS": 12,
//     "sara.ramzani@gisma.com": 18,
//     "Prof.Dr. Sami Alsalamin": 7,
//   },
//   {
//     serviceName: "Admission Interview",
//     "Nitik Bisht": 19,
//     "Ronna Mesina GUS": 9,
//     "sara.ramzani@gisma.com": 10,
//     "Prof.Dr. Sami Alsalamin": 10,
//   },
// ];

const gismaBookingData = [
  {
    id: 2,
    firstname: "Khin Nyein Chan",
    surname: "May",
    email: "khinnyeinchanmay1042000@example.com",
    sno: "GH1043218",
    bookingDateTime: "2025-04-22T09:30:00.0000000Z",
    staffAssigned: "sara.ramzani@gisma.com",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 63,
  },
  {
    id: 3,
    firstname: "Ekta",
    surname: "-",
    email: "ektas4922@example.com",
    sno: "GH1046564",
    bookingDateTime: "2025-04-21T10:15:00.0000000Z",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "New",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: "",
    appointmentStatus: null,
    itemId: 44,
  },
  {
    id: 4,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1044345",
    bookingDateTime: "2025-04-23T13:30:00",
    staffAssigned: "Prof.Dr. Sami Alsalamin",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 66,
  },
  {
    id: 5,
    firstname: "Emmanuel Chinaza",
    surname: "Nwobodo",
    email: "emmanueljonathannwobodo@example.com",
    sno: "GH1046999",
    bookingDateTime: "2025-05-05T09:45:00",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "Cancelled",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: " ",
    appointmentStatus: null,
    itemId: 56,
  },
  {
    id: 1,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1041118",
    bookingDateTime: "2025-04-17T11:30:00.0000000Z",
    staffAssigned: "Nitik Bisht",
    bookingStatus: "Rebook",
    serviceName: "Admission Interview",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    comment: " Completed",
    appointmentStatus: "Completed",
    itemId: 85,
  },
  {
    id: 2,
    firstname: "Khin Nyein Chan",
    surname: "May",
    email: "khinnyeinchanmay1042000@example.com",
    sno: "GH1043218",
    bookingDateTime: "2025-04-22T09:30:00.0000000Z",
    staffAssigned: "sara.ramzani@gisma.com",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 63,
  },
  {
    id: 3,
    firstname: "Ekta",
    surname: "-",
    email: "ektas4922@example.com",
    sno: "GH1046564",
    bookingDateTime: "2025-04-21T10:15:00.0000000Z",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "New",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: "",
    appointmentStatus: null,
    itemId: 44,
  },
  {
    id: 4,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1044345",
    bookingDateTime: "2025-04-23T13:30:00",
    staffAssigned: "Prof.Dr. Sami Alsalamin",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 66,
  },
  {
    id: 5,
    firstname: "Emmanuel Chinaza",
    surname: "Nwobodo",
    email: "emmanueljonathannwobodo@example.com",
    sno: "GH1046999",
    bookingDateTime: "2025-05-05T09:45:00",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "Cancelled",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: " ",
    appointmentStatus: null,
    itemId: 56,
  },
  {
    id: 1,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1041118",
    bookingDateTime: "2025-04-17T11:30:00.0000000Z",
    staffAssigned: "Nitik Bisht",
    bookingStatus: "Rebook",
    serviceName: "Admission Interview",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    comment: " Completed",
    appointmentStatus: "Completed",
    itemId: 85,
  },
  {
    id: 2,
    firstname: "Khin Nyein Chan",
    surname: "May",
    email: "khinnyeinchanmay1042000@example.com",
    sno: "GH1043218",
    bookingDateTime: "2025-04-22T09:30:00.0000000Z",
    staffAssigned: "sara.ramzani@gisma.com",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 63,
  },
  {
    id: 3,
    firstname: "Ekta",
    surname: "-",
    email: "ektas4922@example.com",
    sno: "GH1046564",
    bookingDateTime: "2025-04-21T10:15:00.0000000Z",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "New",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: "",
    appointmentStatus: null,
    itemId: 44,
  },
  {
    id: 4,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1044345",
    bookingDateTime: "2025-04-23T13:30:00",
    staffAssigned: "Prof.Dr. Sami Alsalamin",
    bookingStatus: "Cancelled",
    serviceName: "English interview",
    serviceId: "a9511f5a-4a71-4263-8acb-1326400ca873",
    comment: " ",
    appointmentStatus: null,
    itemId: 66,
  },
  {
    id: 5,
    firstname: "Emmanuel Chinaza",
    surname: "Nwobodo",
    email: "emmanueljonathannwobodo@example.com",
    sno: "GH1046999",
    bookingDateTime: "2025-05-05T09:45:00",
    staffAssigned: "Ronna Mesina GUS",
    bookingStatus: "Cancelled",
    serviceName: "Admissions Interview",
    serviceId: "6fd22d56-61d2-41ab-bfb4-02cea5be3120",
    comment: " ",
    appointmentStatus: null,
    itemId: 56,
  },
  {
    id: 1,
    firstname: null,
    surname: null,
    email: null,
    sno: "GH1041118",
    bookingDateTime: "2025-04-17T11:30:00.0000000Z",
    staffAssigned: "Nitik Bisht",
    bookingStatus: "Rebook",
    serviceName: "Admission Interview",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    comment: " Completed",
    appointmentStatus: "Completed",
    itemId: 85,
  },
];


// const rows = gismaBookingData.map((item, index) => {
//   const bookingDate = new Date(item.bookingDateTime);

//   // Format: "30 April 2025"
//   const dateStr = bookingDate.toLocaleDateString("en-US", {
//     day: "numeric",
//     month: "long",
//     year: "numeric",
//   });
//   const timeStr = bookingDate.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

//   return [
//     item.sno,
//     item.firstname || "-",
//     item.surname || "-",
//     item.email || "-",
//     dateStr,
//     timeStr,
//     item.staffAssigned || "-",
//     item.bookingStatus || "-",
//     item.serviceName || "-",
//     item.appointmentStatus || "-",
//   ];
// });

const GismaDashboard = () => {
  const [filters, setFilters] = useState({
    appointmentStatus: "",
    bookingStatus: "",
    staffAssigned: "",
    interviewBooking: "",
    studentName: "",
  });

  const [debouncedStudentName] = useDebounce(filters.studentName, 600);

  const renderBoldLegend = (props) => {
    const { payload } = props;

    return (
      <ul className="flex flex-wrap justify-center gap-x-4 text-ellipsis">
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

  const { permissions, loading } = usePermissions();
  const university = "gisma";

  const { data: AppointmentStatus = [], isLoading: isLoadingAppointment } =
    useQuery({
      queryKey: ["appointmentStatus", university],
      queryFn: () => fetchAppointmentStatus(university),
      enabled: hasPermission(permissions, 1)
    });

  const { data: BookingStatus = [], isLoading: isLoadingStatus } = useQuery({
    queryKey: ["BookingStatus", university],
    queryFn: () => fetchBookingStatus(university),
    enabled: hasPermission(permissions, 1)
  });

  const { data: StaffAssigned = [], isLoading: isLoadingStaffAssigned } =
    useQuery({
      queryKey: ["StaffAssigned", university],
      queryFn: () => fetchStaffAssigned(university),
      enabled: hasPermission(permissions, 1)
    });

  const { data: InterviewBooking = [], isLoading: isLoadingInterviewBooking } =
    useQuery({
      queryKey: ["InterviewBooking", university],
      queryFn: () => fetchInterviewBooking(university),
      enabled: hasPermission(permissions, 1)
    });

  const { data: metrics = [], isLoading: isLoadingMetrics } = useQuery({
    queryKey: [
      "Metrics",
      {
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      },
    ],
    queryFn: () =>
      fetchMetrics({
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: appointmentStatusChart = [],
    isLoading: isLoadingAppointments,
  } = useQuery({
    queryKey: [
      "AppointmentData",
      {
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      },
    ],
    queryFn: () =>
      fetchAppointmentData({
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const { data: bookingStatusChart = [], isLoading: isLoadingbookingStatus } =
    useQuery({
      queryKey: [
        "bookingData",
        {
          university,
          filters: { ...filters, studentName: debouncedStudentName },
        },
      ],
      queryFn: () =>
        fetchgismaBookingData({
          university,
          filters: { ...filters, studentName: debouncedStudentName },
        }),
      enabled: hasPermission(permissions, 1)
    });

  const {
    data: serviceVsStaffChartData = [],
    isLoading: isLoadingserviceVsStaffChartData,
  } = useQuery({
    queryKey: [
      "serviceVsStaff",
      {
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      },
    ],
    queryFn: () =>
      fetchserviceVsStaffChartData({
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const {
    data: gismaAppointmentsData = [],
    isLoading: isLoadingGismaAppointmentsData,
  } = useQuery({
    queryKey: [
      "gismaAppointmentsData",
      {
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      },
    ],
    queryFn: () =>
      fetchsGismaAppointmentsData({
        university,
        filters: { ...filters, studentName: debouncedStudentName },
      }),
    enabled: hasPermission(permissions, 1)
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const getIcon = (icon) => {
    const iconMapping = {
      LuUsers: <LuUsers />,
      MdPendingActions: <MdPendingActions />,
      FaTasks: <FaTasks />,
      MdOutlineCancel: <MdOutlineCancel />,
      IoCheckmarkDoneSharp: <IoCheckmarkDoneSharp />,
      IoMdRepeat: <IoMdRepeat />,
      BiBookAdd: <BiBookAdd />,
      LuUserX: <LuUserX />,
    };
    return iconMapping[icon];
  };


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
              <h2 className="text-2xl font-bold">GISMA Interview Dashboard</h2>

              {/* Search Options */}
              <div className="flex flex-wrap md:flex-row gap-4 mb-5">
                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Appointment Status
                  </label>
                  <select
                    name="appointmentStatus"
                    value={filters.appointmentStatus}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {AppointmentStatus.map((status, index) => (
                      <option key={index} value={status.value}>
                        {status.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Booking Status
                  </label>
                  <select
                    name="bookingStatus"
                    value={filters.bookingStatus}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {BookingStatus.map((status, index) => (
                      <option key={index} value={status.value}>
                        {status.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Staff Assigned
                  </label>
                  <select
                    name="staffAssigned"
                    value={filters.staffAssigned}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {StaffAssigned.map((staff, index) => (
                      <option key={index} value={staff.value || staff.name}>
                        {staff.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Interview Booking
                  </label>
                  <select
                    name="interviewBooking"
                    value={filters.interviewBooking}
                    onChange={handleChange}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  >
                    <option value="">All</option>
                    {InterviewBooking.map((interview, index) => (
                      <option key={index} value={interview.name}>
                        {interview.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                    Student Name
                  </label>
                  <input
                    name="studentName"
                    value={filters.studentName}
                    onChange={handleChange}
                    type="text"
                    placeholder="Search"
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium"
                  />
                </div>
              </div>
              {/* Metric Cards */}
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
                <div className="flex flex-wrap md:flex-row gap-4 mb-5">
                  {metrics.map((metric, index) => (
                    <MetricsCard
                      key={index}
                      title={metric.name}
                      value={metric.value}
                      icon={getIcon(metric.icon)}
                    />
                  ))}
                </div>
              )}

              {/* Bar Charts */}
              <div className="flex flex-wrap gap-6 ">
                <div className="flex-1 bg-white rounded-lg shadow p-4 min-w-[400px]">
                  <h2 className="bg-white text-black text-center py-2 rounded-t-xl font-semibold sticky top-0 z-20 border-b">
                    AppointmentStatus
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={appointmentStatusChart}>
                      <CartesianGrid strokeDasharray="1 1" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend content={renderBoldLegend} />
                      <Bar
                        dataKey="MBA Interview"
                        fill={COLORS[1 + (1 % COLORS.length)]}
                      >
                        <LabelList dataKey="MBA Interview" position="top" />
                      </Bar>
                      <Bar
                        dataKey="English Interview"
                        fill={COLORS[2 + (1 % COLORS.length)]}
                      >
                        <LabelList dataKey="English Interview" position="top" />
                      </Bar>
                      <Bar
                        dataKey="Admissions Interview"
                        fill={COLORS[3 + (1 % COLORS.length)]}
                      >
                        <LabelList dataKey="Admissions Interview" position="top" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1 bg-white rounded-lg shadow p-4 min-w-[400px]">
                  <h2 className="bg-white text-black text-center py-2 rounded-t-xl font-semibold sticky top-0 z-20 border-b">
                    Booking Status
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={bookingStatusChart}
                      layout="vertical"
                      margin={{ top: 5, right: 10, left: 30, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" />
                      <Tooltip />
                      <Legend content={renderBoldLegend} />
                      <Bar
                        dataKey="Admissions Interview"
                        stackId="a"
                        fill={COLORS[2 % COLORS.length]}
                      >
                        <LabelList
                          dataKey="Admissions Interview"
                          position="inside"
                          style={{ fill: "black" }}
                        />
                      </Bar>
                      <Bar
                        dataKey="English Interview"
                        stackId="a"
                        fill={COLORS[4 % COLORS.length]}
                      >
                        <LabelList
                          dataKey="English Interview"
                          position="inside"
                          style={{ fill: "black" }}
                        />
                      </Bar>
                      <Bar
                        dataKey="MBA Interview"
                        stackId="a"
                        fill={COLORS[6 % COLORS.length]}
                      >
                        <LabelList
                          dataKey="MBA Interview"
                          position="inside"
                          style={{ fill: "black" }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1 bg-white rounded-lg shadow p-4 min-w-[450px]">
                  <h2 className="bg-white text-black text-center py-2 rounded-t-xl font-semibold sticky top-0 z-20 border-b">
                    Staff Utilization
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={serviceVsStaffChartData}
                      margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="serviceName"
                        type="category"
                        interval={0}
                        tick={({ x, y, payload }) => {
                          const words = payload.value.split(" ");
                          return (
                            <g transform={`translate(${x},${y + 10})`}>
                              {words.map((word, index) => (
                                <text
                                  key={index}
                                  x={0}
                                  y={index * 12}
                                  textAnchor="middle"
                                  fill="#666"
                                  fontSize="12"
                                >
                                  {word}
                                </text>
                              ))}
                            </g>
                          );
                        }}
                      />
                      <YAxis type="number" />
                      <Tooltip />
                      {/* 
              <Bar dataKey="sara.ramzani@gisma.com" fill={COLORS[0]}>
                <LabelList position="top" style={{ fill: "black" }} />
              </Bar> */}
                      <Bar dataKey="Prof.Dr. Sami Alsalamin" fill={COLORS[1]}>
                        <LabelList position="top" style={{ fill: "black" }} />
                      </Bar>
                      <Bar dataKey="Ronna Mesina GUS" fill={COLORS[2]}>
                        <LabelList position="top" style={{ fill: "black" }} />
                      </Bar>
                      <Bar dataKey="Nitik Bisht" fill={COLORS[3]}>
                        <LabelList position="top" style={{ fill: "black" }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Matrix Table */}
              <>
                {isLoadingGismaAppointmentsData ? (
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
                  <MatrixTable
                    headers={gismaAppointmentsData.headers}
                    rows={gismaAppointmentsData.rows}
                    university={university}
                  />
                )}
              </>
            </div>
          ) :
          (
            <div className="flex justify-center items-center h-64">
              <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded shadow-md max-w-md text-center">
                <p className="font-semibold text-lg">Access Denied</p>
                <p>You don't have permission to view this data.</p>
              </div>
            </div>
          )
      }
    </>
  );
};

export default GismaDashboard;
