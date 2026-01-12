import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../../components/Button';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import { CiCircleCheck } from "react-icons/ci";
import { IoCalendarOutline } from "react-icons/io5"
import { CiClock2 } from "react-icons/ci";
import { PiUserThin } from "react-icons/pi";
import { CiGlobe } from "react-icons/ci";
import { ButtonLoader } from '../../components/Loader';
import axiosInstance from '../../utils/axiosInterceptor';
import useLogout from '../../helper/auth';

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [staffMembers, setStaffMembers] = useState([]);
  const [bookingId, setBookingId] = useState();
  const [loading, setLoading] = useState(false);
  const [booking,setbooking] =useState([]);
  const [error,setError]=useState(null);
  const handleLogout = useLogout();



  const getQueryParam = (param) => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get(param);
  };
 
  const appointmentId = getQueryParam('id');

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        
        const response = await axiosInstance.get(`/booking/details?appointmentId=${appointmentId}`);
        setbooking(response.data[0]);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching Booking booking:', error.response ? error.response.booking : error.message);
        setError(error.message || 'An error occurred');
        setLoading(false);
      }
    };

    fetchBooking();
  }, []);
  
  const startDate = moment(booking.bookingDateTime).format('dddd, MMMM Do YYYY');

  
      const startTime = moment(booking.bookingDateTime)
        .format('h:mm A');

        

  if (!booking) {
    return <p>Loading...</p>;
  } 

  const handleReschedule = () => {
    setLoading(true);
    
    navigate(`/reschedule?id=${appointmentId}`);
    setLoading(false);
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post( `/booking/cancel/${appointmentId}`);

      if (response.status === 200) {
            setLoading(false);
            navigate('/appointment', { state: { isRebook: true, item_id: booking.itemId } });
      } else {
        setLoading(false);
        alert('Failed to cancel the appointment. Please try again.');
      }
    } catch (error) {
      setLoading(false);
      console.error('Error while cancelling the booking:', error.response ? error.response.booking : error.message);
      alert('An error occurred while cancelling your appointment.');
    }
  };


  return (
    <div className="flex flex-col min-h-screen w-full max-w-5xl mx-auto " style={{
      fontFamily: 'WF-Segoe-UI-Light, Segoe UI Light, Segoe WP Light, Segoe UI, Tahoma, Arial, Sans-Serif',
    }}>
      <div className="bg-white px-20 pt-10 shadow-md flex-1 ">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold">Gisma Suitability Interview Booking</h1>
          <p className="bg-green-100 text-grey-700 p-2 rounded mt-4 flex items-center justify-center space-x-2">
            <CiCircleCheck />
            <span>Thank you for booking with us! You will get a confirmation message in email shortly.</span>
          </p>
          <hr className="border-t-2 border-gray-700 mt-4" />
        </div>

        <div className="text-center mb-10 mt-4">
          <h2 className="text-lg text-gray-600 ">Upcoming booking for {booking.name}</h2>
          <h3 className="text-lg text-gray-600 font-bold">{booking.serviceName}</h3>
        </div>

        <div className="flex space-x-6">
          <div className="space-y-4 flex-1">
            <p className="text-lg text-gray-600 flex items-center">
              <IoCalendarOutline /> <span className="ml-2">{startDate}</span>
            </p>
            <p className="text-lg text-gray-600 flex items-center">
              <CiClock2 /> <span className="ml-2">{startTime}</span>
            </p>
            <p className="text-lg text-gray-600 flex items-center">
              <PiUserThin /> <span className="ml-2">{booking.staffAssigned}</span>
            </p>
          </div>

          <div className="w-px bg-gray-300"></div>

          <div className="flex flex-col justify-center space-y-4 flex-1">
            <Button
              text="Reschedule"
              onClick={handleReschedule}
              className="bg-gray-700 text-white hover:bg-gray-600"
            />
            <button
              text="Cancel booking"
              onClick={handleCancel}
              className="bg-gray-700 text-white hover:bg-gray-600 p-2 w-full text-center rounded-md"
            >
              {loading ? <ButtonLoader /> : 'Cancel booking'}
            </button>  
            <button
              text="Logout"
              onClick={handleLogout}
              className="bg-gray-700 text-white hover:bg-gray-600 p-2 w-full text-center rounded-md"
            >
           {'Logout'}
            </button>  
          </div>

          
        </div>

        <p className="text-md text-gray-600 text-center mt-10 flex items-center justify-center">
          <CiGlobe className="mr-2" />
          All times are in (UTC+01:00) Amsterdam, Berlin, Bern, Rome, Stockholm, Vienna
        </p>
      </div>
      <footer className="bg-[#323130] text-[#c8c8c8] text-center" style={{
        padding: '24px 80px',
        fontFamily: 'WF-Segoe-UI-Semilight, Segoe UI Semilight, Segoe WP Semilight, Segoe UI, Tahoma, Arial, Sans-Serif',
      }}>
        <p className="text-lg">
          <br />
          The Policies and Practises of Gisma Suitability Interview Booking apply to the use of your booking
        </p>
        <hr className="border-gray-600 my-4" />
        <div className="justify-center space-x-4 text-md">
          <p><span>Powered by GISMA University</span></p>
          <p><span>© 2025 GISMA</span></p>
        </div>
      </footer>
      
    </div>

  );
};

export default BookingConfirmation;