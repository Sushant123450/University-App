// import React, { useState, useEffect, useRef } from "react";
// import { FaRegPlusSquare } from "react-icons/fa";
// // import { getUsersbyWorkspace } from "../../services/userService";
// // import InviteModal from "./InviteModal";
// // import { useWorkspace } from "../../context/workspaceContext";
// // import { hasPermission } from "../../utils/checkPermission";
// // import InviteLinkModal from "./InviteLinkModal";
// // import GeneratedInvitationLinkModal from "./GenertedInvitationLinkModal";
// // import Loader from "../ideadashboard/components/Loader";
// import axios from "axios";
// import CustomSelect from "../../components/customSelect";
// import { renderShimmerTable } from "../../components/shimmer";
// import { getPermissions } from "../../services/permission";

// const Users = () => {
//   const [activeTab, setActiveTab] = useState('all');
//   const [tempTab, setTempTab] = useState(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [roleFilter, setRoleFilter] = useState("");
//   const [selectedUsers, setSelectedUsers] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(5);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isInviteLinkModalOpen, setIsInviteLinkModalOpen] = useState(false);
//   const [isGeneratedInviteLinkModalOpen, setIsGeneratedInviteLinkModalOpen] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [reload, setReload] = useState(false);
//   const [userDropdownData, setUserDropdownData] = useState([]);
//   const [roleName, setRoleName] = useState("");
//   const [permissions, setPermissions] = useState([]);
//   const headerCheckboxRef = useRef(null);

//   const handleOpenModal = () => {
//     setIsModalOpen(true);
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//   };

//   const handleOpenInviteLinkModal = () => {
//     setIsInviteLinkModalOpen(true);
//   };

//   const handleCloseInviteLinkModal = () => {
//     setIsInviteLinkModalOpen(false);
//   };
  
//   const handleCloseGeneratedInviteLinkModal = () => {
//     setIsGeneratedInviteLinkModalOpen(false);
//   };

//   useEffect(() => {
//     const fetchPermissions = async () => {
//       try {
//         const currentUrl = window.location.href;
//         const url = new URL(currentUrl);
//         const path = url.pathname;
//         const permissionsData = await getPermissions(path);
//         setPermissions(permissionsData);
//       } catch (err) {
//         console.error("Error fetching permissions:", err);
//       }
//     };

//     fetchPermissions();
//   }, []);

//   const handleTabChange = (tab) => {
//     setTempTab(tab);
//     setActiveTab(tab);

//     setTimeout(() => {
//       setTempTab(null);
//     }, 500);
//   };

//   const filteredUsers = users.filter((user) => {
//     const userName = user.user.first_name + " " + user.user.last_name;
//     return (
//       (userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         user.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         user.workspace_role_name.toLowerCase().includes(searchQuery.toLowerCase())) &&
//         (roleName === "" || user.workspace_role_id === roleName)
//     );
//   });

//   const handleRowCheckboxChange = (id) => {
//     setSelectedUsers((prev) =>
//       prev.includes(id) ? prev.filter((userId) => userId !== id) : [...prev, id]
//     );
//   };

//   const handleHeaderCheckboxChange = () => {
//     if (selectedUsers.length === filteredUsers.length) {
//       setSelectedUsers([]);
//     } else {
//       setSelectedUsers(filteredUsers.map((user) => user.user.user_id));
//     }
//   };

//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const getRandomLightColor = () => {
//     const letters = "0123456789ABCDEF";
//     let color = "#";
//     for (let i = 0; i < 6; i++) {
//       color += letters[Math.floor(Math.random() * 6)];
//     }
//     return color;
//   };

//   const handleRoleSelection = async (selectedOption) => {
//     const selectedId = selectedOption.workspace_role;
//     setRoleName(selectedId);
//   };

//   const hasPermissionForAction = (actionId) => {
//     return permissions.includes(actionId);
//   };

//   return (
//     <div>
//       <div className="flex justify-between items-center mb-5">
//         <h1 className="text-2xl">User(s)</h1>
//         <div className="flex gap-4">
//           {hasPermissionForAction(2) && (
//             <button
//               onClick={handleOpenInviteLinkModal}
//               className="bg-primaryColor text-white flex items-center gap-2 px-3 py-2 rounded-md hover:bg-primaryColor transition duration-300 ease-in-out shadow-md mt-2"
//             >
//               <FaRegPlusSquare className="text-lg" />
//               <span className="font-body text-lg">Generate Invitation</span>
//             </button>
//           )}
//           {hasPermissionForAction(4) && (
//             <button
//               onClick={handleOpenModal}
//               className="bg-primaryColor text-white flex items-center gap-2 px-3 py-2 rounded-md hover:bg-primaryColor transition duration-300 ease-in-out shadow-md mt-2"
//             >
//               <FaRegPlusSquare className="text-lg" />
//               <span className="font-body text-lg">Invite User</span>
//             </button>
//           )}
//         </div>
//       </div>

//       <div className="mb-4 bg-white rounded-lg p-4 border border-gray-200 flex flex-col gap-3">
//         <div className="flex space-x-6 border-b border-gray-200 ">
//           <button
//             className={`pb-2 font-semibold text-lg ${activeTab === "all"
//               ? "text-primaryColor border-b-2 border-primaryColor"
//               : "text-gray-600 hover:text-gray-700"
//               }`}
//             onClick={() => handleTabChange("all")}
//           >
//             Active Users
//           </button>
//           <button
//             className={`pb-2 font-semibold text-lg ${activeTab === "invited"
//               ? "text-primaryColor border-b-2 border-primaryColor"
//               : "text-gray-600 hover:text-gray-700"
//               }`}
//             onClick={() => handleTabChange("invited")}
//           >
//             Invited Users
//           </button>
//         </div>
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//           <div>
//             <input
//               id="search"
//               type="text"
//               onChange={(e) => setSearchQuery(e.target.value)}
//               placeholder="Search Users"
//               className="p-2 w-full border mt-1 border-gray-300 rounded-md focus:outline-none h-10 focus:ring-2 focus:ring-primaryColor"
//             />
//           </div>
//           <div>
//             <CustomSelect
//               options={userDropdownData}
//               onChange={handleRoleSelection}
//               placeholder="Select Role"
//             />
//           </div>
//         </div>
//       </div>

//       <div className="overflow-x-auto bg-white shadow-md rounded-lg">
//         {isLoading ? renderShimmerTable({ rows: 10, columns: 6 }) : (
//           <table className="min-w-full table-auto">
//             <thead className="border-b">
//               <tr>
//                 <th className="py-2 text-center border-b">
//                   <input
//                     ref={headerCheckboxRef}
//                     type="checkbox"
//                     checked={
//                       selectedUsers.length === filteredUsers.length &&
//                       filteredUsers.length > 0
//                     }
//                     onChange={handleHeaderCheckboxChange}
//                     className="form-checkbox accent-primaryColor hover:accent-primaryColor"
//                   />
//                 </th>
//                 <th className="px-4 py-2 text-left text-lg text-primaryColor">NAME</th>
//                 <th className="px-4 py-2 text-left text-lg text-primaryColor">EMAIL</th>
//                 <th className="px-4 py-2 text-left text-lg text-primaryColor">ROLE</th>
//                 <th className="px-4 py-2 text-left text-lg text-primaryColor">STATUS</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredUsers.length > 0 ? (
//                 filteredUsers.map((user) => (
//                   <tr
//                     key={user.user.user_id}
//                     className="border-b hover:bg-gray-50"
//                   >
//                     <td className="px-2 py-1 text-center text-primaryColor">
//                       <input
//                         type="checkbox"
//                         checked={selectedUsers.includes(user.user.user_id)}
//                         onChange={() =>
//                           handleRowCheckboxChange(user.user.user_id)
//                         }
//                         className="form-checkbox accent-primaryColor hover:accent-primaryColor"
//                       />
//                     </td>
//                     <td className="px-2 py-1 text-lg text-customGray flex items-center">
//                       <div
//                         className="w-8 h-8 mr-3 rounded-full bg-blue-300 text-white flex items-center justify-center"
//                         style={{ backgroundColor: getRandomLightColor() }}
//                       >
//                         {user.user.first_name[0]}
//                       </div>
//                       {user.user.first_name} {user.user.last_name}
//                     </td>
//                     <td className="px-2 py-1 text-lg text-customGray">{user.user.email}</td>
//                     <td className="px-2 py-1 text-lg text-customGray">{user.workspace_role_name}</td>
//                     <td className="px-2 py-1 text-lg text-customGray">{(user.status === 'Accepted') ? 'Active' : 'Invited'}</td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td
//                     colSpan="5"
//                     className="px-4 py-6 text-center text-lg text-gray-500"
//                   >
//                     No Data Available
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Users;
