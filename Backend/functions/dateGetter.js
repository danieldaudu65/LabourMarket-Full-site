const dateGetter = (day) => {
    if (day === 0) {
        return "Sunday";
    } else if (day === 1) {
        return "Monday";
    } else if (day === 2) {
        return "Tuesday";
    } else if (day === 3) {
        return "Wednesday";
    } else if (day === 4) {
        return "Thursday";
    } else if (day === 5) {
        return "Friday";
    } else if (day === 6) {
        return "Saturday";
    }
}
const monthGetter = (dateString) => {
    // Ensure the input dateString is provided
    if (!dateString) {
        throw new Error('Date string is required');
    }

    // Parse the dateString into a Date object
    const parts = dateString.split('/');
    if (parts.length !== 3) {
        throw new Error('Invalid date format. Please provide date in DD/MM/YYYY format');
    }

    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Months are zero-based in JavaScript
    const year = parseInt(parts[2], 10);
    const date = new Date(year, month, day);

    // Array to map month numbers to month names
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Get the month component from the date
    const monthIndex = date.getMonth();
    const monthName = monthNames[monthIndex];

    // Return the month name
    return monthName;
}

const isWithinLast30Days = (timestamp) => {
    // Get the current timestamp in milliseconds
    const currentTimestamp = Date.now();

    // Calculate the timestamp for 30 days ago
    const thirtyDaysAgo = currentTimestamp - (30 * 24 * 60 * 60 * 1000);

    // Return true if the given timestamp is greater than or equal to thirtyDaysAgo
    return timestamp >= thirtyDaysAgo;
}

const isWithinlast7Days = (timestamp) => {
    // Get the current timestamp in milliseconds
    const currentTimestamp = Date.now();

    // Calculate the timestamp for 7 days ago
    const sevenDaysAgo = currentTimestamp - (7 * 24 * 60 * 60 * 1000);

    // Return true if the given timestamp is greater than or equal to sevenDaysAgo
    return timestamp >= sevenDaysAgo;
}

const isWithinLast30DaysTimestamp = () => {
    return Date.now() - (30 * 24 * 60 * 60 * 1000);
}

const isWithinLast7DaysTimestamp = () => {
    return Date.now() - (7 * 24 * 60 * 60 * 1000);
}

const isWithinLast365DaysTimestamp = () => {
    return Date.now() - (365 * 24 * 60 * 60 * 1000);
};

const isWithinCurrentDay = (timestamp) => {
    // Get the current date
    const currentDate = new Date();
    // Get the start of the current day (midnight)
    const startOfDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    // Get the end of the current day (just before midnight of the next day)
    const endOfDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);

    // Convert the timestamp to a Date object
    const date = new Date(timestamp);

    // Check if the timestamp falls within the current day
    return date >= startOfDay && date < endOfDay;
}
function isBeforeCurrentDate(timestamp) {
    // Get the current date at midnight
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    // Compare the timestamp with the current date
    return timestamp < currentDate.getTime();
}

const getMinutesOfDay = (timeStr) => {
    // Split the time string into hours and minutes
    const [hours, minutes] = timeStr.split(':').map(Number);

    // Calculate the minutes of the day
    const minutesOfDay = hours * 60 + minutes;
    return minutesOfDay;
};

module.exports = {
    dateGetter,
    monthGetter,
    isWithinlast7Days,
    isWithinLast30Days,
    isWithinCurrentDay,
    isBeforeCurrentDate,
    getMinutesOfDay,
    isWithinLast30DaysTimestamp,
    isWithinLast7DaysTimestamp,
    isWithinLast365DaysTimestamp
};