import React, { useState, useEffect, useRef } from "react";
import { IoIosArrowDown, IoIosCheckmark, IoIosClose } from "react-icons/io";

const CustomSelect = ({ options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOption, setSelectedOption] = useState(value);
  const dropdownRef = useRef(null);

  const filteredOptions = options.filter((option) =>
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    onChange(option);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && filteredOptions.length > 0) {
      handleOptionClick(filteredOptions[0]);
    }
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    setSelectedOption(null);
    onChange(null);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative w-full mt-1" ref={dropdownRef}>
      <div
        className="w-full p-2 border bg-white border-gray-300 rounded-md cursor-pointer flex justify-between items-center text-lg"
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        tabIndex="0"
      >
        <span className={selectedOption ? "" : "text-gray-400"}>
          {selectedOption ? selectedOption.name : placeholder}
        </span>
        <div className="flex flex-row items-center">
          {selectedOption && (
            <IoIosClose className="ml-2" onClick={clearSelection} />
          )}

          <IoIosArrowDown className="ml-2" />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto text-lg">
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
                {selectedOption && selectedOption.id === option.id && (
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

export default CustomSelect;
