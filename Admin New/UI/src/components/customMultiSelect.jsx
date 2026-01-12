import React, { useState, useEffect, useRef } from 'react';
import { IoIosArrowDown, IoIosCheckmark } from "react-icons/io";

const CustomMultiSelect = ({ options, value = [], onChange, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOptions, setSelectedOptions] = useState(value || []);
    const dropdownRef = useRef(null);

    const filteredOptions = options.filter(option =>
        option.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const handleOptionClick = (option) => {
        const isSelected = selectedOptions.some((selected) => selected.id === option.id);
        let updatedSelections;
        if (isSelected) {
            updatedSelections = selectedOptions.filter((selected) => selected.id !== option.id);
        } else {
            updatedSelections = [...selectedOptions, option];
        }
        setSelectedOptions(updatedSelections);
        onChange(updatedSelections);
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('click', handleClickOutside);

        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative w-full mt-1" ref={dropdownRef}>
            <div
                className="w-full p-2 border border-gray-300 rounded-md cursor-pointer flex justify-between items-center text-lg"
                onClick={toggleDropdown}
                tabIndex="0"
            >
                <span className={selectedOptions.length ? '' : 'text-gray-400'}>
                    {selectedOptions.length
                        ? selectedOptions.map(option => option.name).join(', ')
                        : placeholder}
                </span>
                <IoIosArrowDown />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto text-lg">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Search..."
                        className="w-full p-2 border-b border-gray-300 text-lg focus:outline-none"
                    />
                    <ul>
                        {filteredOptions.map((option) => (
                            <li
                                key={option.id}
                                className="p-2 cursor-pointer hover:bg-blue-100 flex justify-between items-center"
                                onClick={() => handleOptionClick(option)}
                            >
                                {option.name}
                                {selectedOptions.some(selected => selected.id === option.id) && (
                                    <IoIosCheckmark className="text-3xl text-green-500" />
                                )}
                            </li>
                        ))}
                        {filteredOptions.length === 0 && (
                            <li className="p-2 text-gray-500">No options found</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default CustomMultiSelect;
