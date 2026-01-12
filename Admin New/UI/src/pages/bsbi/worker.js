self.importScripts('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.17.1/xlsx.full.min.js');

self.onmessage = function(e) {
  const file = e.data.file;
  const reader = new FileReader();

  reader.onload = function(event) {
    const binaryStr = event.target.result;
    const workbook = XLSX.read(binaryStr, { type: 'binary' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    self.postMessage({ type: 'success', data: jsonData });
  };

  reader.onerror = function(err) {
    self.postMessage({ type: 'error', message: err.message });
  };

  reader.readAsBinaryString(file);
};
