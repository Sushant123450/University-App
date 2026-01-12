const { pool } = require("../../config/database");

const formatDate = async (isoDate) => {
    const [year, month, day] = isoDate.split("-");
    return `${day}-${month}-${year}`;
  };

async function bsbiLoginService(matriculationNumber, dateOfBirth) {

    const formatedDate = await formatDate(dateOfBirth);
    try {
      const [rows] = await pool.execute(
        `SELECT id, CONCAT(First_Name, ' ', Surname) AS name, Email_Address as email, Location as location
        FROM BsbiStudents
        WHERE sno = ? AND Date_Of_birth = ?
        LIMIT 1`,
        [matriculationNumber, formatedDate]
      );
      
 

      if (rows.length > 0) {
        const user = rows[0];
        // const serviceId = await getBsbiServiceId(matriculationNumber);
        
        return {
          userRecord: {
            id: user.id,
            matriculationNumber,
            dateOfBirth,
            location: user.location,
            email: user.email,
            name: user.name
          }
        };
      } else {
        return { message: 'Application not found or not ready for enrollment. Please get in touch with your agent or Programme Consultant.', userRecord: null };
      }
    } catch (error) {
      console.error('Error during login:', error);
      return { message: 'Application not found or not ready for enrollment. Please get in touch with your agent or Programme Consultant.', userRecord: null };
    }
  }

const getBsbiServiceId = async (sno) => {
    try {
        const query = `
       SELECT Location, Partner, Visa_Status, Application_Name 
      FROM BsbiStudents 
      WHERE sno = ?
      `;

        const [rows] = await pool.execute(query, [sno]);

        if (!rows || rows.length === 0) {
            return null;
        }

        const { Location, Partner, Visa_Status, Application_Name } = rows[0];

        let serviceType = ['Granted', 'Resident permit for another purpose/Institute', 'EU / Visa free country / No visa needed/Arranged upon arrival'].includes(Visa_Status?.trim()) ? 'campus' : 'online';

        let country;
        switch (Location) {
          case 'Barcelona': country = 'Spain'; break;
          case 'Paris': country = 'Paris'; break;
          case 'Hamburg': country = 'Hamburg'; break;
          default: country = 'Berlin'; break;
        }
    
        const isAppName = Application_Name?.includes('Spanish') || false;
        
        if (Partner === 'CUC') {
            country = 'CUC';
          }
      
          let serviceId = null;
      
          const mapping = {
            'online_CUC': '0d5d5915-3d70-4072-8981-2c0811c1b0c0',
            'campus_CUC': '1b91d348-574e-40e9-93f4-fbcb55b7e86b',
            'online_Paris': '659d87d9-d463-460f-83c7-6ec101566710',
            'campus_Paris': '7873810f-74ca-4b46-a676-7a92ce7c2e65',
            'online_Spain_true': '5926ed1c-f66d-41e2-9198-e3e8caff0cc7',
            'campus_Spain_true': '71c61ac7-2043-4fbb-8d15-4cbc870d47bd',
            'online_Spain_false': '188d3f2f-0b4f-4c51-911c-0ff858a1ac1f',
            'campus_Spain_false': '54ae5aca-1f85-4c51-a983-8f0eb73aed85',
            'online_Hamburg': '4afbcf73-9304-4a11-ad04-68d785f0b443',
            'campus_Hamburg': '18240675-229a-49c4-8028-f87db449df2d',
            'online_Berlin': '90ab8d6c-80b3-4247-90ab-74b8eb11e476',
            'campus_Berlin': '5b6acff2-662b-4cfb-8601-fd84403d3ffe',
          };
      
          if (country === 'Spain') {
            serviceId = mapping[`${serviceType}_Spain_${isAppName}`];
          } else {
            serviceId = mapping[`${serviceType}_${country}`];
          }
          
          return serviceId;

    } catch (error) {
        console.error("Error fetching list id:", error.message);
        return null;
    }
};

module.exports = {
    getBsbiServiceId,
    bsbiLoginService
}