// Function to format date to mm/dd/yyyy in Nigerian timezone
function formatDateToMMDDYYYY(timestamp) {
    const date = new Date(timestamp);
    const options = { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Africa/Lagos' };
    const formattedDate = date.toLocaleDateString('en-GB', options); // en-GB format is dd/mm/yyyy
    return formattedDate;  
}

module.exports = { formatDateToMMDDYYYY };