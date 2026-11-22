import { formatInTimeZone } from "date-fns-tz";

const formatToPHTime = (date) => {
  return formatInTimeZone(
    new Date(date),
    "Asia/Manila",
    "yyyy-MM-dd'T'HH:mm:ssXXX",
  );
};

const formatDateToDisplay = (date) => {
  return formatInTimeZone(new Date(date), "Asia/Manila", "MMM dd, yyyy");
};

export default {
  formatToPHTime,
  formatDateToDisplay,
};
