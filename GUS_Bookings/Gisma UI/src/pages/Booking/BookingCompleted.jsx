import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { CiCircleCheck } from "react-icons/ci";
import { IoCalendarOutline } from "react-icons/io5";
import { CiClock2 } from "react-icons/ci";
import { PiUserThin } from "react-icons/pi";
import { CiGlobe } from "react-icons/ci";
import axiosInstance from '../../utils/axiosInterceptor';
import moment from 'moment';
import { ButtonLoader } from '../../components/Loader';
import useLogout from '../../helper/auth';

const BookingCompleted = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true); 
  const [error, setError] = useState(null);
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
        
        if (response.data.length > 0) {
          setBooking(response.data[0]);
        } else {
          setError("No booking found.");
        }
        
      } catch (error) {
        console.error('Error fetching booking:', error.response ? error.response.data : error.message);
        setError(error.message || 'An error occurred');
      } finally {
        setLoading(false); // Ensure loading is set to false after fetching
      }
    };

    fetchBooking();
  }, [appointmentId]);

  // Show loading message
  if (loading) {
    return <p className="text-center text-gray-600">Loading...</p>;
  }

  // Show error message
  if (error) {
    return <p className="text-center text-red-600">{error}</p>;
  }

  // Ensure booking is not null before accessing its properties
  if (!booking) {
    return <p className="text-center text-gray-600">No booking data available.</p>;
  }

  const startDate = moment(booking.bookingDateTime).format('dddd, MMMM Do YYYY');
  const startTime = moment(booking.bookingDateTime).utc().format('h:mm A');

  return (
    <div className="flex flex-col min-h-screen w-full max-w-5xl mx-auto" style={{
      fontFamily: 'WF-Segoe-UI-Light, Segoe UI Light, Segoe WP Light, Segoe UI, Tahoma, Arial, Sans-Serif',
    }}>
      <div className="bg-white px-20 pt-10 shadow-md flex-1">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold">Gisma Suitability Interview Booking</h1>
          <p className="bg-green-100 text-grey-700 p-2 rounded mt-4 flex items-center justify-center space-x-2">
            <CiCircleCheck />
            <span> Thank you for booking with us! Your booking has been successfully completed.</span>
          </p>
          <hr className="border-t-2 border-gray-700 mt-4" />
        </div>

        <div className="text-center mb-10 mt-4">
          <h2 className="text-lg text-gray-600 ">Completed booking with {booking.name}</h2>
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
                      
                      <button
                        text="Logout"
                        onClick={handleLogout}
                        className="bg-gray-700 text-white hover:bg-gray-600 p-2 w-full text-center rounded-md"
                      >
                        {loading ? <ButtonLoader /> : 'Logout'}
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
          The Policies and Practices of Gisma Suitability Interview Booking apply to the use of your data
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

export default BookingCompleted;
