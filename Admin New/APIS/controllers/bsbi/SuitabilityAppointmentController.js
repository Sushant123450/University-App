const { fetchBsbiSuitabilityAppointments, updateSharePointSuitabilityAppointment, updateBsbiSuitabilityAppointmentStatusFunc, getBsbiSuitabilityAppointmentHistoryFunc } = require("../../data/bsbi/SuitabilityAppointment.js");


const getBsbiSuitabilityAppointments = async (req, res) => {
    try {
        const {
            sno,
            email,
            currentPage = 1,
            limit,
            sortField = 'id',
            sortOrder = 'DESC',
        } = req.body;

        const { bookings, total } = await fetchBsbiSuitabilityAppointments({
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

const updateBsbiSuitabilityAppointmentStatus = async (req, res) => {
    const { serviceId, id, matriculationStatus, studentDeferralStatus, itemId, comment } = req.body;
    const { userId } = req.user;

    try {
        const sharepointResponse = await updateSharePointSuitabilityAppointment({
            serviceId,
            itemId,
            matriculationStatus,
            studentDeferralStatus,
            comment,
        });

        if (!sharepointResponse.success) {
            return res.status(400).json({ error: "Failed to update SharePoint list." });
        }
        const response = await updateBsbiSuitabilityAppointmentStatusFunc({
            id,
            matriculationStatus,
            studentDeferralStatus,
            comment,
            userId,

        });

        console.log("Update Response:", response);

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

const getBsbiSuitabilityAppointmentHistory = async (req, res) => {
    const { sno } = req.params;

    try {

        const response = await getBsbiSuitabilityAppointmentHistoryFunc({ sno });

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
        console.error("Unexpected Error in getBsbiAppointmentHistory:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};
module.exports = { getBsbiSuitabilityAppointments, updateBsbiSuitabilityAppointmentStatus, getBsbiSuitabilityAppointmentHistory }