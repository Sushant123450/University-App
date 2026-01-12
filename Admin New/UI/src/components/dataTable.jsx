import React, { useState, useEffect, useRef } from "react";
import {
  FaSortUp,
  FaSortDown,
  FaTimes,
  FaChevronLeft,
  FaChevronRight, FaFilter, FaTimesCircle
} from "react-icons/fa";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import CsvUploader from "../pages/bsbi/uploadCSV";
import Modal from "./Modal";
import { hasPermission } from "../utils/checkPermission";

const DataTable = ({
  fieldKeys = [],
  title,
  data,
  totalRecords,
  currentPage,
  itemsPerPage,
  headers = [],
  descriptions = [],
  filters,
  setFilters,
  sortConfig,
  onPageChange,
  setSortConfig,
  itemsPerPageOptions = [5, 10, 20, 50, 100, 200],
  onItemsPerPageChange,
  filterList = [],
  unfilteredData,
  actionsList = [],
  showUploadButton,
  university,
  csvHeaders,
  reload,
  setReload,
  permissions = [],
}) => {
  const [visibleColumns, setVisibleColumns] = useState(fieldKeys);
  const [tempColumns, setTempColumns] = useState(fieldKeys);
  const [tempVisibility, setTempVisibility] = useState({});
  const [tableData, setTableData] = useState(data);
  const [openMenu, setOpenMenu] = useState(null);
  const [pendingFilters, setPendingFilters] = useState(filters);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedRow, setSelectedRow] = useState([]);
  const menuRef = useRef(null);
  const [showUpload, setShowUpload] = useState(false);

  const handleActionClick = (action, index) => {
    setSelectedRow(unfilteredData[index]);
    setActiveModal(action);
  };

  const toggleMenu = (menu) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const titleCaseHeaders = ["firstname", "surname", "First_Name", "Surname"]
  const upperCaseHeaders = ["sno"]

  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  useEffect(() => {
    const visibilityMap = {};
    const filterMap = {};
    fieldKeys.forEach((key) => {
      visibilityMap[key] = true;
      filterMap[key] = true;
    });
    setTempVisibility(visibilityMap);
  }, [fieldKeys]);

  useEffect(() => {
    setTableData(data);
  }, [data]);

  useEffect(() => {
    if (openMenu === "filter") {
      setPendingFilters(filters);
    }
  }, [openMenu]);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  useEffect(() => {
    if (tempColumns.length > 0) {
      const selected = tempColumns.filter((key) => tempVisibility[key]);
      setVisibleColumns(selected);
    }
  }, [tempColumns, tempVisibility]);

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setOpenMenu(null);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleKeyDown = (e, filterKey) => {
    if (e.key === 'Enter') {
      setFilters(pendingFilters);
    }
  };

  const headerMappings = {
    'Sno': 'Student Number',
    'Firstname': 'First Name',
    'Surname': 'Last Name'
  };

  return (
    <div
      className="bg-white py-2 rounded-xl w-full h-full flex flex-col relative overflow-hidden"
      style={{ borderTop: "3px solid #084782" }}
    >
      {/* Top Bar */}
      <div className="flex justify-between items-center px-4 py-3">
        <h2 className="text-2xl font-semibold text-gray-800">{title}</h2>


        <div className="flex items-center space-x-6">
          <div className="flex flex-row space-x-3">
            {/* Filter Button */}
            {/* <div className="relative group">
              <button
                className="rounded  p-1 hover:bg-gray-200 focus:outline-none transition-colors duration-200"
                onClick={() => toggleMenu("filter")}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-6 h-6 text-gray-700"
                >
                  <path
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
                  />
                </svg>
                {!Object.values(filters).every((val) => val === "") && (
                  // <span className="absolute bottom-1 right-1  bg-green-500 rounded-full">
                  <FaTimes className="absolute bottom-1 right-[1px] w-3 h-3" />
                  // </span>
                )}
              </button>
              <span className="absolute left-1/2 -translate-x-1/2 mt-10 z-30 w-max bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                Filter Data
              </span>
            </div> */}

            {/* Select Column Button */}
            <div className="relative group">
              <button
                className="rounded  p-1 hover:bg-gray-200 focus:outline-none transition-colors duration-200"
                onClick={() => toggleMenu("column")}
              >
                <svg
                  className="w-6 h-6 text-gray-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16m-7 6h7"
                  />
                </svg>
              </button>
              <span className="absolute left-1/2 -translate-x-1/2 mt-10 z-30 w-max bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                Select Columns
              </span>
            </div>

            {(hasPermission(permissions, 5) && showUploadButton) ? (
              <div className="relative group">
                <button
                  className="bg-[#0055A4] text-white p-1.5 rounded-full shadow-md hover:bg-[#0055a4c2] transition"
                  onClick={() => setShowUpload(true)}
                  aria-label="Add"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </button>
                <span className="absolute left-1/2 -translate-x-1/2 mt-10 z-30 w-max bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  Upload CSV
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {openMenu === "column" && (
        <div className="absolute top-12 right-4 mx-4 mt-4 w-auto bg-white border border-gray-300 rounded-lg z-40 overflow-y-auto" ref={menuRef}>
          <div className="px-4 py-2 text-lg font-semibold text-gray-800 border-b border-gray-200">
            Select Columns
          </div>
          <div className="max-h-96">
            <DragDropContext
              onDragEnd={(result) => {
                if (!result.destination) return;
                const items = Array.from(tempColumns);
                const [reordered] = items.splice(result.source.index, 1);
                items.splice(result.destination.index, 0, reordered);
                setTempColumns(items);
              }}
            >
              <Droppable droppableId="columns" direction="vertical">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}>
                    {tempColumns.map((key, index) => {
                      const headerIndex = fieldKeys.indexOf(key);
                      const displayName = headerMappings[headers[headerIndex]] || headers[headerIndex];
                      return (
                        <Draggable key={key} draggableId={key} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                position: "",
                              }}
                              className="max-h-60"
                            >
                              <label
                                key={key}
                                className="flex items-center px-4 py-2 text-lg text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors duration-150 truncate text-clip"
                              >
                                <input
                                  type="checkbox"
                                  checked={tempVisibility[key]}
                                  onChange={() =>
                                    setTempVisibility((prev) => ({
                                      ...prev,
                                      [key]: !prev[key],
                                    }))
                                  }
                                  className="mr-3 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 flex-shrink-0"
                                />
                                {displayName}
                              </label>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </div>
      )}

      {/* {openMenu === "filter" && (
        <div
          className="absolute top-0 rounded right-3 h-full w-80 bg-white shadow-lg z-[70] border-l border-gray-300 transition-transform duration-300 ease-in-out flex flex-col"
          ref={menuRef}
        >
          <div className="p-4 flex flex-row justify-between border-b border-gray-200 font-semibold text-gray-800">
            <span className="font-semibold text-gray-800">Filter Data</span>
            <button
              onClick={() => setOpenMenu(null)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <FaTimes className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 overflow-y-auto flex-1">
            {filterList.length > 0 ? (
              filterList.map((key, index) => (
                <div key={index} className="mb-4">
                  <label className="block text-lg font-medium text-gray-700 mb-1">
                    {key[0].toUpperCase() + key.slice(1)}
                  </label>
                  <input
                    type="text"
                    value={pendingFilters[key] || ""}
                    onChange={(e) => {
                      setPendingFilters((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setFilters(pendingFilters);
                        setOpenMenu(null);
                      }
                    }}
                    placeholder={`Filter by ${key[0].toUpperCase() + key.slice(1)
                      }`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring focus:ring-blue-100 text-lg"
                  />
                  <hr />
                </div>
              ))
            ) : (
              <div> No Filter Set</div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200 space-y-2">
            <button
              className="w-full bg-blue-600 text-white text-lg font-medium py-2 px-4 rounded hover:bg-blue-700 transition-colors"
              onClick={() => {
                setFilters(pendingFilters);

                setOpenMenu(null);
              }}
            >
              Apply Filters
            </button>
            <button
              className="w-full bg-red-500 text-white text-lg font-medium py-2 px-4 rounded hover:bg-red-600 transition-colors"
              onClick={() => {
                setFilters({});
                setPendingFilters({});
              }}
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )} */}

      {filterList.length > 0 && (
        <div className="flex flex-wrap items-end md:flex-row gap-4 mb-5 px-4">
          {filterList.map((filterKey, index) => {
            const headerIndex = fieldKeys.indexOf(filterKey);
            const displayName = headerMappings[headers[headerIndex]] ||
              filterKey[0].toUpperCase() + filterKey.slice(1).replace(/([A-Z])/g, ' $1');

            return (

              < div className="flex-1 min-w-[200px]" key={index} >
                <label className="block text-m font-bold text-gray-900 mb-0 truncate">
                  {displayName}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name={filterKey}
                    autoFocus={index === 0}
                    autoComplete="off"
                    value={pendingFilters[filterKey] || ""}
                    onKeyDown={(e) => handleKeyDown(e, filterKey)}
                    onChange={(e) => {
                      setPendingFilters(prev => ({
                        ...prev,
                        [filterKey]: e.target.value
                      }));
                    }}
                    placeholder={`Filter ${displayName}`}
                    className="w-full p-2 rounded-md bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-[#0055A4] shadow-md font-medium pr-10"
                  />
                  {pendingFilters[filterKey] && (
                    <button
                      onClick={() => {
                        setPendingFilters(prev => ({
                          ...prev,
                          [filterKey]: ""
                        }));
                        setFilters(prev => ({
                          ...prev,
                          [filterKey]: ""
                        }));
                      }}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <FaTimesCircle />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Filter Action Buttons */}
          <div className="flex items-end gap-2">
            <button
              onClick={() => {
                setFilters(pendingFilters);
              }}
              className="flex items-center gap-2 p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              title="Apply Filters"
            >
              <FaFilter className="w-4 h-4" />
              <span className="hidden sm:inline">Apply</span>
            </button>
            <button
              onClick={() => {
                setPendingFilters({});
                setFilters({});
              }}
              className="flex items-center gap-2 p-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              title="Clear Filters"
            >
              <FaTimesCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>
      )
      }

      {/* Scrollable Table */}
      <div className="overflow-auto h-full flex-1 rounded">
        <table className="w-full table-auto" style={{ tableLayout: 'fixed' }}>
          {tableData.length > 0 && (
            <thead>
              <tr className="bg-gray-100 sticky top-0 z-20">
                {visibleColumns.map((field) => (
                  <th
                    key={field}
                    style={{ width: '300px' }}
                    className="px-4 py-3 text-left text-lg font-semibold text-[#1d1f2c] truncate"
                    onClick={() => requestSort(field)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {headerMappings[headers[fieldKeys.indexOf(field)]] || headers[fieldKeys.indexOf(field)]}
                      </span>
                      <div className="flex flex-col items-center justify-center ml-2 w-4">
                        {sortConfig.key === field ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp className="text-black w-3 h-3" />
                          ) : (
                            <FaSortDown className="text-black w-3 h-3" />
                          )
                        ) : (
                          <>
                            <FaSortUp className="text-gray-400 w-3 h-3" />
                            <FaSortDown className="text-gray-400 w-3 h-3 -mt-1" />
                          </>
                        )}
                      </div>
                    </div>
                  </th>
                ))}
                {actionsList.length > 0 && (hasPermission(permissions, 2) || hasPermission(permissions, 8)) && (
                  <th className="px-4 py-3 sticky right-0 z-20 bg-inherit text-left text-lg font-semibold text-[#1d1f2c] truncate" style={{ width: '100px' }} >
                    Actions
                  </th>
                )}
              </tr>
            </thead>
          )}

          <tbody>
            {tableData.length > 0 ? (
              tableData.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="border-b border-gray-200 hover:bg-gray-50 transition cursor-pointer"
                >
                  {visibleColumns.map((field, colIndex) => (
                    <td
                      key={colIndex}
                      className="p-3 text-lg text-[#1d1f2c]/90 truncate"
                      title={
                        titleCaseHeaders.includes(field) ?
                          (row[field] || "")
                            .toLowerCase()
                            .replace(/\b\w/g,
                              (match) => match.toUpperCase())
                          :
                          row[field]
                      }
                    >
                      <div className={`truncate ` + (upperCaseHeaders.includes(field) && "uppercase")}>
                        {
                          titleCaseHeaders.includes(field) ?
                            (row[field] || "")
                              .toLowerCase()
                              .replace(/\b\w/g,
                                (match) => match.toUpperCase())
                            :
                            row[field]
                        }
                      </div>
                    </td>
                  ))}

                  {actionsList.length > 0 && (
                    <td className="p-3 text-lg text-[#1d1f2c]/90 bg-white sticky right-0 z-9 shadow-sm">
                      <div className="flex items-center justify-evenly gap-2">
                        {actionsList.map((action, index) => {
                          if (hasPermission(permissions, action.actionId))
                            return (

                              <button
                                key={index}
                                onClick={() =>
                                  handleActionClick(action.action, rowIndex)
                                }
                                className="text-gray-600 hover:text-black"
                                title={action.action}
                              >
                                {action.icon}
                              </button>
                            )
                        }
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={1}
                  className="text-center py-6 text-lg text-gray-500"
                >
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Pagination  */}
      <div className="flex justify-between items-center px-10 py-1 text-">
        {/* Current records display on the left */}
        <span className="text-lg text-gray-700">
          {"Showing "}
          {Math.min((currentPage - 1) * itemsPerPage + 1, totalRecords)}–
          {Math.min(currentPage * itemsPerPage, totalRecords)} of {totalRecords}
        </span>

        {/* Controls on the right */}
        <div className="flex items-center gap-2">
          {/* Rows per page selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="rowsPerPage" className=" text-gray-700 font-medium">
              Rows:
            </label>
            <select
              id="rowsPerPage"
              value={itemsPerPage}
              onChange={(e) => {
                onItemsPerPageChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="border rounded px-2 py-1 text-sm"
            >
              {itemsPerPageOptions.map((opt, idx) => (
                <option key={idx} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded border hover:bg-gray-100 disabled:opacity-50"
            >
              <FaChevronLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 rounded border hover:bg-gray-100 disabled:opacity-50"
            >
              <FaChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {
        showUpload && (
          <Modal isOpen={showUpload} onClose={() => setShowUpload(false)}>
            <CsvUploader
              onUploadSuccess={() => {
                setShowUpload(false);
                setReload(!reload);
              }}
              university={university}
              csvHeaders={csvHeaders}
            />
          </Modal>
        )
      }

      {
        activeModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="relative w-full">
              {(() => {
                const action = actionsList.find((a) => a.action === activeModal);
                if (!action) return null;
                const ModalComponent = action.modalComponent;
                return (
                  <ModalComponent
                    data={selectedRow}
                    setActiveModal={setActiveModal}
                  />
                );
              })()}
            </div>
          </div>
        )
      }
    </div >
  );
};

export default DataTable;
