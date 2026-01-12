import React, { useEffect, useState, useMemo } from "react";
import axiosInstance from "../../utils/axiosInterceptor";
import { renderShimmerTable } from "../../components/shimmer";
import DataTable from "../../components/dataTable";
import { FaEdit, FaHistory } from "react-icons/fa";
import AppointmentEdit from "../../components/BsbiActionModels/SuitabilityAppointmentEdit.jsx";
import AppointmentHistory from "../../components/BsbiActionModels/SuitabilityAppointmentHistory.jsx";
import { useQuery } from "@tanstack/react-query";
import { usePermissions } from "../../context/permissionContext";
import { hasPermission } from "../../utils/checkPermission";

const fetchBookingDetails = async ({ queryKey }) => {
  const [_key, { filters, sortConfig, currentPage, rowsPerPage }] = queryKey;

  const query = {
    ...filters,
    sortField: sortConfig.key,
    sortOrder: sortConfig.direction,
    currentPage,
    limit: rowsPerPage,
  };

  const university = "bsbi";
  const response = await axiosInstance.post(
    `${university}/suitability-appointments/`,
    query
  );
  return response.data;
};

function BsbiSuitabilityAppointment() {
  const [sno, setSno] = useState("");
  const [email, setEmail] = useState("");

  const { permissions, loading } = usePermissions();
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(1);
  const [filters, setFilters] = useState({});
  const [filterList, setFilterList] = useState(["sno", "email"]);

  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "bsbiSuitabilityAppointments",
      {
        filters,
        sortConfig,
        currentPage,
        rowsPerPage,
      },
    ],
    queryFn: fetchBookingDetails,
    keepPreviousData: false,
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
      // "studentDeferralStatus",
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
          title={"Suitability Appointments"}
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
          onParamsChange={fetchBookingDetails}
          filterList={filterList}
          unfilteredData={data?.bookings || []}
          permissions={permissions}
          actionsList={[
            {
              action: "edit",
              icon: <FaEdit />,
              modalComponent: AppointmentEdit,
              actionId: 2
            },
            {
              action: "view_history",
              icon: <FaHistory />,
              modalComponent: AppointmentHistory,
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

export default BsbiSuitabilityAppointment;
