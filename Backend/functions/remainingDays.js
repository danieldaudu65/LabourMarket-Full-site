function daysRemaining(startDateStr, endDateStr) {
    // Parse the start and end dates from the input strings
    const startDateParts = startDateStr.split('/');
    const endDateParts = endDateStr.split('/');

    // Construct Date objects from the parsed date parts
    const startDate = new Date(startDateParts[2], startDateParts[1] - 1, startDateParts[0]);
    const endDate = new Date(endDateParts[2], endDateParts[1] - 1, endDateParts[0]);

    // Calculate the difference in milliseconds between the two dates
    const timeDifference = endDate.getTime() - startDate.getTime();

    // Convert milliseconds to days
    const daysDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

    return daysDifference;
}
function formatDate(timestamp) {
    // Create a new Date object using the timestamp
    const date = new Date(timestamp);

    // Get the day of the month and pad it with leading zero if necessary
    const day = String(date.getDate()).padStart(2, '0');

    // Get the month (0-indexed, so add 1) and pad it with leading zero if necessary
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Get the full year
    const year = date.getFullYear();

    // Format the date as DD/MM/YYYY
    return `${day}/${month}/${year}`;
}

module.exports = {daysRemaining, formatDate};