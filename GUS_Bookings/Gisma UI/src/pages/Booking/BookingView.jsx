import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import University from "../../assets/gisma-logo.webp";
import axios from 'axios';
import { encryptText } from '../../utils/AESencryption';
import { getToken } from '../../utils/GetToken';
import { apiUrl } from '../../helper/global';
import { ButtonLoader } from '../../components/Loader';
import axiosInstance from '../../utils/axiosInterceptor';


const BookingView = () => {
  const [matriculation, setMatriculation] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');
  const [loader, setLoader] = useState(false);

  const navigate = useNavigate();

  const handleBookingResponse = async (encryptedMatriculation) => {
    try {
      const bookingResponse = await axiosInstance.post(`/booking/get`, {
        matriculationNumber: encryptedMatriculation,
      });

      const booking = bookingResponse.data[0];
      
  
      if (!booking) {
        navigate('/appointment'); 
      } else if (booking.appointmentStatus === "Completed") {
        navigate(`/completed?id=${booking.appointmentId}`);
      } else if (booking.appointmentStatus === "Cancelled" || booking.bookingStatus === "Cancelled") {
        navigate('/appointment', { state: { isRebook: true, item_id:booking.itemId } });
      } else {
        navigate(`/confirmation?id=${booking.appointmentId}`);
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        
        navigate('/appointment');
      } else {
        
        console.error("Error fetching booking details:", error);
      }
    }
  };
  
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoader(true);
    setError('');

    try {
        const encryptedMatriculation = encryptText(matriculation);
        const encryptedDOB = encryptText(dob);

        const response = await axiosInstance.post(`/auth/login`, {
            matriculationNumber: encryptedMatriculation,
            dateOfBirth: encryptedDOB
        });

        if (response.status === 200) {
            const token = response.data.data.token;
            sessionStorage.setItem('authenticated', 'true');
            sessionStorage.setItem('usertoken', token);
            await handleBookingResponse(encryptedMatriculation);
        } else {
            setError("Invalid matriculation number or date of birth");
        }
    } catch (error) {
        console.error("Error occurred during login:", error);

        if (error.response && error.response.status === 401) {
            setError("Invalid matriculation number or date of birth");
        } else {
            setError("An error occurred. Please try again later.");
        }
    } finally {
        setLoader(false);
    }
  };



  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: '#d0d0d0' }}>
      <div className="text-center mb-8">
        <img src={University} alt="Gisma University Logo" className="w-1/3 mx-auto" />
      </div>
      <div className="w-full max-w-lg bg-white rounded-lg shadow-lg text-center" style={{ padding: '30px 100px 50px' }}>
        <h2 className="text-3xl font-bold">Gisma Suitability Interview</h2>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label htmlFor="matriculation" className="block mb-3 text-gray-700">
              Matriculation Number:
            </label>
            <input
              type="text"
              id="matriculation"
              value={matriculation}
              onChange={(e) => setMatriculation(e.target.value)}
              placeholder="Your matriculation number as stated in your offer letter"
              className="w-full px-3 py-2 border border-black"
            />
          </div>
          <div>
            <label htmlFor="dob" className="block mb-3 text-gray-700">
              Date of Birth:
            </label>
            <input
              type="date"
              id="dob"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-3 py-2 border border-black"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="text-white py-2 px-4 bg-green-600 hover:bg-green-700">
          {loader ? <ButtonLoader /> : 'Verify'}
          </button>
        </form>
      </div>
      <div className="text-center mt-6">
        <p className="text-sm text-gray-500">Privacy Policy</p>
        <p className="text-sm text-gray-500">© 2025. All rights reserved.</p>
      </div>
    </div>
  );
};

export default BookingView;