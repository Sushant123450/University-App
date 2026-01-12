export function formatDate(date) {
    const specificDate = new Date(date); 
    return specificDate.toISOString().split('T')[0];
  }