import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import CustomMultiSelect from '../../components/customMultiSelect';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../utils/axiosInterceptor';
import DayView from './dayView';
import MonthView from './monthlyCalendar';
import MonthPicker from './monthPicker';

// Separate Staff Filter Component
const StaffFilter = ({ staffOptions, selectedStaff, onChange }) => {
    return (
        <div className="flex flex-col w-64">
            <label className="text-sm font-medium text-gray-600 mb-1">Select Staff:</label>
            <CustomMultiSelect
                options={staffOptions}
                value={selectedStaff}
                onChange={onChange}
                placeholder="Select staff..."
            />
        </div>
    );
};

const Calendar = () => {
    const calendarRef = useRef(null);
    const scrollContainerRef = useRef(null);

    const [viewType, setViewType] = useState('day');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedStaff, setSelectedStaff] = useState([]);

    const fetchStaff = async () => {
        const response = await axiosInstance.get('/staff/get');
        return response.data;
    };

    function handleDayViewChange (date) {
        setSelectedDate(date);
        setViewType('Day');
    };

    const fetchCalendarData = async () => {
        let startDate, endDate;

        if (viewType === 'day') {
            // For day view, we are using the selected date for both start and end
            startDate = new Date(selectedDate.setHours(0, 0, 0, 0));
            endDate = new Date(selectedDate.setHours(23, 59, 59, 999));
        } else if (viewType === 'month') {
            // For month view, calculate the start and end of the selected month
            const firstDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
            const lastDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);

            startDate = new Date(firstDayOfMonth.setHours(0, 0, 0, 0));
            endDate = new Date(lastDayOfMonth.setHours(23, 59, 59, 999));
        }

        // Fetch the data from the API with start and end dates
        const response = await axiosInstance.get('/calendar/get', {
            params: {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
            },
        });

        return response.data;
    };

    const { data: staffData, isLoading: staffLoading, isError: staffError } = useQuery({
        queryKey: ['staff'],
        queryFn: fetchStaff,
    });

    const { data: calendarData, isLoading: calendarLoading, isError: calendarError } = useQuery({
        queryKey: ['calendar', selectedDate.toLocaleDateString()],
        queryFn: fetchCalendarData,
        enabled: true,
    });

    const timeSlots = useMemo(() => {
        return Array.from({ length: 24 }, (_, i) => new Date().setHours(i, 0, 0, 0));
    }, []);

    const staffOptions = useMemo(() => staffData || [], [staffData]);
    const staffToShow = useMemo(() => selectedStaff.length > 0 ? selectedStaff : staffOptions, [selectedStaff, staffOptions]);

    const filteredAppointments = useMemo(() => {
        if (!calendarData) return [];

        return calendarData.map((appointment) => {
            const appointmentStart = new Date(appointment.startDateTime);
            const appointmentEnd = new Date(appointment.endDateTime);
            return { ...appointment, startDateTime: appointmentStart, endDateTime: appointmentEnd };
        }).filter((appointment) => {
            const appointmentStart = appointment.startDateTime;
            const isSameDate = appointmentStart.toLocaleDateString() === selectedDate.toLocaleDateString();
            const isStaffMatch = selectedStaff.length > 0 ? appointment.staffMemberIds.some((staffId) =>
                selectedStaff.some((selected) => selected.id === staffId)) : true;
            return isSameDate && isStaffMatch;
        });
    }, [calendarData, selectedDate, selectedStaff]);

    const handlePrevDate = useCallback(() => {
        const newDate = new Date(selectedDate);
        newDate.setDate(newDate.getDate() - 1);
        setSelectedDate(newDate);
    }, [selectedDate]);

    const handleNextDate = useCallback(() => {
        const newDate = new Date(selectedDate);
        newDate.setDate(newDate.getDate() + 1);
        setSelectedDate(newDate);
    }, [selectedDate]);

    const handleDateChange = useCallback((e) => {
        const newDate = new Date(e.target.value);
        setSelectedDate(newDate);
    }, []);

    const handleStaffChange = useCallback((selected) => {
        setSelectedStaff(selected);
    }, []);

    const handleMonthChange = useCallback((newDate) => {
        setSelectedDate(newDate);
    }, []);

    useEffect(() => {
        if (calendarRef.current && scrollContainerRef.current) {
            const currentTimeSlotIndex = timeSlots.findIndex((time) => new Date(time).getHours() === new Date().getHours());
            if (currentTimeSlotIndex !== -1) {
                const slotElement = scrollContainerRef.current.querySelector(`.time-slot-${currentTimeSlotIndex}`);
                if (slotElement) {
                    slotElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                    });
                }
            }
        }
    }, [timeSlots]);

    if (staffLoading || calendarLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-lg text-gray-600">Loading...</div>
            </div>
        );
    }

    if (staffError || calendarError) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-lg text-red-600">Error fetching data. Please try again.</div>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col" ref={calendarRef}>
            <div className="p-4 bg-gray-50">
                <div className="flex items-center gap-4">
                    {/* View Type Selection */}
                    <div className="flex items-center">
                        <label className="text-sm font-medium text-gray-600 mr-2">View:</label>
                        <select
                            value={viewType}
                            onChange={(e) => setViewType(e.target.value)}
                            className="border rounded px-2 py-1"
                        >
                            <option value="day">Day View</option>
                            <option value="month">Month View</option>
                        </select>
                    </div>

                    {/* Date Filter */}
                    {viewType === 'day' && (
                        <div className="flex flex-col">
                            <label className="text-sm font-medium text-gray-600 mb-1">Select Date:</label>
                            <div className="flex items-center border rounded p-2 bg-white">
                                <button onClick={handlePrevDate} className="p-1 text-gray-600 hover:text-gray-800">
                                    <FaChevronLeft />
                                </button>
                                <input
                                    type="date"
                                    value={selectedDate.toLocaleDateString('en-CA')}
                                    onChange={handleDateChange}
                                    className="border-none outline-none text-center w-32"
                                />
                                <button onClick={handleNextDate} className="p-1 text-gray-600 hover:text-gray-800">
                                    <FaChevronRight />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Staff Filter */}
                    {viewType === 'day' && (
                        <StaffFilter staffOptions={staffOptions} selectedStaff={selectedStaff} onChange={handleStaffChange} />
                    )}

                    {/* Month Picker */}
                    <MonthPicker selectedDate={selectedDate} onMonthChange={handleMonthChange} />
                </div>
            </div>

            {/* Calendar Wrapper */}
            {viewType === 'month' ? (
                <MonthView 
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    calendarData={calendarData}
                    onDayClick={handleDayViewChange}
                />
            ) : (
                <DayView
                    filteredAppointments={filteredAppointments}
                    staffToShow={staffToShow}
                    timeSlots={timeSlots}
                />
            )}
        </div>
    );
};

export default Calendar;
