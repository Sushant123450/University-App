import React, { useEffect, useState } from "react";
import { useQuery } from '@tanstack/react-query';
import DataTable from "../../components/dataTable";
import { getPermissions } from "../../services/permission";
import { getStudents } from "../../services/student";
import { renderShimmerTable } from "../../components/shimmer";
import { hasPermission } from "../../utils/checkPermission";
import { usePermissions } from "../../context/permissionContext";
import { FaEdit, FaHistory } from "react-icons/fa";
import StudentEdit from "../../components/BsbiActionModels/StudentEdit";
import StudentHistory from "../../components/BsbiActionModels/StudentHistory";
const fetchStudents = async ({ queryKey }) => {
  const [_key, university, filters, sortConfig, currentPage, rowsPerPage] = queryKey;

  const query = {
    ...filters,
    sortField: sortConfig.key,
    sortOrder: sortConfig.direction,
    currentPage,
    limit: rowsPerPage,
  };
  const response = await getStudents(university, query);

  const headers = [
    "sno",
    "Date_Of_birth",
    "First_Name",
    "Surname",
    "Email_Address",
    "Mobile",
    "Location",
    "Partner",
    "Application_Name",
    "Visa_Status",
    "Sales_Team"
  ];

  const filteredData = response.students.map((student) => {
    const filteredStudent = {};
    headers.forEach((key) => {
      filteredStudent[key] = student[key];
    });
    return filteredStudent;
  });

  return {
    students: response.students,
    filteredStudents: filteredData,
    total: response.total,
  };
};
const BsbiIetSuitability = () => {

  const { permissions, loading } = usePermissions();

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const [filters, setFilters] = useState({});
  const [filterList, setFilterList] = useState(["sno", "email"]);
  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });

  const [reload, setReload] = useState(false);


  const headers = [
    "sno",
    "Date_Of_birth",
    "First_Name",
    "Surname",
    "Email_Address",
    "Mobile",
    "Location",
    "Partner",
    "Application_Name",
    "Visa_Status",
    "Sales_Team"
  ];

  const university = "bsbi";

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['Bsbistudents', university, filters, sortConfig, currentPage, rowsPerPage, reload],
    queryFn: fetchStudents,
    keepPreviousData: true,
    enabled: hasPermission(permissions, 1)
  });
  const students = data?.filteredStudents || [];
  const totalRecords = data?.total || 0;
  return (
    <div className="py-4 space-y-6 h-full overflow-auto">
      {loading || isLoading ? (
        renderShimmerTable({ rows: 10, columns: 6 })
      ) : hasPermission(permissions, 1) ? (
        <DataTable
          headers={
            students.length
              ? Object.keys(students[0]).map((key) =>
                key
                  .replace(/_/g, " ")
                  .replace(/([a-z])([A-Z])/g, "$1 $2")
                  .replace(/\b\w/g, (c) => c.toUpperCase())
              )
              : []
          }
          fieldKeys={students.length ? Object.keys(students[0]) : []}
          title={" Expected Enrolments"}
          data={students}
          totalRecords={totalRecords}
          currentPage={currentPage}
          filters={filters}
          setFilters={setFilters}
          sortConfig={sortConfig}
          setSortConfig={setSortConfig}
          itemsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setRowsPerPage}
          onParamsChange={fetchStudents}
          filterList={filterList}
          unfilteredData={data.students}
          showUploadButton={true}
          university={university}
          csvHeaders={headers}
          reload={reload}
          setReload={setReload}
          permissions={permissions}
          actionsList={[                        // Action List being sent to DRY coding practice
            {
              action: "edit",                   // Used to set current opne modal
              icon: <FaEdit />,                 // Show Action Icon
              modalComponent: StudentEdit,  // Actual Modal that renders on dataTable Component
              actionId: 2                       // Action ID to check is user have permission or not
            },
            {
              action: "view_history",
              icon: <FaHistory />,
              modalComponent: StudentHistory,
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
};

export default BsbiIetSuitability;
