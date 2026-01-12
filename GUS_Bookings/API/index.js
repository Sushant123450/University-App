const express = require("express");
const cors = require("cors");
const { dbConnect, pool } = require("./config/database");
const path = require("path");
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
    methods: "GET,HEAD,PUT,POST",
    credentials: true,
  })
);

app.use((req, res, next) => {
  next();
});

app.get("/interview/api", (req, res) => {
  res.send({ message: "API working...." });
});

app.use(express.static(path.join(__dirname, "public")));

// bsbi routes
app.use("/interview/api/bsbi/auth", require("./routes/BSBI/AuthRoutes"));
app.use("/interview/api/bsbi/booking", require("./routes/BSBI/BookingRoutes"));
app.use("/interview/api/bsbi/service", require("./routes/BSBI/ServiceRoutes"));

//gisma routes
app.use("/interview/api/gisma/auth", require("./routes/GISMA/AuthRoutes"));
app.use("/interview/api/gisma/booking", require("./routes/GISMA/BookingRoutes"));

app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} on port ${PORT}`);
});
