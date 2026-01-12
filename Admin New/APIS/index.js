const express = require("express");
const cors = require("cors");
const { dbConnect, pool } = require("./config/database");
const path = require("path");
const { auth } = require("./middlewares/Auth");
const requestLogger = require("./middlewares/winston-logger");
require("./config/env");

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

dbConnect();

app.use(
  cors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST, DELETE",
    credentials: true,
  })
);

app.use((req, res, next) => {
  next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get("/gus/api", (req, res) => {
  res.send({ message: "API working...." });
});


app.use("/public/icons", express.static("public/icons"));

app.use(express.static(path.join(__dirname, "public")));
app.use("/gus/api/auth", require("./routes/AuthRoutes"));
app.use("/gus/api/menu", require("./routes/menuRoutes"));
app.use("/gus/api/permissions", require("./routes/PermissionRoutes"));
app.use("/gus/api/calendar", require("./routes/CalendarRoutes"));

// Users Route
app.use("/gus/api/users", require("./routes/UserRoutes"));

//bsbi routes 
app.use("/gus/api/bsbi/students", require('./routes/bsbi/StudentRoutes'));
app.use("/gus/api/bsbi/appointments", require('./routes/bsbi/AppointmentRoutes'));
app.use("/gus/api/bsbi/dashboard", require('./routes/bsbi/DashboardRoutes.js'));

app.use("/gus/api/bsbi/suitability-students", require('./routes/bsbi/SuitabilityStudentRoutes.js'));
app.use("/gus/api/bsbi/suitability-appointments", require('./routes/bsbi/SuitabilityAppointmentRoutes.js'));
// app.use("/gus/api/bsbi/suitability-dashboard", require('./routes/bsbi/SuitabilityDashboardRoutes.js'));



//gisma routes

app.use("/gus/api/gisma/students", require('./routes/gisma/StudentRoutes'));
app.use("/gus/api/gisma/appointments", require('./routes/gisma/AppointmentRoutes'));
app.use("/gus/api/gisma/dashboard", require('./routes/gisma/DashboardRoute.js'));

app.use("/gus/api/gisma/enrolment-students", require('./routes/gisma/EnrolmentStudentRoutes'));
app.use("/gus/api/gisma/enrolment-bookings", require('./routes/gisma/EnrolmentBookingRoutes'));
// app.use("/gus/api/gisma/enrolment-dashboard", require('./routes/gisma/EnrolmentDashboardRoutes.js'));



app.use((req, res) => {

  res.status(404).json({ message: "Not Found" });
});

app.listen(PORT, () => {
  console.clear();
  console.log("Server Started Sucessfully");
});
