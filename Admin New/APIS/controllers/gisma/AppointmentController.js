const csv = require("csvtojson");
const fs = require("fs");
const { fetchGismaAppointments, updateGismaAppointmentStatusFunc, updateSharePointAppointment, getGismaAppointmentHistoryFunc } = require("../../data/gisma/Appointment");


const getGismaAppointments = async (req, res) => {
  try {
    const {
      sno,
      email,
      currentPage = 1,
      limit,
      sortField = 'id',
      sortOrder = 'DESC',
    } = req.body;

    const { bookings, total } = await fetchGismaAppointments({
      sno,
      email,
      currentPage,
      limit,
      sortField,
      sortOrder,
    });

    res.json({ bookings, total });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updateGismaAppointmentStatus = async (req, res) => {
  const { id, serviceId, appointmentStatus, itemId, comment } = req.body;

  

  const { userId } = req.user;

  

  try {
    const sharepointResponse = await updateSharePointAppointment({
      serviceId,
      itemId,
      appointmentStatus,
      comment,
    });

    if (!sharepointResponse.success) {
      return res.status(400).json({ error: "Failed to update SharePoint list." });
    }
    const response = await updateGismaAppointmentStatusFunc({
      id,
      appointmentStatus,
      comment,
      userId,
    });

    

    if (response.success) {
      return res.status(200).json({ message: response.message });
    } else {
      return res.status(400).json({ error: response.message });
    }
  } catch (error) {
    console.error("Error updating booking status:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getGismaAppointmentHistory = async (req, res) => {
  const { sno } = req.params;

  try {

    const response = await getGismaAppointmentHistoryFunc({ sno });

    if (!response.success) {
      return res.status(400).json({
        error: response.message,
        details: response.error
      });
    }

    return res.status(200).json({
      message: response.message,
      data: response.data
    });
  } catch (error) {
    console.error("Unexpected Error in getGismaAppointmentHistory:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};






module.exports = { getGismaAppointments, updateGismaAppointmentStatus, getGismaAppointmentHistory };
