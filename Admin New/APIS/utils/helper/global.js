require('../../config/env')

const SharepointListPOSTURL = `https://graph.microsoft.com/v1.0/sites/{site-id}/lists/{list-id}/items`;

const SharepointListUpdateURL = `https://graph.microsoft.com/v1.0/sites/{site-id}/lists/{list-id}/items/{item-id}/fields`;

const StaffMembersGetURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/${process.env.BUSINESS_ID}/staffMembers`;

const BookingCalendarGetURL = `https://graph.microsoft.com/v1.0/solutions/bookingBusinesses/${process.env.BUSINESS_ID}/calendarView`;

module.exports = {
    SharepointListPOSTURL,
    SharepointListUpdateURL,
    StaffMembersGetURL,
    BookingCalendarGetURL
};