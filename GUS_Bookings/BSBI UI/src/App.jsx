import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BookingView from './pages/Booking/BookingView';
import BookingAppointment from './pages/Booking/BookingAppointment';
import BookingConfirmation from './pages/Booking/BookingConfirmation';
import RescheduleAppointment from './pages/Booking/RescheduleAppointment';
import PrivateRoute from './components/PrivateRoute';
import BookingCompleted from './pages/Booking/BookingCompleted';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <main className="flex justify-center items-center w-full">
          <Routes>
            <Route path="/view" element={<BookingView />} />
            <Route
              path="/appointment"
              element={
                <PrivateRoute>
                  <BookingAppointment />
                </PrivateRoute>
              }
            />
            <Route
              path="/reschedule"
              element={
                <PrivateRoute>
                  <RescheduleAppointment />
                </PrivateRoute>
              }
            />
            <Route
              path="/confirmation"
              element={
                <PrivateRoute>
                  <BookingConfirmation />
                </PrivateRoute>
              }
            />
            <Route
              path="/completed"
              element={
                <PrivateRoute>
                  <BookingCompleted />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<BookingView />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
