const calculatePercentageIncrease = (newValue, difference) => {
    // Ensure both values are numbers
    if (typeof newValue !== 'number' || typeof difference !== 'number') {
        throw new Error('Both newValue and difference must be numbers');
    }

    // Calculate the old value
    const oldValue = newValue - difference;

    // Calculate the percentage increase
    const percentageIncrease = (difference / oldValue) * 100;

    // Return the percentage increase
    return percentageIncrease;
}

module.exports = calculatePercentageIncrease;