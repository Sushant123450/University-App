// DayView.js
import React, { useMemo, useCallback, useEffect, useRef } from 'react';
import { FaUser, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInterceptor';

const DayView = ({staffToShow, filteredAppointments, timeSlots }) => {

    return (
        <div className="flex h-screen overflow-hidden">
                <div className="overflow-x-auto w-full">
                    <table className="min-w-full table-auto border-collapse table-fixed border border-gray-300">
                        <thead className="sticky top-0 bg-white z-10">
                            <tr>
                                {/* Sticky Time Header */}
                                <th
                                    className="sticky left-0 p-4 border-b border-r border-gray-300 bg-white text-gray-500 text-center"
                                    style={{ width: `calc(100% / ${staffToShow.length + 1})` }} 
                                >
                                    Time
                                </th>
                                {/* Sticky Staff Headers */}
                                {staffToShow.map((staff) => (
                                    <th
                                        key={staff.id}
                                        className="p-4 border-b border-r border-gray-300 bg-white text-center"
                                        style={{ width: `calc(100% / ${staffToShow.length + 1})` }}
                                    >
                                        <div className="flex items-center gap-2 justify-center">
                                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                                <FaUser className="w-4 h-4 text-purple-600" />
                                            </div>
                                            <span 
                                                className="font-semibold truncate"
                                                title={staff.name}  
                                            >
                                                {staff.name}
                                            </span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {timeSlots.map((time) => (
                                <tr key={time.toString()} className="border-b">
                                    {/* Sticky Time Column */}
                                    <td
                                        className="sticky left-0 p-4 bg-white text-center text-gray-600 border-r border-gray-300 min-w-[150px]"
                                        style={{ width: `calc(100% / ${staffToShow.length + 1})` }} 
                                        title={new Date(time).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        })} // Tooltip for time
                                    >
                                        {new Date(time).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        })}
                                    </td>
                                    {/* Staff Appointment Data */}
                                    {staffToShow.map((staff) => {
                                        const appointments = filteredAppointments.filter((appointment) => {
                                            const appointmentStart = appointment.startDateTime;
                                            const timeInLocal = new Date(time);
                                            const isSameHour = appointmentStart.getHours() === timeInLocal.getHours();
                                            return (
                                                isSameHour &&
                                                appointment.staffMemberIds.includes(staff.id)
                                            );
                                        });
            
                                        return (
                                            <td
                                                key={staff.id}
                                                className="p-4 text-center bg-white border-r border-gray-300"
                                                style={{ width: `calc(100% / ${staffToShow.length + 1})` }} 
                                                title={appointments.length > 0 ? appointments.map(app => app.serviceName).join(', ') : ''}
                                            >
                                                {appointments.length > 0 ? (
                                                    <div className="flex flex-col gap-1">
                                                        {appointments.map((appointment) => (
                                                            <div 
                                                                key={appointment.id} 
                                                                className="bg-secondaryColor p-2 rounded-lg shadow-sm"
                                                            >
                                                                <div 
                                                                    className="text-xs text-primaryColor truncate"
                                                                    title={appointment.serviceName} 
                                                                >
                                                                    {appointment.serviceName}
                                                                </div>
                                                                <div 
                                                                    className="text-xs text-gray-500 truncate"
                                                                    title={appointment.customerName} 
                                                                >
                                                                    {appointment.customerName}
                                                                </div>
                                                                <div 
                                                                    className="text-xs text-gray-500 truncate"
                                                                    title={`${new Date(appointment.startDateTime).toLocaleTimeString('en-US', { 
                                                                        hour: '2-digit', 
                                                                        minute: '2-digit', 
                                                                        hour12: true 
                                                                    })} - ${new Date(appointment.endDateTime).toLocaleTimeString('en-US', { 
                                                                        hour: '2-digit', 
                                                                        minute: '2-digit', 
                                                                        hour12: true 
                                                                    })}`} // Tooltip for time range
                                                                >
                                                                    {new Date(appointment.startDateTime).toLocaleTimeString('en-US', { 
                                                                        hour: '2-digit', 
                                                                        minute: '2-digit', 
                                                                        hour12: true 
                                                                    })} -{' '}
                                                                    {new Date(appointment.endDateTime).toLocaleTimeString('en-US', { 
                                                                        hour: '2-digit', 
                                                                        minute: '2-digit', 
                                                                        hour12: true 
                                                                    })}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center text-gray-500"></div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
    );
};

export default DayView;
