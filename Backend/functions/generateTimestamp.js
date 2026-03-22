const generateTimestamp = (days) => {
    const currentDate = new Date();
    const futureDate = new Date(currentDate);

    // Add the specified number of days
    futureDate.setDate(currentDate.getDate() + days);

    // Get the timestamp for the future date
    const timestamp = futureDate.getTime();

    return timestamp;
}

// // Example: Generate a timestamp for 7 days from now
// const sevenDaysFromNow = generateTimestamp(7);
// console.log(new Date(sevenDaysFromNow).getDate());
// console.log(sevenDaysFromNow);

module.exports = generateTimestamp;
