import React, { useEffect, useState } from "react";
import { useQuery } from '@tanstack/react-query';
import DataTable from "../../components/dataTable";
import { getSuitabilityStudents } from "../../services/suitability.js";
import { renderShimmerTable } from "../../components/shimmer";
import { hasPermission } from "../../utils/checkPermission";
import { usePermissions } from "../../context/permissionContext";

const fetchSuitabilityStudents = async ({ queryKey }) => {
  const [_key, university, filters, sortConfig, currentPage, rowsPerPage] = queryKey;

  const query = {
    ...filters,
    sortField: sortConfig.key,
    sortOrder: sortConfig.direction,
    currentPage,
    limit: rowsPerPage,
  };
  const response = await getSuitabilityStudents(university, query);

  const headers = [
    "sno",
    "date of birth",
    "firstname",
    "surname",
    "email",
    // "Mobile",
    // "Location",
    // "Partner",
    // "Application_Name",
    // "Visa_Status",
    // "Sales_Team"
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
const BsbiSuitability = () => {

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
    "date of birth",
    "firstname",
    "surname",
    "email",
    // "Mobile",
    // "Location",
    // "Partner",
    // "Application_Name",
    // "Visa_Status",
    // "Sales_Team"
  ];

  const university = "bsbi";


  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['BsbiSuitabilityStudents', university, filters, sortConfig, currentPage, rowsPerPage, reload],
    queryFn: fetchSuitabilityStudents,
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
          title={"Suitability Enrolments"}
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
          onParamsChange={fetchSuitabilityStudents}
          filterList={filterList}
          unfilteredData={data}
          showUploadButton={true}
          university={university}
          csvHeaders={headers}
          reload={reload}
          setReload={setReload}
          permissions={permissions}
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

export default BsbiSuitability;
