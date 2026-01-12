import moment from "moment";

// Raw data provided by the user
const rawData = [
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQWAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T08:00:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T08:30:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQXAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T08:00:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T08:30:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQYAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T08:30:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T09:00:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQZAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T09:00:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T09:30:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQaAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T09:30:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T10:00:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
  {
    id: "AAMkADY0MmI3NmE4LTY1YzgtNGVjZS05OTFlLWY5ODJiMzc4MzVlYQBGAAAAAAAXuQd_UiMlSYfLwUHmu-W-BwDDRKuUYNiPRYDk3VvTngCAAAAAAAENAADDRKuUYNiPRYDk3VvTngCAAAAwjpQbAAA=",
    customerName: "Fabian Nicolas Nino Santamaria",
    serviceId: "40726f7b-ee5a-47aa-b7b4-f1df38de8d8d",
    serviceName: "Admission Interview",
    duration: "PT30M",
    startDateTime: { dateTime: "2025-03-05T10:00:00.0000000Z", timeZone: "UTC" },
    endDateTime: { dateTime: "2025-03-05T10:30:00.0000000Z", timeZone: "UTC" },
    staff: [{ id: "9d11e8e6-ba65-484b-afdc-c9dc83c1a200", name: "Vedant Jhunthra" }],
  },
];

// Convert UTC to local time (IST +5:30)
const convertToLocalTime = (utcDateTime) => {
  return moment.utc(utcDateTime).utcOffset("+05:30").format("HH:mm");
};

// Process the raw data
const processedEvents = rawData.map((event) => ({
  title: event.serviceName,
  description: event.customerName,
  start: convertToLocalTime(event.startDateTime.dateTime), // e.g., "13:30" (1:30 PM IST)
  end: convertToLocalTime(event.endDateTime.dateTime),
  staffId: event.staff[0].id,
  staffName: event.staff[0].name,
}));

// Group events by staff and add placeholder staff (Chirag Bhola and Deepak Kumar) to match the image
const staffData = [
  { name: "Chirag Bhola", status: "Busy", events: [] },
  { name: "Deepak Kumar", status: "Tentative", events: [] },
  {
    name: "Vedant Jhunthra",
    status: "",
    events: processedEvents.filter((event) => event.staffName === "Vedant Jhunthra"),
  },
];

// Time slots from 11 AM to 7 PM (as shown in the image)
export const timeSlots = [
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

export { staffData };