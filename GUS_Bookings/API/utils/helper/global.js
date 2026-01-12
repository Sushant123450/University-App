require("../../config/env");

const SharepointListPOSTURL = `https://graph.microsoft.com/v1.0/sites/{site-id}/lists/{list-id}/items`;

const SharepointListUpdateURL = `https://graph.microsoft.com/v1.0/sites/{site-id}/lists/{list-id}/items/{item-id}/fields`;

const ServicesGetURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/services`;
const StaffMembersGetURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/staffMembers`;
const ServicesbyServiceIdGetURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/services/:service_id`;
const GetStaffAvailabilityURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/getStaffAvailability`;
const CreateBookingURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/appointments`;
const UpdateBookingURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/appointments/:bookingId`;
const CancelledBookingURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/{business-id}/appointments/:bookingId/cancel`;


module.exports = {
    SharepointListPOSTURL,
    SharepointListUpdateURL,
    ServicesGetURL,
    StaffMembersGetURL,
    ServicesbyServiceIdGetURL,
    GetStaffAvailabilityURL,
    CreateBookingURL,
    UpdateBookingURL,
    CancelledBookingURL
};