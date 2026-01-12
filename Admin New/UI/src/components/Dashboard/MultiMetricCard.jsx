import React from "react";

const MultiMetricCard = ({ title, miniMetrics, icon = null }) => {
  return (
    <div className="flex-1 min-w-[250px]">
      <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl h-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <p className="text text-gray-600">{title}</p>
        </div>

        {/* Mini Metrics Grid */}
        <div className="flex flex-row gap-2 justify-evenly">
          {miniMetrics.map((metric, index) => (
            <div
              key={index}
              className="bg-gray-100 rounded-md px-4 py-1 flex flex-col items-center justify-center"
            >
              <span className="text-gray-600">{metric.name}</span>
              <span className="font-semibold text-gray-800">
                {metric.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MultiMetricCard;
