const { pool } = require("../../config/database");

const getBsbiServiceId = async (sno, location, isInCountry) => {

    try {
        const query = `
       SELECT Partner, Application_Name 
      FROM BsbiStudents 
      WHERE sno = ? LIMIT 1
      `;

        const [rows] = await pool.execute(query, [sno]);

        if (!rows || rows.length === 0) {
            return null;
        }

        const {Partner, Application_Name } = rows[0];
        const normalizedLocation = location.trim().toLowerCase();
        const normalizedPartner = Partner?.trim().toLowerCase();
        const normalizedAppName = Application_Name?.trim().toLowerCase();
        const appIncludesSpanish = normalizedAppName?.includes("spanish");
        const isPartnerCUC = normalizedPartner.includes('cuc');

        const rules = [
            {
                location: "berlin",
                isPartnerCUC: true,
                isInCountry: true,
                appIncludesSpanish:false,
                serviceId: "1b91d348-574e-40e9-93f4-fbcb55b7e86b"
            },
            {
                location: "berlin",
                isPartnerCUC: true,
                isInCountry: false,
                appIncludesSpanish:false,
                serviceId: "0d5d5915-3d70-4072-8981-2c0811c1b0c0"
            },
            {
                location: "berlin",
                isPartnerCUC: false,
                isInCountry: false,
                appIncludesSpanish:false,
                serviceId: "90ab8d6c-80b3-4247-90ab-74b8eb11e476"
            },
            {
                location: "berlin",
                isPartnerCUC: false,
                isInCountry: true,
                appIncludesSpanish:false,
                serviceId: "5b6acff2-662b-4cfb-8601-fd84403d3ffe"
            },
            {
                location: "barcelona",
                isPartnerCUC: false,
                isInCountry: true,
                appIncludesSpanish:false,
                serviceId: "54ae5aca-1f85-4c51-a983-8f0eb73aed85"
            },
            {
                location: "barcelona",
                isPartnerCUC: false,
                isInCountry: false,
                appIncludesSpanish:false,
                serviceId: "188d3f2f-0b4f-4c51-911c-0ff858a1ac1f"
            },
            {
                location: "barcelona",
                isPartnerCUC: false,
                isInCountry: false,
                appIncludesSpanish:true,
                serviceId: "5926ed1c-f66d-41e2-9198-e3e8caff0cc7"
            },
            {
                location: "barcelona",
                isPartnerCUC: false,
                isInCountry: true,
                appIncludesSpanish:true,
                serviceId: "71c61ac7-2043-4fbb-8d15-4cbc870d47bd"
            },
            {
                location: "paris",
                isPartnerCUC: false,
                isInCountry: true,
                appIncludesSpanish:false,
                serviceId: "7873810f-74ca-4b46-a676-7a92ce7c2e65"
            },
            {
                location: "paris",
                isPartnerCUC: false,
                isInCountry: false,
                appIncludesSpanish:false,
                serviceId: "659d87d9-d463-460f-83c7-6ec101566710"
            },
            {
                location: "hamburg",
                isPartnerCUC: false,
                isInCountry: true,
                appIncludesSpanish:false,
                serviceId: "18240675-229a-49c4-8028-f87db449df2d"
            },
            {
                location: "hamburg",
                isPartnerCUC: false,
                isInCountry: false,
                appIncludesSpanish:false,
                serviceId: "4afbcf73-9304-4a11-ad04-68d785f0b443"
            },
        ];

        const match = rules.find(rule =>
            rule.location === normalizedLocation &&
            rule.isPartnerCUC === isPartnerCUC &&
            rule.isInCountry === isInCountry &&
            rule.appIncludesSpanish === appIncludesSpanish
        );


        return match?.serviceId;

    } catch (error) {
        console.error("Error fetching service id:", error.message);
        return null;
    }
};

module.exports = {
    getBsbiServiceId
}