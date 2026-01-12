import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import University from "../../assets/bsbi-logo.png"; // keep bsbi logo
import { encryptText } from '../../utils/AESencryption';
import { ButtonLoader } from '../../components/Loader';
import axiosInstance from '../../utils/axiosInterceptor';
import Modal from '../../components/Modal';
import { getUserToken } from '../../utils/GetToken';

const BookingView = () => {
  const [matriculation, setMatriculation] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');
  const [loader, setLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalCountry, setModalCountry] = useState("");
  const [locationForService, setLocationForService] = useState("");

  const navigate = useNavigate();

  const handleBookingResponse = async (encryptedMatriculation) => {
    try {
      const bookingResponse = await axiosInstance.post(`/booking/get`, {
        matriculationNumber: encryptedMatriculation,
      });

      const booking = bookingResponse.data[0];

      if (!booking) {
        navigate('/appointment');
      } else if (booking.appointmentStatus === "Completed" || booking.appointmentStatus === "Enrolled") {
        navigate(`/completed?id=${booking.appointmentId}`);
      } else if (booking.appointmentStatus === "Cancelled" || booking.bookingStatus === "Cancelled") {
        navigate('/appointment', { state: { isRebook: true, item_id: booking.itemId } });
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

  const handleModalConfirm = async (isInCountry) => {
    try {
      await fetchServiceId(isInCountry, locationForService);
    } catch (error) {
      console.error("Error in handleModalConfirm:", error);
    }
  };

  const fetchServiceId = async (isInCountry, location) => {
    try {
      const decoded = await getUserToken();
      const matriculation = decoded.matriculationNumber;
      const encryptedMatriculation = await encryptText(matriculation);

      const payload = {
        matriculationNumber: encryptedMatriculation,
        location,
        isInCountry
      };
      const response = await axiosInstance.post(`/service/id`, payload);

      if (response.status === 200) {
        const serviceId = response.data.data;
        setShowModal(false);
        sessionStorage.setItem('serviceId', serviceId);
        await handleBookingResponse(encryptedMatriculation);
      }
    } catch (err) {
      console.error("Failed to fetch service ID:", err);
      setShowModal(false);
      setError("Application not found or not ready for enrollment. Please get in touch with your agent or Programme Consultant.");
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

        const decoded = await getUserToken();
        const location = decoded.location;

        let country = "";
        if (location.toLowerCase().includes("berlin") || location.toLowerCase().includes("hamburg")) {
          country = "Germany";
        } else if (location.toLowerCase().includes("paris")) {
          country = "France";
        } else if (location.toLowerCase().includes("barcelona")) {
          country = "Spain";
        }

        if (country) {
          setModalCountry(country);
          setLocationForService(location);
          setShowModal(true);
        }
      } else {
        setError("Application not found or not ready for enrollment. Please get in touch with your agent or Programme Consultant.");
      }
    } catch (error) {
      console.error("Error occurred during login:", error);
      setError("Application not found or not ready for enrollment. Please get in touch with your agent or Programme Consultant.");
    } finally {
      setLoader(false);
    }
  };

  return (
    <>
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-200 overflow-hidden px-4">
        {/* Logo */}
        <div className="text-center mb-6">
          <img src={University} alt="BSBI University Logo" className="w-44 sm:w-52 md:w-60 lg:w-64 xl:w-72 mx-auto" />
        </div>

        {/* Form Card */}
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg text-center p-6 sm:p-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Book An Appointment</h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label htmlFor="matriculation" className="block text-sm font-medium text-gray-700 mb-1">
                Q Number:
              </label>
              <input
                type="text"
                id="matriculation"
                value={matriculation}
                onChange={(e) => setMatriculation(e.target.value)}
                placeholder="Your Q number as stated in your offer letter"
                className="w-full px-3 py-2 border border-gray-400 rounded text-sm placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <div>
              <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth:
              </label>
              <input
                type="date"
                id="dob"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 border border-gray-400 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            {error && (
              <div className="bg-red-600 text-white text-sm px-4 py-2 rounded-md">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full text-white py-2 px-4 bg-green-600 hover:bg-green-700 rounded-md"
            >
              {loader ? <ButtonLoader /> : 'Verify'}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">Privacy Policy</p>
          <p className="text-sm text-gray-500">© 2025. All rights reserved.</p>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-4">Location Confirmation</h2>
            <p className="mb-6">Are you currently in <strong>{modalCountry}</strong>?</p>
            <div className="flex justify-center space-x-4">
              <button
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                onClick={() => handleModalConfirm(true)}
              >
                Yes
              </button>
              <button
                className="px-4 py-2 bg-gray-300 text-black rounded hover:bg-gray-400"
                onClick={() => handleModalConfirm(false)}
              >
                No
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default BookingView;
