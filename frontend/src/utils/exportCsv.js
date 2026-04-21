export const exportToCsv = (data, filename = 'test_cases.csv') => {
  if (!data || !data.length) return;

  const headers = ['Test Case ID', 'Module Name', 'Scenario', 'Expected Result', 'Risk Level', 'Execution Status'];
  
  const csvContent = [
    headers.join(','),
    ...data.map(row => {
      return [
        `"${row.testCaseId}"`,
        `"${row.moduleName.replace(/"/g, '""')}"`,
        `"${row.scenario.replace(/"/g, '""')}"`,
        `"${row.expectedResult.replace(/"/g, '""')}"`,
        `"${row.riskLevel}"`,
        `"${row.status}"`
      ].join(',');
    })
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
