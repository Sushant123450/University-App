import React, { useState, useMemo } from "react";
import axiosInstance from "../../utils/axiosInterceptor";
import { renderShimmerTable } from "../../components/shimmer";
import DataTable from "../../components/dataTable";
import { FaEdit, FaHistory } from "react-icons/fa";
import EnrolmentBookingEdit from "../../components/GismaActionModals/EnrolmentBookingEdit";
import EnrolmentBookingHistory from "../../components/GismaActionModals/EnrolmentBookingHistory";
import { useQuery } from "@tanstack/react-query";
import { usePermissions } from "../../context/permissionContext";
import { hasPermission } from "../../utils/checkPermission";

const fetchEnrolmentBookingDetails = async ({ queryKey }) => {
  const [_key, { filters, sortConfig, currentPage, rowsPerPage }] = queryKey;

  const query = {
    ...filters,
    sortField: sortConfig.key,
    sortOrder: sortConfig.direction,
    currentPage,
    limit: rowsPerPage,
  };

  const university = "gisma";
  const response = await axiosInstance.post(
    `${university}/enrolment-bookings`,
    query
  );
  return response.data;
};

function GismaEnrolmentAppointment() {
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [filterList, setFilterList] = useState(["sno", "email"]);
  const { permissions, loading } = usePermissions();

  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "asc", // ASC || DESC
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "EnrolmentAppointments",
      {
        filters,
        sortConfig,
        currentPage,
        rowsPerPage,
      },
    ],
    queryFn: fetchEnrolmentBookingDetails,
    keepPreviousData: true,
    enabled: hasPermission(permissions, 1)
  });

  const processedData = useMemo(() => {
    if (!data?.bookings) return [];

    const headers = [
      "sno",
      "firstname",
      "surname",
      "email",
      "bookingDate",
      "bookingTime",
      "staffAssigned",
      "bookingStatus",
      "serviceName",
      "appointmentStatus",
      "comment",
    ];

    return data.bookings.map((student) => {
      const dateObj = new Date(student.bookingDateTime);
      student.bookingDate = dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      student.bookingTime = dateObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Berlin",
      });

      const filtered = {};
      headers.forEach((key) => (filtered[key] = student[key]));

      return filtered;
    });
  }, [data]);

  return (
    <div className="py-4 space-y-6 h-full overflow-auto">
      {isLoading || loading ? (
        renderShimmerTable({ rows: 10, columns: 6 })
      ) : hasPermission(permissions, 1) ? (
        <DataTable
          headers={
            processedData.length
              ? Object.keys(processedData[0]).map((key) =>
                key
                  // Convert snake_case to space-separated
                  .replace(/_/g, " ")
                  // Insert space before capital letters in camelCase
                  .replace(/([a-z])([A-Z])/g, "$1 $2")
                  // Capitalize each word
                  .replace(/\b\w/g, (c) => c.toUpperCase())
              )
              : []
          }

          fieldKeys={processedData.length ? Object.keys(processedData[0]) : []}
          title={"Enrolment Appointments"}
          data={processedData}
          totalRecords={data?.total || 0}
          currentPage={currentPage}
          filters={filters}
          setFilters={setFilters}
          sortConfig={sortConfig}
          setSortConfig={setSortConfig}
          itemsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setRowsPerPage}
          onParamsChange={fetchEnrolmentBookingDetails}
          filterList={filterList}
          unfilteredData={data?.bookings || []}
          permissions={permissions}
          actionsList={[
            {
              action: "edit",
              icon: <FaEdit />,
              modalComponent: EnrolmentBookingEdit,
              actionId: 2
            },
            {
              action: "view_history",
              icon: <FaHistory />,
              modalComponent: EnrolmentBookingHistory,
              actionId: 8
            },
          ]}
        />
      ) : (<div className="flex justify-center items-center h-64">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded shadow-md max-w-md text-center">
          <p className="font-semibold text-lg">Access Denied</p>
          <p>You don't have permission to view this data.</p>
        </div>
      </div>)

      }
    </div>
  );
}

export default GismaEnrolmentAppointment;