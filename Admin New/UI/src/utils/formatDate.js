export function formatDate(dateTimeStr) {
  if (!dateTimeStr) return { date: "", time: "" };

  const [datePart, timePart] = dateTimeStr.includes("T")
    ? dateTimeStr.split("T")
    : dateTimeStr.split(" ");

  const [year, month, day] = datePart.split("-");
  const [hourStr, minuteStr] = timePart.split(":");

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Format date: e.g., June 3, 2025
  const formattedDate = `${monthNames[parseInt(month) - 1]} ${parseInt(day)}, ${year}`;

  // Format time: e.g., 9:50 AM
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  const formattedTime = `${hour}:${minuteStr} ${ampm}`;

  return {
    date: formattedDate,
    time: formattedTime,
  };
}
