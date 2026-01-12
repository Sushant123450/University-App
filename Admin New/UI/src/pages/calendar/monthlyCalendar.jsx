import React, { useState } from 'react';
import MonthPicker from './monthPicker'; // Import the MonthPicker component

const MonthView = ({ selectedDate, calendarData, onDayClick, onMonthChange }) => {
    const [showMoreAppointments, setShowMoreAppointments] = useState({});

    const firstDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const lastDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
    const firstDayOfWeek = firstDayOfMonth.getDay();
    const totalDaysInMonth = lastDayOfMonth.getDate();

    const daysInMonth = [];

    // Add null values for the padding before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
        daysInMonth.push(null);
    }

    // Add days for the current month
    for (let i = 1; i <= totalDaysInMonth; i++) {
        const day = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), i);
        daysInMonth.push(day);
    }

    const today = new Date();

    // Toggle show more appointments
    const handleShowMore = (day) => {
        setShowMoreAppointments((prevState) => ({
            ...prevState,
            [day.toLocaleDateString()]: !prevState[day.toLocaleDateString()],
        }));
    };

    return (
        <div className="calendar-container w-full h-full bg-white p-4 shadow-lg">
            {/* Month Picker */}
           

            <div className="grid grid-cols-7 w-full h-full">
                {/* Weekday headers */}
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((dayName) => (
                    <div key={dayName} className="font-bold text-center py-2 border-b">{dayName}</div>
                ))}

                {/* Render each day */}
                {daysInMonth.map((day, index) => {
                    if (day === null) {
                        return <div key={index} className="p-2"></div>;
                    }

                    const appointmentsForDay = calendarData.filter((appointment) => {
                        const appointmentDate = new Date(appointment.startDateTime);
                        return appointmentDate.toLocaleDateString() === day.toLocaleDateString();
                    });

                    const isToday = day.toLocaleDateString() === today.toLocaleDateString();

                    return (
                        <div
                            key={day.toString()}
                            className={`p-4 border rounded text-left cursor-pointer
                                ${isToday ? 'bg-blue-50 text-primaryColor' : ''}`}
                            onClick={() => onDayClick(day)} // Pass day to parent
                        >
                            <div className="">{day.getDate()}</div>
                            {appointmentsForDay.length > 0 ? (
                                <div className="text-xs text-blue-600">
                                    {appointmentsForDay.slice(0, 1).map((appt) => (
                                        <div key={appt.id} className="mt-2 p-2 bg-secondaryColor rounded-md">
                                            <div className="text-xs text-primaryColor">{appt.serviceName}</div>
                                            <div className="text-xs text-gray-500">
                                                {new Date(appt.startDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })} -{' '}
                                                {new Date(appt.endDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                            </div>
                                        </div>
                                    ))}
                                    {appointmentsForDay.length > 1 && (
                                        <div
                                            className="text-xs text-primaryColor cursor-pointer mt-2"
                                            onClick={() => handleShowMore(day)} // Trigger show more toggle
                                        >
                                            +{appointmentsForDay.length - 1} more
                                        </div>
                                    )}
                                    {/* Show more appointments when clicked */}
                                    {showMoreAppointments[day.toLocaleDateString()] && (
                                        <div className="mt-2">
                                            {appointmentsForDay.slice(1).map((appt) => (
                                                <div key={appt.id} className="mt-2 p-2 bg-secondaryColor rounded-md">
                                                    <div className="text-xs text-primaryColor">{appt.serviceName}</div>
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(appt.startDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })} -{' '}
                                                        {new Date(appt.endDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-xs text-gray-500">No appointments</div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MonthView;
