import React, { useState, useCallback } from 'react';
import { FaChevronLeft, FaChevronRight, FaAnglesLeft , FaAnglesRight } from 'react-icons/fa6';

const MonthPicker = ({ selectedDate, onChange }) => {
    const [doubleClickTimer, setDoubleClickTimer] = useState(null);

    // Single month change
    const handleMonthChange = (direction) => {
        const newDate = new Date(selectedDate);
        if (direction === 'prev') {
            newDate.setMonth(newDate.getMonth() - 1);
        } else {
            newDate.setMonth(newDate.getMonth() + 1);
        }
        onChange(newDate);
    };

    // Year change
    const handleYearChange = (direction) => {
        const newDate = new Date(selectedDate);
        if (direction === 'prev') {
            newDate.setFullYear(newDate.getFullYear() - 1);
        } else {
            newDate.setFullYear(newDate.getFullYear() + 1);
        }
        onChange(newDate);
    };

    // Double click handler to change year
    const handleDoubleClick = useCallback((direction) => {
        if (doubleClickTimer) {
            clearTimeout(doubleClickTimer); // Clear previous timer if within threshold
        }
        setDoubleClickTimer(
            setTimeout(() => {
                // Reset double click timer after 300ms
                setDoubleClickTimer(null);
            }, 300)
        );
        handleYearChange(direction); // Change year on double click
    }, [doubleClickTimer, selectedDate]);

    // Format Month and Year display
    const formatMonthYear = () => {
        const month = new Date(selectedDate).toLocaleString('default', { month: 'long' });
        const year = selectedDate.getFullYear();
        return `${month} ${year}`;
    };

    return (
        <div className="flex flex-col w-64">
            <label className="text-sm font-medium text-gray-600 mb-1">Select Month and Year:</label>
            <div className="flex justify-center items-center gap-4">
                {/* Double Left Arrow for Year */}
                <button
                    onClick={() => handleYearChange('prev')}
                    onDoubleClick={() => handleDoubleClick('prev')}
                    className="p-2 text-gray-600 hover:text-gray-800"
                >
                    <FaAnglesLeft  size={20} />
                </button>

                {/* Left Arrow for Month */}
                <button
                    onClick={() => handleMonthChange('prev')}
                    onDoubleClick={() => handleDoubleClick('prev')}
                    className="p-2 text-gray-600 hover:text-gray-800"
                >
                    <FaChevronLeft size={20} />
                </button>

                {/* Month and Year Display */}
                <div className="text-xl font-semibold text-center">
                    {formatMonthYear()}
                </div>

                {/* Right Arrow for Month */}
                <button
                    onClick={() => handleMonthChange('next')}
                    onDoubleClick={() => handleDoubleClick('next')}
                    className="p-2 text-gray-600 hover:text-gray-800"
                >
                    <FaChevronRight size={20} />
                </button>

                {/* Double Right Arrow for Year */}
                <button
                    onClick={() => handleYearChange('next')}
                    onDoubleClick={() => handleDoubleClick('next')}
                    className="p-2 text-gray-600 hover:text-gray-800"
                >
                    <FaAnglesRight size={20} />
                </button>
            </div>
        </div>
    );
};

export default MonthPicker;
