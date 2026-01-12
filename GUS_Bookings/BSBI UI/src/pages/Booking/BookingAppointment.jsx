import React, { useEffect, useState } from 'react';
import { StaticDatePicker } from '@mui/x-date-pickers/StaticDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { addDays, endOfDay, isAfter, isBefore, isWithinInterval, parseISO, startOfDay } from 'date-fns';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import { Divider } from '@mui/material';
import moment from 'moment-timezone';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUserToken } from '../../utils/GetToken';
import Logo from "../../assets/Logo.png";
import { ButtonLoader, CircularLoader } from '../../components/Loader';
import { CiGlobe } from "react-icons/ci";
import { encryptData } from '../../utils/AESencryption';
import axiosInstance from '../../utils/axiosInterceptor';
import { parseISODuration, parseLeadTime, parseMaxAdvance, parseMinLeadTime } from '../../utils/common';

const BookingAppointment = () => {
  const location = useLocation();
  const { isRebook, item_id } = location.state || {};
  const navigate = useNavigate();
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffMembers, setStaffMembers] = useState([]);
  const [services, setServices] = useState([]);
  const [availableSlotsWithIds, setAvailableSlotsWithIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState(null);
  const [timeSlotInterval, setTimeSlotInterval] = useState(null);
  const [defaultDuration, setDefaultDuration] = useState(null);
  const [maxLeadTime, setMaxLeadTime] = useState(null);
  const [minLeadTime, setMinLeadTime] = useState('PT0S');
  const [selectedDate, setSelectedDate] = useState(null);

  const [customQuestionId, setCustomQuestionId] = useState(null);
  const [userDetails, setUserDetails] = useState({
    matriculationNumber: '',
    name: '',
    email: '',
    address: '',
    phone: '',
  });
  const [notes, setNotes] = useState('');
  const [timeslots, setTimeSlots] = useState([]);

  useEffect(() => {

    if (minLeadTime !== undefined) {
      const today = new Date();
      const minDays = parseMinLeadTime(minLeadTime);
      const defaultDate = addDays(today, minDays);
      setSelectedDate(defaultDate);
    }
  }, [minLeadTime]);

  const generateDynamicTimeSlots = (
    staffStartDateTime,
    staffEndDateTime,
    timeSlotInterval,
    serviceSlots = [],
  ) => {
    const slots = [];
  
    const leadTime = parseISODuration(minLeadTime || 'PT0S');
    let currentTimeWithLead = moment().tz('Europe/Berlin');
  
  if ((leadTime.days || 0) > 0 && (leadTime.hours || 0) === 0 && (leadTime.minutes || 0) === 0 && (leadTime.seconds || 0) === 0) {
    currentTimeWithLead = currentTimeWithLead
      .add(leadTime.days, 'days')
      .startOf('day');
  } else {
    currentTimeWithLead = currentTimeWithLead
      .add(leadTime.days || 0, 'days')
      .add(leadTime.hours || 0, 'hours')
      .add(leadTime.minutes || 0, 'minutes')
      .add(leadTime.seconds || 0, 'seconds');
  }
  
  
    const staffStart = moment.tz(staffStartDateTime, 'Europe/Berlin');
    const staffEnd = moment.tz(staffEndDateTime, 'Europe/Berlin');
    const date = staffStart.format('YYYY-MM-DD');
  
    let slotStart = staffStart.clone();
  
    if (serviceSlots.length > 0) {
      const earliestServiceSlot = serviceSlots
        .map(s => moment.tz(`${date}T${s.startTime}`, 'Europe/Berlin'))
        .sort((a, b) => a - b)[0];
  
      slotStart = moment.max(slotStart, earliestServiceSlot);
    }
  
    while (slotStart.clone().add(timeSlotInterval, 'minutes').isSameOrBefore(staffEnd)) {
      const slotEnd = slotStart.clone().add(timeSlotInterval, 'minutes');
  
      if (slotEnd.isAfter(staffEnd)) {
        slotStart.add(timeSlotInterval, 'minutes');
        continue;
      }
  
      const isWithinServiceWindow = serviceSlots.length === 0 || serviceSlots.some(({ startTime, endTime }) => {
        const serviceStart = moment.tz(`${date}T${startTime}`, 'Europe/Berlin');
        const serviceEnd = moment.tz(`${date}T${endTime}`, 'Europe/Berlin');
        return slotStart.isSameOrAfter(serviceStart) && slotEnd.isSameOrBefore(serviceEnd);
      });
  
      if (
        slotStart.isSameOrAfter(currentTimeWithLead) &&
        isWithinServiceWindow
      ) {
        slots.push({
          start: slotStart.format('h:mm A'),
          end: slotEnd.format('h:mm A')
        });
      }
  
      slotStart.add(timeSlotInterval, 'minutes');
    }
  
    return slots;
  };

  const [selectedService, setSelectedService] = useState(null);
  const [allServices, setAllServices] = useState(null);
  const handleServiceChange = (e) => {
    const selectedId = e.target.value;
    const selectedService = allServices.find(service => service.id === selectedId);
    setSelectedService(selectedService);
  };


  const handleTimeChange = (time) => setSelectedTime(time);
  const handleStaffChange = (e) => {
    const selectedStaffMember = JSON.parse(e.target.value);
    setSelectedStaff(selectedStaffMember);
  };
  const handleInputChange = (e) =>
    setUserDetails({ ...userDetails, [e.target.name]: e.target.value });
  const handleNotesChange = (e) => setNotes(e.target.value);
  const handleTimeZoneChange = (e) => setTimeZone(e.target.value);

  const handleBooking = async () => {
    setLoader(true);

    let foundStaff;
    try {

      const startDateTime = moment(selectedDate)
        .set('hour', moment(selectedTime, 'h:mm A').hour())
        .set('minute', moment(selectedTime, 'h:mm A').minute())
        .set('second', moment(selectedTime, 'h:mm A').second())
        .format('YYYY-MM-DD[T]HH:mm:ss');

      const endDateTime = moment(startDateTime).add(defaultDuration, 'minutes').format('YYYY-MM-DD[T]HH:mm:ss');

      let availableStaffIds = [];

      availableSlotsWithIds.forEach(staff => {
        const hasSlot = staff.slots.some(slot => slot.start === selectedTime);
        if (hasSlot) {
          availableStaffIds.push(staff.staffId);
        }
      });

      let staffId = null;

      if (availableStaffIds.length > 1) {
        const randomIndex = Math.floor(Math.random() * availableStaffIds.length);
        staffId = availableStaffIds[randomIndex];
      } else if (availableStaffIds.length === 1) {
        staffId = availableStaffIds[0];
      }

     

      foundStaff = staffMembers.find(staff => staff.id == staffId);

      if (!foundStaff) {
        alert("The selected staff member could not be found. Please try again.");
        setLoader(false);
        return;
      }

      setSelectedStaff(foundStaff);

      const requestBody = {
        "staffMemberIds": [staffId],
        "customerName": userDetails.name,
        "customerEmailAddress": userDetails.email,
        "customerPhone": userDetails.phone,
        "customerNotes": notes,
        "serviceId": selectedService.id,
        "maximumAttendeesCount": 1,
        "filledAttendeesCount": 1,
        "startDateTime": {
          "@odata.type": "#microsoft.graph.dateTimeTimeZone",
          "dateTime": startDateTime,
          "timeZone": "W. Europe Standard Time"
        },
        "endDateTime": {
          "@odata.type": "#microsoft.graph.dateTimeTimeZone",
          "dateTime": endDateTime,
          "timeZone": "W. Europe Standard Time"
        },
        "staffName": foundStaff.name,
        "sno": userDetails.matriculationNumber,
        "isRebook": isRebook,
        "itemId": item_id,
        "serviceName": selectedService.serviceName,
        "customQuestionId": customQuestionId
      };

      const encryptedBody = encryptData(requestBody);

      const response = await axiosInstance.post(`/booking/create`, { 'bookingData': encryptedBody });

      if (response.status === 201) {
        setLoader(false);
        navigate(`/confirmation?id=${response.data.appointmentId}`);
      } else {
        alert("Failed to create booking. Please try again.");
        setLoader(false);
        return;
      }

    } catch (error) {
      alert("An error occurred during the booking process. Please try again.");
      console.error('Error during booking process:', error.response ? error.response.data : error.message);
      setLoader(false);
      return;
    }
  };

  useEffect(() => {
    const usertoken = getUserToken();
    setUserDetails({
      matriculationNumber: usertoken.matriculationNumber,
      name: usertoken.name,
      email: usertoken.email
    });
  }, []);


  useEffect(() => {
    const fetchStaffMembers = async () => {

      try {
        const response = await axiosInstance.get(`/booking/staffMembers/get`);
        const staffData = response.data;

        setStaffMembers(staffData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching staff members:', error.response ? error.response.data : error.message);
        setError(error.message || 'An error occurred');
        setLoading(false);
      }
    };

    fetchStaffMembers();
  }, []);

  const getDayName = (date) => {
    return moment(date).format('dddd').toLowerCase();
  };

  const getServiceTImeSlot = (generalAvailability, selectedDate, notBookableDates) => {
    const selectedDay = getDayName(selectedDate);
    const normalizedSelectedDate = startOfDay(selectedDate);

    if (notBookableDates.length > 0) {
      const isNotBookable = notBookableDates.some(range => {
        const start = startOfDay(parseISO(range.startDate));
        const end = startOfDay(addDays(parseISO(range.endDate), 1));  
        return (
          normalizedSelectedDate >= start &&
          normalizedSelectedDate < end
        );
      });

      if (isNotBookable) {
        return []; 
      }
    }

    if (generalAvailability.businessHours.length > 0) {
      const businessDay = generalAvailability.businessHours.find(businessHour => businessHour.day === selectedDay);
      if (businessDay && businessDay.timeSlots.length > 0) {
        return businessDay.timeSlots;
      } else {
        return [];
      }
    }
};

  function convertToMoment(timeStr) {
    return moment(timeStr, ['h:mm A', 'HH:mm:ss']);
  }

  function getAvailableSlots(serviceSlots, staffAvailability) {
    return serviceSlots.flatMap(slot => {
      const serviceStart = convertToMoment(slot.startTime);
      const serviceEnd = convertToMoment(slot.endTime);

      return staffAvailability.filter(staffSlot => {
        const staffStart = convertToMoment(staffSlot.start);
        return staffStart.isBetween(serviceStart, serviceEnd, null, '[)');
      });
    });
  }


  useEffect(() => {
    const getStaffAndServiceAvailability = async () => {
      setLoading(true);
      setTimeSlots([]);

      const serviceUrl = `/booking/servicebyId/get/${selectedService.id}`;
      const staffUrl = `/booking/staff/availability`;

      const startDateTime = moment(selectedDate).startOf('day').format('YYYY-MM-DD[T]HH:mm:ss');
      const endDateTime = moment(selectedDate).endOf('day').format('YYYY-MM-DD[T]HH:mm:ss');

      let staffIds;

      try {
        const serviceResponse = await axiosInstance.get(serviceUrl, {
        });

        const notBookableDates = serviceResponse.data.schedulingPolicy.customAvailabilities
          && serviceResponse.data.schedulingPolicy.customAvailabilities.length > 0
          ? serviceResponse.data.schedulingPolicy.customAvailabilities
            .filter(item => item.availabilityType === "notBookable")
            .map(item => ({ startDate: item.startDate, endDate: item.endDate }))
          : [];


        const defaultDuration = serviceResponse.data.defaultDuration;
        const formattedDuration = await parseLeadTime(defaultDuration) || 30;
        setDefaultDuration(formattedDuration);

        const timeSlotInterval = serviceResponse.data.schedulingPolicy.timeSlotInterval || 30;
        setTimeSlotInterval(timeSlotInterval);

        const minLeadTime = serviceResponse.data.schedulingPolicy.minimumLeadTime || 0;
        setMinLeadTime(minLeadTime);

        const maxAdvance = serviceResponse.data.schedulingPolicy.maximumAdvance || 7;
        setMaxLeadTime(maxAdvance);

        const customQuestionId = serviceResponse?.data?.customQuestions?.[0]?.questionId || null;
        setCustomQuestionId(customQuestionId);

        const generalAvailability = serviceResponse.data.schedulingPolicy.generalAvailability;
        const customAvailability = serviceResponse.data.schedulingPolicy.customAvailabilities;
        staffIds = serviceResponse.data.staffMemberIds;
        let serviceAvailableTimeSlots;

        if (generalAvailability.businessHours.length > 0 || notBookableDates.length > 0) {

          serviceAvailableTimeSlots = getServiceTImeSlot(generalAvailability, selectedDate, notBookableDates);

        }

        const requestBody = {
          serviceId: selectedService.id,
          staffIds: staffIds,
          startDateTime: {
            dateTime: startDateTime,
            timeZone: "W. Europe Standard Time"
          },
          endDateTime: {
            dateTime: endDateTime,
            timeZone: "W. Europe Standard Time"
          }
        };

        const staffResponse = await axiosInstance.post(staffUrl, requestBody);

        const availabilityItems = staffResponse.data.value.flatMap(item => item.availabilityItems || []);

        const currentTime = moment().tz('Europe/Berlin');

        const availableStaffSlots = availabilityItems
          .filter(item => item.status === 'available' && moment(item.startDateTime.dateTime))
          .map(item => ({
            startDateTime: item.startDateTime.dateTime,
            endDateTime: item.endDateTime.dateTime,
          }));

        const slotsFromStaff = availableStaffSlots.flatMap(slot => generateDynamicTimeSlots(slot.startDateTime, slot.endDateTime, timeSlotInterval,serviceAvailableTimeSlots));


        const distinctStaffSlots = Array.from(new Set(slotsFromStaff.map(slot => JSON.stringify(slot))))
          .map(slot => JSON.parse(slot));

        const sortedStaffSlots = distinctStaffSlots.sort((a, b) => {
          const timeToMinutes = time => {
            const [hours, minutes] = time.match(/\d+/g).map(Number);
            const isPM = time.includes('PM');
            const adjustedHours = (hours % 12) + (isPM ? 12 : 0);
            return adjustedHours * 60 + minutes;
          };

          return timeToMinutes(a.start) - timeToMinutes(b.start);
        });

        const staffWithAvailableSlots = staffResponse.data.value.map(staff => {
          const staffSlots = staff.availabilityItems
            .filter(item => item.status === 'available' && moment.tz(item.startDateTime.dateTime, 'Europe/Berlin').isAfter(currentTime))
            .map(item => ({
              startDateTime: item.startDateTime.dateTime,
              endDateTime: item.endDateTime.dateTime,
            }));

          const generatedSlots = staffSlots.flatMap(slot => generateDynamicTimeSlots(slot.startDateTime, slot.endDateTime, timeSlotInterval,serviceAvailableTimeSlots));

          const distinctStaffSlots = Array.from(
            new Set(generatedSlots.map(slot => JSON.stringify(slot)))
          ).map(slot => JSON.parse(slot));

          const sortedStaffSlots = distinctStaffSlots.sort((a, b) => {
            const timeToMinutes = time => {
              const [hours, minutes] = time.match(/\d+/g).map(Number);
              const isPM = time.includes('PM');
              const adjustedHours = (hours % 12) + (isPM ? 12 : 0);
              return adjustedHours * 60 + minutes;
            };

            return timeToMinutes(a.start) - timeToMinutes(b.start);
          });

          return {
            staffId: staff.staffId,
            slots: sortedStaffSlots
          };
        });

        setAvailableSlotsWithIds(staffWithAvailableSlots);

        let finalAvailableSlots;

        if (serviceAvailableTimeSlots != null) {
          finalAvailableSlots = getAvailableSlots(serviceAvailableTimeSlots, sortedStaffSlots);
        }
        else {
          finalAvailableSlots = sortedStaffSlots;
        }

        if (finalAvailableSlots.length === 0) {
          setTimeSlots([]);
          setError("No slots available for the selected service and staff.");
        } else {
          setTimeSlots(finalAvailableSlots);
        }

      } catch (error) {
        console.error('Error fetching staff and service availability:', error.response ? error.response.data : error.message);
        setError('Failed to fetch staff and service availability');
        setLoading(false);
      }
      finally {
        setLoading(false);
      }
    };

    if (selectedService) {
      getStaffAndServiceAvailability();
    }
  }, [staffMembers, selectedDate, selectedService]);


  useEffect(() => {
    const fetchServices = async () => {

      try {
        const response = await axiosInstance.get(
          `/booking/services/get`,
        );

        const serviceData = response.data;

        setAllServices(serviceData);
        if (serviceData.length > 0) {
          const serviceId = sessionStorage.getItem('serviceId');
          const matchingService = serviceData.find(
            service => service.id === serviceId
          );
          setSelectedService(matchingService);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching services:', error.response ? error.response.data : error.message);
        setError(error.message || 'An error occurred');
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className="shadow-lg mx-auto bg-white w-full max-w-5xl" style={{
      fontFamily: 'WF-Segoe-UI-Light, Segoe UI Light, Segoe WP Light, Segoe UI, Tahoma, Arial, Sans-Serif',
    }}>
      {/* Header */}
      <div className="text-center mt-4 flex flex-col justify-center items-center gap-5">
        <img className="w-[150px] rounded-[20px]" src={Logo} alt="MSL Bookings Logo" />
        <h1 className="text-4xl font-extrabold">BSBI Registrations</h1>
      </div>
      {/* Service Info Card */}
      <div className="max-w-lg mx-auto mb-6">
        <div className="bg-[#3F4B61] text-white p-6 flex justify-between items-center mt-4 ">
          <div>
            <h2 className="text-lg font-semibold mb-1">
              {selectedService ? selectedService.serviceName : 'Select a Service'}
            </h2>
            <p className="text-sm">{defaultDuration ? defaultDuration : '30'} minutes</p>
          </div>
          <span role="img" aria-label="icon"><CiGlobe /></span>
        </div>

      </div>

      <Divider />

      {/* Selected Date and Time */}
      {selectedDate && (
        <div className="text-center mt-4 mb-4">
          <p className="text-xl text-gray-600 font-medium">
            <span className="font-semibold">{format(selectedDate, 'MMMM dd')}</span>
            {selectedTime && (
              <span className="font-semibold">, {selectedTime}</span>
            )}
          </p>
        </div>
      )}

      <div className="flex flex-col sm:items-center md:flex-row md:justify-center items-center">
        <div className="flex flex-col items-center" style={{ width: '400px' }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <StaticDatePicker
              displayStaticWrapperAs="desktop"
              openTo="day"
              value={selectedDate}
              onChange={(date) => {
                setSelectedDate(date);
                setSelectedTime(null);
              }}
              shouldDisableDate={(date) => {
                const today = startOfDay(new Date());
                const checkDate = startOfDay(date);
                const minDays = parseMinLeadTime(minLeadTime);
                const maxDays = parseMaxAdvance(maxLeadTime) || 7;

                const minimumBookingDate = addDays(today, minDays);
                const maximumBookingDate = addDays(today, maxDays);

                const dayOfWeek = date.getDay();

                return (
                  isBefore(checkDate, startOfDay(minimumBookingDate)) ||
                  isAfter(checkDate, startOfDay(maximumBookingDate)) ||
                  dayOfWeek === 0 || dayOfWeek === 6
                );
              }}
              renderInput={(params) => <input {...params} />}
              sx={{
                '.MuiPickersToolbar-root': {
                  color: '#df6767',
                  borderRadius: '2px',
                  borderWidth: '1px',
                  borderColor: '#3F4B61',
                  backgroundColor: '#f0f0f0',
                },
                '.MuiPickersDay-root.Mui-selected': {
                  backgroundColor: '#3F4B61 !important',
                  color: 'white !important',
                },
                '.MuiPickersDay-root.Mui-selected:hover': {
                  backgroundColor: '#3F4B61 !important',
                },
                '.MuiPickersDay-root:hover': {
                  backgroundColor: '#e0e0e0 !important',
                },
              }}
            />
          </LocalizationProvider>

        </div>

        {loading ? <CircularLoader />
          : <div className="flex flex-col  pl-4" style={{ width: '400px' }}>
            <label className="block mb-2 font-medium">Select Time Slot:</label>

            {timeslots.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {timeslots.map((time, index) => (
                  <button
                    key={index}
                    onClick={() => handleTimeChange(time.start)}
                    className={`px-4 py-2 rounded border ${selectedTime === time.start ? 'bg-[#3F4B61] text-white' : 'border-gray-300 text-gray-700'}`}
                  >
                    {time.start}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex p-4 bg-gray-100 text-gray-800 text-center">
                There is no availability on this date. Please choose another one.
              </div>
            )}
          </div>}
      </div>

      <div className="text-center text-gray-900 mt-4 mb-2 flex items-center justify-center">
        <CiGlobe className="mr-2" />
        <span>All times are in (UTC+01:00) Amsterdam, Berlin, Bern, Rome, Stockholm, Vienna</span>
      </div>

      {/* User Details */}
      <div className='px-20'>
        <h3 className="text-xl  text-gray-600 font-medium mb-3 mt-6">Add your details</h3>
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0">
          <div className="flex flex-col space-y-4 md:w-1/2 pr-4">
            <input
              type="text"
              name="matriculationNumber"
              value={userDetails.matriculationNumber}
              onChange={handleInputChange}
              required
              disabled
              placeholder="Matriculation Number *"
              className="w-full p-2 border-b border-gray-200 focus:outline-none focus:border-dotted focus:border-2 focus:border-gray-800 hover:border-gray-400"
            />
            <input
              type="text"
              name="name"
              value={userDetails.name}
              onChange={handleInputChange}
              required
              disabled
              placeholder="First and Last Name *"
              className="w-full p-2 border-b border-gray-200 focus:outline-none focus:border-dotted focus:border-2 focus:border-gray-800 hover:border-gray-400"
            />
            <input
              type="text"
              name="email"
              value={userDetails.email}
              required
              onChange={handleInputChange}
              disabled
              placeholder="Email *"
              className="w-full p-2 border-b border-gray-200 focus:outline-none focus:border-dotted focus:border-2 focus:border-gray-800 hover:border-gray-400"
            />
            <input
              type="text"
              name="phone"
              value={userDetails.phone}
              onChange={handleInputChange}
              placeholder="Phone (optional)"
              className="w-full p-2 border-b border-gray-200 focus:outline-none focus:border-dotted focus:border-2 focus:border-gray-800 hover:border-gray-400"
            />
          </div>

          <div className="md:w-1/2 flex flex-col md:flex-row justify-center">
            <label className="block text-lg font-medium text-gray-700 mb-4">Add any special requests</label>
            <textarea
              value={notes}
              onChange={handleNotesChange}
              placeholder="Add any special requests (optional)"
              className="w-full p-2 border border-gray-200 focus:outline-none focus:border-dotted focus:border-2 focus:border-gray-800 hover:border-gray-600 h-24"
            />
          </div>
        </div>
      </div>

      {/* Book Button */}
      <div className="text-lg text-center mt-6">
        <button
          onClick={handleBooking}
          className="w-72 p-3 bg-gray-600 text-white hover:bg-gray-700"
        >
          {loader ? <ButtonLoader /> : 'Book'}
        </button>
      </div>

      <footer className="bg-[#323130] text-[#c8c8c8] text-center mt-8" style={{
        padding: '24px 80px',
        fontFamily: 'WF-Segoe-UI-Semilight, Segoe UI Semilight, Segoe WP Semilight, Segoe UI, Tahoma, Arial, Sans-Serif',
      }}>
        <p className="text-lg">
          <br />
          The Policies and Practises of BSBI Registrations apply to the use of your data
        </p>
        <hr className="border-gray-600 my-4" />
        <div className="justify-center space-x-4 text-md">
          <p><span>Powered by BSBI University</span></p>
          <p><span>© 2025 BSBI</span></p>
        </div>
      </footer>
    </div>
  );
};

export default BookingAppointment;
