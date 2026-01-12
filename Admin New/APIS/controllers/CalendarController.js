const { BookingCalendarGetURL } = require("../utils/helper/global");
const { getToken } = require("../utils/helper/token");
const axios = require('axios');


const getBookingCalendar = async (req, res) => {
    const { startDate, endDate } = req.query;
    
    const token = await getToken();
  
    const params = {
      start: startDate,
      end: endDate,
    };
  
    try {
      const response = await axios.get(BookingCalendarGetURL, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Prefer': `outlook.timezone="India Standard Time"`
        },
        params: params,
      });
  
      const calendarData = response.data.value;
      
  
      const enhancedCalendarData = calendarData.map(cal => {
        // Convert UTC startDateTime and endDateTime to IST
        const convertToIST = (utcDateTime) => {
            const date = new Date(utcDateTime);
            return date.toLocaleString('en-US');
          };
  
        return {
          id: cal.id,
          customerName: cal.customerName,
          serviceId: cal.serviceId,
          serviceName: cal.serviceName,
          duration: cal.duration,
          startDateTime: convertToIST(cal.startDateTime.dateTime),
          endDateTime: convertToIST(cal.endDateTime.dateTime),
          staffMemberIds: cal.staffMemberIds,
        };
      });
  
      return res.status(200).json(enhancedCalendarData);
    } catch (error) {
      console.error('Error fetching Calendar Data:', error.response ? error.response.data : error.message);
      res.status(500).json({ message: error.message });
    }
  };

  module.exports = { getBookingCalendar }