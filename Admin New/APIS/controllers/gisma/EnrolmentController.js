const { fetchGismaEnrolment } = require("../../data/gisma/Enrolment.js");

const getGismaEnrolment = async (req, res) => {
    try {
        const {
            sno,
            email,
            currentPage = 1,
            limit,
            sortField = 'id',
            sortOrder = 'DESC',
        } = req.body;

        const { students, total } = await fetchGismaEnrolment({
            sno,
            email,
            currentPage,
            limit,
            sortField,
            sortOrder,
        });

        res.json({ students, total });
    } catch (error) {
        console.error("Error fetching Gisma Enrollment:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = { getGismaEnrolment };