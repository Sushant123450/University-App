import React from "react";

export const MatrixTable = ({ title, headers, rows, total, university }) => {
  if (university == "bsbi") {
    return (
      <div className="flex-1 min-w-[320px] rounded-xl shadow-md border flex flex-col">
        <h2 className="bg-white text-black text-center py-2 rounded-t-xl font-semibold sticky top-0 z-20 border-b">
          {title}
        </h2>
        <div className="overflow-auto flex-1 mx-1">
          <table className="w-full text-sm table-auto border-collapse">
            <thead className="bg-white sticky top-0 z-10">
              <tr className="border-b-4">
                <th className="p-2 border-r-2 text-left whitespace-nowrap truncate sticky left-0 z-20 bg-white">
                  {headers[0]}
                </th>
                {headers.slice(1).map((header, index) => (
                  <th
                    key={index}
                    className="p-2 border text-left max-w-[160px] truncate whitespace-nowrap overflow-hidden text-ellipsis bg-white"
                  >
                    <div title={header} className="truncate">
                      {header}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                return (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`p-2 border whitespace-nowrap ${
                          j === 0 && "bg-inherit sticky left-0 z-10 border-r-2"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
              {total.length > 0 && (
                <tr className="font-bold bg-gray-200">
                  {total.map((cell, j) => (
                    <td
                      key={j}
                      className={`p-2 border ${
                        j === 0
                          ? "sticky left-0 z-10 bg-gray-200 border-r-2"
                          : ""
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  } else if (university == "gisma") {
    return (
      <div className="flex-1 min-w-[320px] rounded-xl shadow-md border flex flex-col py-1 overflow-auto max-h-[500px]">
        {/* <h2 className="bg-white text-black text-center py-2 rounded-t-xl font-semibold sticky top-0 z-20 border-b">
          {title}
        </h2> */}
        <div className="overflow-auto flex-1 mx-1">
          <table className="w-full text-sm table-auto border-collapse">
            <thead className="bg-white sticky top-0 z-10">
              <tr className="border-b-4">
                {headers.map((header, index) => (
                  <th
                    key={index}
                    className="p-2 border text-left whitespace-nowrap bg-white"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                return (
                  <tr
                    key={i}
                    className={
                      i % 2 === 0
                        ? "bg-white hover:bg-gray-100"
                        : "bg-gray-50 hover:bg-gray-100"
                    }
                  >
                    {row.map((cell, j) => (
                      <td key={j} className={`p-2 border whitespace-nowrap`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
};
