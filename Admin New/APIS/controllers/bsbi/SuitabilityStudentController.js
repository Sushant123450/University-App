const { fetchBsbiSuitabilityStudents } = require("../../data/bsbi/SuitabilityStudent.js");


const getBsbiSuitabilityStudents = async (req, res) => {
    try {
        const {
            sno,
            email,
            currentPage = 1,
            limit,
            sortField = "id",
            sortOrder = "DESC",
        } = req.body;

        const { students, total } = await fetchBsbiSuitabilityStudents({
            sno,
            email,
            currentPage,
            limit,
            sortField,
            sortOrder,
        });

        res.json({ students, total });
    } catch (error) {
        console.error("Error fetching BSBI Suitability students:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = { getBsbiSuitabilityStudents }