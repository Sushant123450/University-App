export const formatDateForInput = (dateString) => {
    if (!dateString || typeof dateString !== 'string') return '';

    // Extract date part only (ignore time if present)
    const dateOnly = dateString.split(' ')[0].split('T')[0];

    // Test for different date formats and convert to YYYY-MM-DD
    // 1. YYYY-MM-DD (already correct)
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateOnly)) {
        const [year, month, day] = dateOnly.split('-');
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    // 2. DD/MM/YYYY or MM/DD/YYYY - need to determine order
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateOnly)) {
        const parts = dateOnly.split('/');
        // Try to determine if day or month comes first by checking if first part > 12
        if (parseInt(parts[0]) > 12) {
            // Assume DD/MM/YYYY
            return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else {
            // Assume MM/DD/YYYY
            return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
    }

    // 3. DD-MM-YYYY or MM-DD-YYYY - similar to above
    if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(dateOnly)) {
        const parts = dateOnly.split('-');
        if (parseInt(parts[0]) > 12) {
            // Assume DD-MM-YYYY
            return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else {
            // Assume MM-DD-YYYY
            return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
    }

    // 4. YYYY/MM/DD
    if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(dateOnly)) {
        const [year, month, day] = dateOnly.split('/');
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    // 5. M/D/YYYY or D/M/YYYY (single digit)
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateOnly)) {
        const parts = dateOnly.split('/');
        if (parseInt(parts[0]) > 12) {
            // Assume D/M/YYYY
            return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else {
            // Assume M/D/YYYY
            return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
    }

    // Fallback - try to parse as ISO or let Date object handle it
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    } catch {
        return '';
    }
};