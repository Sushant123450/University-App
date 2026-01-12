import React, { useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";

registerPlugin(FilePondPluginFileValidateType);

function CsvUploader({ onUploadSuccess,university,csvHeaders }) {
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");
  const apiURL = import.meta.env.VITE_API_BASE_URL;

  const handleUploadSuccess = (response) => {
    setLoading(false);
    setSuccess("File processed successfully!");
    setFiles([]);
    onUploadSuccess();
  };

  const handleUploadError = (response) => {
    setLoading(false);
    console.error('File upload error response:', response); 
    setError("Error processing file: Please ensure the uploaded file is a valid CSV, not empty, and contains the correct headers.");
  };

  const downloadSampleCSV = () => {

    const rows = [];

    const csvContent = [
      csvHeaders.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });

    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "sample_headers.csv");

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white text-gray-900 p-2 mt-10">
      <div className="bg-gray-50 p-8 rounded-lg shadow-md w-full mx-auto">
        {/* Error and Success messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-2 py-2 rounded mb-2">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-2 py-2 rounded mb-2">
            {success}
          </div>
        )}

        {/* FilePond Integration */}
        <div className="mb-2">
          <label className="block text-gray-700 font-medium mb-2">
            Upload CSV File
          </label>

          <FilePond
            files={files}
            onupdatefiles={setFiles}
            allowMultiple={false}
            maxFiles={1}
            server={{
              url: `${apiURL}/${university}/students/create`,
              process: {
                url: "/",
                method: "POST",
                withCredentials: false,
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                onload: handleUploadSuccess,
                onerror: handleUploadError, 
              },
            }}
            name="document"
            acceptedFileTypes={["text/csv"]}
            labelIdle='Drag & Drop your CSV file or <span class="filepond--label-action">Browse</span>'
          />
        </div>

        {/* Loading message */}
        {loading && (
          <div className="text-center mt-4">
            <span className="text-blue-600">Processing your file...</span>
          </div>
        )}

        {/* Download Sample CSV Button */}
        <div className="mt-4">
          <span
            onClick={downloadSampleCSV}
            className=" text-md text-primaryColor cursor-pointer hover:underline"
          >
            Download Sample CSV
          </span>
        </div>
      </div>
    </div>
  );
}

export default CsvUploader;
