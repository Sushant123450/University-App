const moment = require('moment');

const formatDate = (dateString) => {
    if (!dateString || typeof dateString !== 'string') return '';

    const dateOnly = dateString.split(' ')[0].split('T')[0];

    const possibleFormats = [
        'MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD',
        'MM-DD-YYYY', 'DD-MM-YYYY', 'YYYY/MM/DD',
        'M/D/YYYY', 'D/M/YYYY' // single-digit versions
    ];

    for (const fmt of possibleFormats) {
        const parsed = moment(dateOnly, fmt, true); // true = strict parsing
        if (parsed.isValid()) {
            return parsed.format('YYYY-MM-DD');
        }
    }

    return dateString; // fallback if none match
}

module.exports = {formatDate}