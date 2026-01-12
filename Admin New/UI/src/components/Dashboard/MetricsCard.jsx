import React from "react";

const MetricsCard = ({ title, value, icon = null }) => {
  return (
    <div className="flex-1 min-w-[250px]">
      <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl ">
        <div className="flex items-center justify-between">
          <div>
            <p className="text text-gray-600">{title}</p>
            <h3 className="text-2xl font-bold mt-2 text-gray-900">{value}</h3>
          </div>
          <div className="text-4xl text-primaryColor">{icon}</div>
        </div>
      </div>
    </div>
  );
};

export default MetricsCard;
