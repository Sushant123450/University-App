import axiosInstance from "../utils/axiosInterceptor";

const fetchCampusLocation = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllCampusLocation`).then(res => res.data);

const fetchStudyProgram = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllStudyProgram`).then(res => res.data);

const fetchSalesTeam = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllSalesTeam`).then(res => res.data);

const fetchAcademicBody = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllAcademicBody`).then(res => res.data);

const fetchMetrics = ({ university, filters }) =>
    axiosInstance
        .get(`/${university}/dashboard/getMetrics`, {
            params: filters,
        })
        .then(res => res.data);


const fetchVisaStatusData = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getVisaStatusData`, {
        params: filters,
    }).then(res => res.data);

const fetchEnrollmentByLocation = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getEnrollmentByLocation`, {
        params: filters,
    }).then(res => res.data);

const fetchEnrollmentBySalesTeam = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getEnrollmentBySalesTeam`, {
        params: filters,
    }).then(res => res.data);

const fetchMatriculationVsStudyProgram = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getMatriculationVsStudyProgram`, {
        params: filters,
    }).then(res => res.data);

const fetchMatriculationVsSalesTeam = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getMatriculationVsSalesTeam`, {
        params: filters,
    }).then(res => res.data);

const fetchAppointmentStatus = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllAppointmentStatus`).then(res => res.data);

const fetchBookingStatus = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllBookingStatus`).then(res => res.data);

const fetchStaffAssigned = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllStaffAssigned`).then(res => res.data);

const fetchInterviewBooking = (university) =>
    axiosInstance.get(`/${university}/dashboard/getAllInterviewBooking`).then(res => res.data);

const fetchAppointmentData = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getAllAppointmentData`, {
        params: filters,
    }).then(res => res.data);

const fetchgismaBookingData = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getgismaBookingData`, {
        params: filters,
    }).then(res => res.data);

const fetchserviceVsStaffChartData = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getserviceVsStaffChartData`, {
        params: filters,
    }).then(res => res.data);

const fetchsGismaAppointmentsData = ({ university, filters }) =>
    axiosInstance.get(`/${university}/dashboard/getGismaAppointmentsData`, {
        params: filters,
    }).then(res => res.data);


export {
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
    fetchAppointmentStatus,
    fetchBookingStatus,
    fetchStaffAssigned,
    fetchInterviewBooking,
    fetchAppointmentData,
    fetchgismaBookingData,
    fetchserviceVsStaffChartData,
    fetchsGismaAppointmentsData
};
