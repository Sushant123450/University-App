import { useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { HiOutlineLightBulb } from "react-icons/hi";
import ChatIdeaModal from "./Idea/ChatIdeaModal";
import AssignModal from "./Idea/AssignModal";
import axios from "axios";
import { hasPermission } from "../utils/checkPermission";
import ApproveModal from "./Idea/ApproveModal";

const CustomCard = ({
  title,
  description,
  functionName,
  status,
  onEdit,
  onMoreOptions,
  showMenu,
  selectedIdeas,
  assigned_to,
  id,
  onAssignSuccess,
  created_by_name,
  setShowMenu,
  functions,
  application,
  ideaStates,
  frequency
  // openChatModal
}) => {
  const [chatIdeaModalIsOpen, setChatIdeaModalIsOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isDescriptionVisible, setIsDescriptionVisible] = useState(false);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [reason, setReason] = useState("");

  const handleToggleDescription = () => {
    setIsDescriptionVisible((prevState) => !prevState);
  };
  const closeChatModal = () => {
    setChatIdeaModalIsOpen(false);
  };

  const openAssignModal = () => {
    setIsAssignModalOpen(true);
  };

  const closeAssignModal = () => {
    setIsAssignModalOpen(false);
  };
  const openRejectModal = () => setIsRejectModalOpen(true);
  const closeRejectModal = () => setIsRejectModalOpen(false);

  const openApprovalModal = () => {
    setIsApproveModalOpen(true);
  };

  const closedApprovalModal = () => {
    setIsApproveModalOpen(false);
  };



  // const handleApproval = async () => {
  //   const modified_by = "d0ac19bc-b0e1-7016-f7c9-09a40d0a561c";
  //   const idea_state = "15023238-db21-4636-a71b-3e4b49b5a72e";
  //   try {
  //     await axios.put(
  //       "https://l4t7e0u5r2.execute-api.eu-north-1.amazonaws.com/dev/ideas",
  //       { id: id, modified_by, idea_state, reason }
  //     );
  //     onAssignSuccess();
  //     closeRejectModal();
  //   } catch (error) {
  //     console.error("Error approving idea:", error);
  //   }
  // };
  const handleRejection = async () => {
    const modified_by = "d0ac19bc-b0e1-7016-f7c9-09a40d0a561c";
    const idea_state = "a689fc81-e996-4ea9-b88a-e8816c808e8b";
    try {
      await axios.put(
        "https://l4t7e0u5r2.execute-api.eu-north-1.amazonaws.com/dev/ideas",
        { id: id, modified_by, idea_state, reason }
      );
      onAssignSuccess();
      closeRejectModal();
    } catch (error) {
      console.error("Error rejecting idea:", error);
    }
  };

  const capitalizeFirstLetter = (string) => {
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg py-6 px-8 flex flex-col sm:flex-row items-center justify-between sm:space-x-6 w-full overflow-auto">
      <div className="flex items-center gap-4 w-full sm:w-[900px]">
        <div className="text-3xl text-customGray">
          <HiOutlineLightBulb />
        </div>
        <div>
          <h3 className="text-lg font-bold text-customGray">
            {capitalizeFirstLetter(title) || "Unnamed Card"}
          </h3>
          <div className="bg-white">
            <div className="text-md font-body text-gray-500">
              {description.split(" ").length > 20
                ? `${description.split(" ").slice(0, 20).join(" ")}...`
                : description}

              {description.split(" ").length > 20 && (
                <div>
                  <button
                    onClick={handleToggleDescription}
                    className="text-primaryColor text-md"
                  >
                    {isDescriptionVisible ? "Show Less" : "View More"}
                  </button>

                  {isDescriptionVisible && (
                    <div className="absolute bg-primaryColor  text-white text-xs rounded-md py-2 px-3 max-w-lg sm:max-w-xl w-auto mt-2">
                      <span className="block font-bold mb-1">{title}</span>
                      <span className="block">{description}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center sm:space-x-2 w-full px-6 py-3">
        <div className="flex flex-col items-center w-[45%] sm:w-[20%]">
          <div className="text-lg font-body text-primaryColor">
            <strong>Function</strong>
          </div>
          <div className="text-md font-semibold text-customGray">
            {functionName || "N/A"}
          </div>
        </div>

        <div className="flex flex-col items-center w-[45%] sm:w-[20%] mt-2">
          <div className="text-lg font-body text-primaryColor">
            <strong>Status</strong>
          </div>
          <div
            className={`text-md font-semibold py-1 px-2 rounded-full text-center ${status === "Approved"
              ? "text-textGreenCompleted bg-bgGreenCompleted"
              : status === "In Progress"
                ? "text-yellow-600 bg-yellow-100"
                : status === "On Hold"
                  ? "text-pink-600 bg-pink-100"
                  : status === "Submitted"
                    ? "text-blue-600 bg-blue-100"
                    : status === "Rejected"
                      ? "text-red-600 bg-red-100"
                      : "text-gray-600 bg-gray-100"
              }`}
          >
            {status || "N/A"}
          </div>
        </div>

        <div className="flex flex-col items-center w-[45%] sm:w-[25%]">
          <div className="text-lg font-body text-primaryColor">
            <strong>Submitted By</strong>
          </div>
          <div className="text-md font-semibold text-customGray">
            {created_by_name || "N/A"}
          </div>
        </div>

        <div className="flex flex-col items-center w-[45%] sm:w-[20%]">
          <div className="text-lg font-body text-primaryColor ">
            <strong>
              {status === "Approved"
                ? "Approve By"
                : status === "Rejected"
                  ? "Rejected By"
                  : "Assign To"}
            </strong>
          </div>
          <div className="text-md font-semibold text-customGray">
            {status === "Approved" || status === "Rejected" ? created_by_name : assigned_to || "N/A"}
          </div>
        </div>

      </div>

      <div className="flex-shrink-0 flex sm:space-x-3 space-x-2 items-center text-gray-600 justify-center sm:justify-end h-12">
        {onMoreOptions && (
          <button
            aria-label="More Options"
            title="More Options"
            onClick={onMoreOptions}
            className="hover:text-primaryColor transition-colors duration-300 flex items-center justify-center w-6 h-6"
          >
            <BsThreeDotsVertical className="w-5 h-5" />
          </button>
        )}

        {showMenu && (
          <div className="flex flex-col absolute gap-1 bg-white shadow-lg rounded-md py-1 px-3 mt-36 right-0 w-32 z-10">
            {onEdit && (
              <button
                aria-label="Edit"
                title="Edit"
                onClick={() => {
                  onEdit();
                  setShowMenu(false);
                }}
                className="hover:bg-primaryColor active:bg-primaryColor transition-colors duration-300 flex items-center justify-between w-full py-1 px-2 text-sm rounded-md"
              >
                Edit
              </button>
            )}
            {/* <button
              aria-label="Comment"
              title="Comment"
              // onClick={openChatModal}
              className="hover:bg-primaryColor active:bg-primaryColor transition-colors duration-300 flex items-center justify-between w-full py-1 px-2 text-sm rounded-md"
            >
              Add Comment
            </button> */}
            {hasPermission('963d200e-e89a-425e-ba72-b44373365768') ? (<button
              aria-label="Assign To"
              title="Assign To"
              className="hover:bg-primaryColor active:bg-primaryColor transition-colors duration-300 flex items-center justify-between w-full py-1 px-2 text-sm rounded-md"
              onClick={() => {
                openAssignModal();
                setShowMenu(false);
              }}
            >
              Assign To
            </button>) : null}

            {hasPermission('d01d173c-cf9b-4e6b-befd-f5c3555abff5') && status !== "Approved" && status !== "Rejected" && (
              <button
                aria-label="Approve"
                title="Approve"
                className="hover:bg-primaryColor active:bg-primaryColor transition-colors duration-300 flex items-center justify-between w-full py-1 px-2 text-sm rounded-md"
                onClick={() => {
                  openApprovalModal();
                  setShowMenu(false);
                }}              >
                Approve
              </button>
            )}
            {hasPermission('d01d173c-cf9b-4e6b-befd-f5c3555abff5') && status !== "Approved" && status !== "Rejected" && (
              <button
                aria-label="Rejected"
                title="Rejected"
                className="hover:bg-indigo-100 active:bg-indigo-200 transition-colors duration-300 flex items-center justify-between w-full py-1 px-2 text-sm rounded-md"
                onClick={() => {
                  openRejectModal();
                  setShowMenu(false);
                }}              >
                Reject
              </button>
            )}
          </div>
        )}


        {isApproveModalOpen && <ApproveModal
          title={title}
          isApproveModalOpen={isApproveModalOpen}
          setIsApproveModalOpen={setIsApproveModalOpen}
          closedApprovalModal={closedApprovalModal}
          functions={functions}
          application={application}
          ideaStates={ideaStates}
          frequency={frequency}
        />}

        {isRejectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
              <h2 className="text-lg font-bold text-gray-700">Reject</h2>
              <p className="text-gray-600 mt-4">Reason</p>
              <textarea
                className="mt-3 w-full p-1.5 text-md border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primaryColor"
                rows="3"
                placeholder="Enter your reason here..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              ></textarea>
              <div className="flex justify-between items-center mt-6">
                <button
                  className="px-4 py-2 text-md font-semibold text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                  onClick={closeRejectModal}
                >
                  Cancel
                </button>
                <div className="flex space-x-4">
                  <button
                    className="px-4 py-2 text-md font-semibold text-white bg-red-500 rounded-md hover:bg-red-600"
                    onClick={() => handleRejection(reason)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      <ChatIdeaModal
        chatIdeaModalIsOpen={chatIdeaModalIsOpen}
        setChatIdeaModalIsOpen={setChatIdeaModalIsOpen}
        closeModal={closeChatModal}
      />

      <AssignModal
        isAssignModalOpen={isAssignModalOpen}
        setIsAssignModalOpen={setIsAssignModalOpen}
        selectedIdeas={[id]}
        onAssignSuccess={onAssignSuccess}
      />
    </div>
  );
};

export default CustomCard;