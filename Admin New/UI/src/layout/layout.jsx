import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../pages/Sidebar";
import Navbar from "../pages/Navbar";

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = (val) => {
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-blue-100/50 ">
      {/* Scale Wrapper */}
      <div
        className="scale-[0.75] origin-top-left fixed top-0 left-0"
        style={{
          width: "133.33vw",
          height: "133.33vh",
          // overflow: "hidden", // Prevent scrolling in scaled content
        }}
      >
        {/* Main Layout */}
        <div className=" h-full ">
          {/* Fixed Navbar */}
          <div className=" top-0 left-0 z-50 bg-white shadow-md">
            <Navbar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
          </div>

          <div className=" flex h-[calc(100%-60px)]">
            {/* Sidebar */}
            <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

            {/* Outlet area */}
            <div className="flex-1 overflow-auto bg-[#F0F6FF] px-4">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;
