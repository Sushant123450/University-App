require("../../config/env");

const {
    getBsbiBookingByMatriculationNumber,
    createBsbiBookingFunc,
    getBsbiSharePointListId,
    getBsbiBookingByAppointmentIdService,
    updateBsbiBookingStatusService,
    updateBsbiBookingService,
} = require("../../data/BSBI/Booking");
const { decryptText, decryptData, encryptData, encryptText } = require("../../utils/AES");
const {
    SharepointListPOSTURL,
    SharepointListUpdateURL,
    ServicesGetURL,
    StaffMembersGetURL,
    ServicesbyServiceIdGetURL,
    GetStaffAvailabilityURL,
    CreateBookingURL,
    UpdateBookingURL,
    CancelledBookingURL,
} = require("../../utils/helper/global");
const { fetchToken, getToken } = require("../TokenController");
const axios = require("axios");

const getBsbiBooking = async (req, res) => {
    const { matriculationNumber } = req.body;
    const decryptedMatriculationNumber = decryptText(matriculationNumber);

    try {
        const booking = await getBsbiBookingByMatriculationNumber(
            decryptedMatriculationNumber
        );

        if (booking && booking.length > 0) {
            return res.status(200).json(booking);
        } else if (!booking) {
            return res.status(404).json({ message: "No bookings found." });
        }
    } catch (error) {
        console.error("Error fetching bookings:", error.message);
        return res.status(500).json({ message: error.message });
    }
};

const getBsbiBookingByAppointmentId = async (req, res) => {
    const { appointmentId } = req.query;
    try {
        const booking = await getBsbiBookingByAppointmentIdService(
            appointmentId
        );

        if (booking && booking.length > 0) {
            return res.status(200).json(booking);
        } else if (!booking) {
            return res.status(404).json({ message: "No bookings found." });
        }
    } catch (error) {
        console.error("Error fetching bookings:", error.message);
        return res.status(500).json({ message: error.message });
    }
};

const createBsbiBooking = async (req, res) => {
    const { bookingData } = req.body;
    const decryptedBody = decryptData(bookingData);

    const payload = {
        staffMemberIds: decryptedBody.staffMemberIds,
        customerName: decryptedBody.customerName,
        customerEmailAddress: decryptedBody.customerEmailAddress,
        customerPhone: decryptedBody.customerPhone,
        customerNotes: decryptedBody.customerNotes,
        serviceId: decryptedBody.serviceId,
        maximumAttendeesCount: decryptedBody.maximumAttendeesCount,
        filledAttendeesCount: decryptedBody.filledAttendeesCount,
        startDateTime: decryptedBody.startDateTime,
        endDateTime: decryptedBody.endDateTime,
        customQuestionAnswers: [
            {
              questionId: decryptedBody.customQuestionId,
              answer: decryptedBody.sno.toString()
            }
          ] 
    };

    const fullName = decryptedBody.customerName;
    const [firstName, ...rest] = fullName.split(" ");
    const lastName = rest.join(" ");

    const token = await getToken();

    try {
        const url = CreateBookingURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID);
        const response = await axios.post(url, payload, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response) {
            const ListData = await getBsbiSharePointListId(response.data.serviceId);

            if (!ListData) {
                return res.status(404).json({ message: "Service ID not found in SharePoint mapping." });
            }

            const { listId, fields } = ListData;

            if (decryptedBody.isRebook === true) {
                const SharepointURL = SharepointListUpdateURL
                    .replace("{site-id}", process.env.BSBI_SITE_ID)
                    .replace("{list-id}", listId)
                    .replace("{item-id}", decryptedBody.itemId);

                const bookingDateTime = new Date(response.data.startDateTime.dateTime);
                const adjustedDateTime = new Date(bookingDateTime.getTime() + (5 * 60 + 30) * 60 * 1000);

                const rebookFields = {};
                fields.forEach((fieldMap) => {
                    const [logicalField, sharepointField] = Object.entries(fieldMap)[0];
                    if (logicalField === "BookingStatus") {
                        rebookFields[sharepointField] = "Rebook";
                    }
                    if (logicalField === "StaffAssigned") {
                        rebookFields[sharepointField] = decryptedBody.staffName;
                    }
                    if (logicalField === "AppointmentDate") {
                        rebookFields[sharepointField] = adjustedDateTime;
                    }
                    if (logicalField === "PhoneNumber") {
                        rebookFields[sharepointField] = decryptedBody.customerPhone;
                    }
                    if (logicalField === "ServiceName") {
                        rebookFields[sharepointField] = decryptedBody.serviceName;
                    }
                });

                const SharepointResponse = await axios.patch(SharepointURL, rebookFields, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });


                if (SharepointResponse.status === 200) {
                    await updateBsbiBookingService(
                        response.data.id,
                        decryptedBody.startDateTime.dateTime,
                        decryptedBody.staffName,
                        decryptedBody.staffMemberIds[0],
                        decryptedBody.customerNotes,
                        "Rebook",
                        decryptedBody.itemId,
                        decryptedBody.serviceId.toString(),
                        decryptedBody.serviceName
                    );
                }
            } else {
                const SharepointURL = SharepointListPOSTURL
                    .replace("{site-id}", process.env.BSBI_SITE_ID)
                    .replace("{list-id}", listId);

                const mappedFields = {};
                fields.forEach((fieldMap) => {
                    const [logicalField, sharepointField] = Object.entries(fieldMap)[0];
                    switch (logicalField) {
                        case "StudentNumber":
                            mappedFields[sharepointField] = decryptedBody.sno;
                            break;
                        case "StudentName":
                            mappedFields[sharepointField] = decryptedBody.customerName;
                            break;
                        case "FirstName":
                            mappedFields[sharepointField] = firstName;
                            break;
                        case "LastName":
                            mappedFields[sharepointField] = lastName;
                            break;
                        case "Email":
                            mappedFields[sharepointField] = response.data.customerEmailAddress;
                            break;
                        case "PhoneNumber":
                            mappedFields[sharepointField] = response.data.customerPhone;
                            break;
                        case "BookingStatus":
                            mappedFields[sharepointField] = "New";
                            break;
                        case "AppointmentDate":
                            mappedFields[sharepointField] = new Date(response.data.startDateTime.dateTime);
                            break;
                        case "AppointmentStatus":
                            mappedFields[sharepointField] = null;
                            break;
                            case "ServiceName":
                            mappedFields[sharepointField] = decryptedBody.serviceName;
                            break;
                        case "StaffAssigned":
                            mappedFields[sharepointField] = decryptedBody.staffName || null;
                            break;
                    }
                });

                const SharepointRequest = { fields: mappedFields };

                const SharepointResponse = await axios.post(SharepointURL, SharepointRequest, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                const itemId = SharepointResponse.data.fields.id;

                if (SharepointResponse.status === 201) {
                    const bookingResult = await createBsbiBookingFunc(
                        response.data.id,
                        decryptedBody.sno,
                        decryptedBody.startDateTime.dateTime,
                        decryptedBody.staffName,
                        decryptedBody.staffMemberIds[0],
                        "New",
                        decryptedBody.serviceId,
                        response.data.serviceName,
                        decryptedBody.customerNotes,
                        1,
                        itemId
                    );

                    if (bookingResult) {
                        return res.status(201).json({
                            message: "Appointment Created Successfully",
                            appointmentId: response.data.id,
                        });
                    } else {
                        throw new Error("Error while saving booking to the database.");
                    }
                } else {
                    throw new Error(`SharePoint responded with status: ${SharepointResponse.status}`);
                }
            }
        }

        return res.status(201).json({
            message: "Booking Created Successfully",
            appointmentId: response.data.id,
        });
    } catch (error) {
        console.error("Error create booking:", error);
        res.status(500).json({ message: error.message });
    }
};


const getBsbiServices = async (req, res) => {
    const token = await getToken();

    try {

        const url = ServicesGetURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID);
        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const serviceData = response.data.value.map((service) => ({
            id: service.id,
            serviceName: service.displayName,
        }));

        return res.status(200).json(serviceData);
    } catch (error) {
        console.error(
            "Error fetching Services:",
            error.response ? error.response.data : error.message
        );
        res.status(500).json({ message: error.message });
    }
};

const getBsbiStaffMembers = async (req, res) => {
    const token = await getToken();
    try {

        const url = StaffMembersGetURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID);
        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const staffData = response.data.value.map((staff) => ({
            id: staff.id,
            name: staff.displayName,
            role: staff.role,
        }));

        return res.status(200).json(staffData);
    } catch (error) {
        console.error(
            "Error fetching Staff Members:",
            error.response ? error.response.data : error.message
        );
        res.status(500).json({ message: error.message });
    }
};

const getBsbiServicebyServiceId = async (req, res) => {
    const service_id = req.params.service_id;
    const url = ServicesbyServiceIdGetURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID).replace(":service_id", service_id);

    const token = await getToken();
    try {
        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const serviceResponse = {
            id: response.data.id,
            serviceName: response.data.displayName,
            staffMemberIds: response.data.staffMemberIds,
            schedulingPolicy: response.data.schedulingPolicy,
            defaultDuration:response.data.defaultDuration,
            customQuestions:response.data.customQuestions
        };

        return res.status(200).json(serviceResponse);
    } catch (error) {
        console.error(
            "Error fetching Service Data:",
            error.response ? error.response.data : error.message
        );
        res.status(500).json({ message: error.message });
    }
};

const getBsbiStaffAvailability = async (req, res) => {
    const body = req.body;

    const token = await getToken();
    try {
        const url = GetStaffAvailabilityURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID);
        const response = await axios.post(url, body, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const staffResponse = {
            value: response.data.value,
        };

        return res.status(200).json(staffResponse);
    } catch (error) {
        console.error(
            "Error fetching Staff Data:",
            error.response ? error.response.data : error.message
        );
        res.status(500).json({ message: error.message });
    }
};

const rescheduleBsbiBookingatMicrosoft = async (req, res) => {
    const { bookingId } = req.params;
    const { bookingData } = req.body;

    const decryptedBody = decryptData(bookingData);

    const url = UpdateBookingURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID).replace(":bookingId", bookingId);

    const token = await getToken();

    try {

        const payload = {
            startDateTime: decryptedBody.startDateTime,
            endDateTime: decryptedBody.endDateTime,
            staffMemberIds: decryptedBody.staffMemberIds,
            customerPhone: decryptedBody.customerPhone,
            customerNotes: decryptedBody.customerNotes,
            customQuestionAnswers: [
                {
                  questionId: decryptedBody.customQuestionId,
                  answer: decryptedBody.sno.toString()
                }
              ] 
        };

        const response = await axios.patch(url, payload, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (response) {
            const ListData = await getBsbiSharePointListId(decryptedBody.serviceId);

            if (!ListData) {
                return res.status(404).json({ message: "Service ID not found in SharePoint." });
            }

            const { listId, fields } = ListData;

            const SharepointURL = SharepointListUpdateURL
                .replace("{site-id}", process.env.BSBI_SITE_ID)
                .replace("{list-id}", listId)
                .replace("{item-id}", decryptedBody.itemId);

            const bookingDateTime = new Date(decryptedBody.startDateTime.dateTime);
            const adjustedDateTime = new Date(bookingDateTime.getTime() + (5 * 60 + 30) * 60 * 1000);

            const payload = {};
            fields.forEach((fieldMap) => {
                const [logicalField, sharepointField] = Object.entries(fieldMap)[0];
                if (logicalField === 'PhoneNumber') {
                    payload[sharepointField] = decryptedBody.customerPhone;
                }
                if (logicalField === 'StaffAssigned') {
                    payload[sharepointField] = decryptedBody.staffName;
                }
                if (logicalField === 'BookingStatus') {
                    payload[sharepointField] = 'Update';
                }
                if (logicalField === "AppointmentDate") {
                    payload[sharepointField] = adjustedDateTime;
                }
            });

            const SharepointResponse = await axios.patch(SharepointURL, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (SharepointResponse.status == 200) {
                await updateBsbiBookingService(
                    bookingId,
                    decryptedBody.startDateTime.dateTime,
                    decryptedBody.staffName,
                    decryptedBody.staffMemberIds[0],
                    decryptedBody.customerNotes,
                    'Update',
                    decryptedBody.itemId,
                    decryptedBody.serviceId,
                    decryptedBody.serviceName
                );
            }
        }

        return res.status(201).json({ message: "Rescheduled Successfully", appointmentId: bookingId });
    } catch (error) {
        console.error("Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ message: error.message });
    }
};


const cancelBsbiBooking = async (req, res) => {
    const { appointmentId } = req.params;

    const url = CancelledBookingURL.replace("{business-id}", process.env.BSBI_BUSINESS_ID).replace(":bookingId", appointmentId);
    const cancellationMessage = "Your appointment has been successfully cancelled.";

    const token = await getToken();
    try {
        const response = await axios.post(
            url,
            { cancellationMessage },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        const bookingDetails = await getBsbiBookingByAppointmentIdService(appointmentId);

        const ListData = await getBsbiSharePointListId(bookingDetails[0].serviceId);
        if (!ListData) {
            return res.status(404).json({ message: "Service ID not found in SharePoint." });
        }

        const { listId, fields } = ListData;

        const SharepointURL = SharepointListUpdateURL
            .replace("{site-id}", process.env.BSBI_SITE_ID)
            .replace("{list-id}", listId)
            .replace("{item-id}", bookingDetails[0].itemId);

        const bookingDateTime = new Date(bookingDetails[0].bookingDateTime);
        const adjustedDateTime = new Date(bookingDateTime.getTime() + (5 * 60 + 30) * 60 * 1000);

        const payload = {};
        fields.forEach((fieldMap) => {
            const [logicalField, sharepointField] = Object.entries(fieldMap)[0];
            if (logicalField === 'BookingStatus') {
                payload[sharepointField] = 'Cancelled';
            }
        });

        const SharepointResponse = await axios.patch(SharepointURL, payload, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (SharepointResponse.status == 200) {
            await updateBsbiBookingStatusService('Cancelled', bookingDetails[0].itemId);
        }

        return res.status(200).json({ message: "Booking Cancelled Successfully" });
    } catch (error) {
        console.error("Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    getBsbiBooking,
    getBsbiServices,
    getBsbiStaffMembers,
    getBsbiServicebyServiceId,
    getBsbiStaffAvailability,
    createBsbiBooking,
    rescheduleBsbiBookingatMicrosoft,
    cancelBsbiBooking,
    getBsbiBookingByAppointmentId
};
