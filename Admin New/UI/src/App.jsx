import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import RegistrationPage from "./pages/registration/registration";
import NotFoundPage from "./pages/NotFound/notFoundPage";
import LogInPage from "./pages/login/login";
import InvitePage from "./pages/InvitePage";
import PrivateRoute from "./route/privateRoute";

import BSBIStudents from "./pages/bsbi/bsbiStudents";
import CsvUploader from "./pages/bsbi/uploadCSV";
import BsbiAppointment from "./pages/bsbi/bsbiAppointment";
import BsbiDashboard from "./pages/bsbi/bsbiDashboard";

import BsbiSuitability from "./pages/bsbi/bsbiSuitability";
import BsbiSuitabilityAppointment from "./pages/bsbi/bsbiSuitabilityAppointment";
import BsbiSuitabilityDashboard from "./pages/bsbi/bsbiSuitabilityDashboard";

import Calendar from "./pages/calendar/calendar";

import GismaStudents from "./pages/gisma/gismaStudents";
import GismaAppointment from "./pages/gisma/gismaAppointment";
import GismaDashboard from "./pages/gisma/gismaDashboard";

import GismaEnrolment from "./pages/gisma/GismaEnrolment";
import GismaEnrolmentAppointment from "./pages/gisma/GismaEnrolmentAppointment";
import GismaEnrolmentDashboard from "./pages/gisma/GismaEnrolmentDashboard";

import EmailVerificationPage from "./pages/EmailVerified";
import { PermissionProvider } from "./context/permissionContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          draggable
        />

        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LogInPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/invite/:token" element={<InvitePage />} />
          <Route path="/email-verify/:token" element={<EmailVerificationPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />

          {/* Protected Routes with PermissionProvider */}
          <Route element={<PermissionProvider><PrivateRoute /></PermissionProvider>}>
            {/* BSBI Routes */}
            <Route path="bsbi-enrolments" element={<BSBIStudents />} />
            <Route path="/csv" element={<CsvUploader />} />
            <Route path="/bsbi-appointments" element={<BsbiAppointment />} />
            <Route path="/bsbi-calendar" element={<Calendar />} />
            <Route path="/bsbi-dashboard" element={<BsbiDashboard />} />

            <Route path="/bsbi-suitability" element={<BsbiSuitability />} />
            <Route path="/bsbi-suitability-appointments" element={<BsbiSuitabilityAppointment />} />
            <Route path="/bsbi-suitability-dashboard" element={<BsbiSuitabilityDashboard />} />

            {/* GISMA Routes */}
            <Route path="/gisma-expected-tbc" element={<GismaStudents />} />
            <Route path="/gisma-appointments" element={<GismaAppointment />} />
            <Route path="/gisma-dashboard" element={<GismaDashboard />} />

            <Route path="/gisma-enrolment-dashboard" element={<GismaEnrolmentDashboard />} />
            <Route path="/gisma-enrolment" element={<GismaEnrolment />} />
            <Route path="/gisma-enrolment-appointments" element={<GismaEnrolmentAppointment />} />

          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
