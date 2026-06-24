// DataViz Studio Logic & CSV Processing

document.addEventListener('DOMContentLoaded', () => {
    // Pre-loaded Datasets
    const sampleDatasets = {
        iris: `SepalLength,SepalWidth,PetalLength,PetalWidth,Species
5.1,3.5,1.4,0.2,setosa
4.9,3.0,1.4,0.2,setosa
4.7,3.2,1.3,0.2,setosa
4.6,3.1,1.5,0.2,setosa
5.0,3.6,1.4,0.2,setosa
7.0,3.2,4.7,1.4,versicolor
6.4,3.2,4.5,1.5,versicolor
6.9,3.1,4.9,1.5,versicolor
5.5,2.3,4.0,1.3,versicolor
6.5,2.8,4.6,1.5,versicolor
6.3,3.3,6.0,2.5,virginica
5.8,2.7,5.1,1.9,virginica
7.1,3.0,5.9,2.1,virginica
6.3,2.9,5.6,1.8,virginica
6.5,3.0,5.8,2.2,virginica`,
        housing: `SqFt,Bedrooms,Bathrooms,Age,Price
1500,3,2,15,250000
1800,3,2.5,10,295000
2400,4,3,5,410000
1200,2,1.5,25,185000
3100,5,4.5,2,550000
2000,3,2,12,320000
1650,3,2,18,240000
2200,4,2.5,8,365000
2800,4,3.5,4,475000
1350,2,2,22,210000
1900,3,2.5,14,310000
2600,4,3,6,430000`,
        students: `HoursStudied,Attendance,PracticeExams,ExamScore
12,95,3,88
8,85,2,72
15,98,5,96
5,70,1,54
10,90,4,82
7,80,2,68
14,97,4,93
9,88,3,78
11,92,3,84
4,65,0,45
13,94,5,91
6,75,1,59`
    };

    // State Variables
    let currentData = [];
    let headers = [];
    let chartInstance = null;

    // DOM Elements
    const datasetSelect = document.getElementById('dataset-select');
    const fileInput = document.getElementById('csv-file-input');
    const fileNameDisplay = document.getElementById('file-name-display');
    const chartType = document.getElementById('chart-type');
    const xAxisSelect = document.getElementById('x-axis-select');
    const yAxisSelect = document.getElementById('y-axis-select');
    const colorTheme = document.getElementById('color-theme');
    const renderChartBtn = document.getElementById('render-chart-btn');
    const dataCountBadge = document.getElementById('data-count-badge');
    const summaryStatsTable = document.getElementById('summary-stats-table').querySelector('tbody');
    const dataPreviewTable = document.getElementById('data-preview-table');

    // 1. Simple CSV Parser
    function parseCSV(csvText) {
        const lines = csvText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        if (lines.length === 0) return { headers: [], data: [] };

        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    const val = values[index].trim();
                    // Auto-parse numbers
                    row[header] = isNaN(val) ? val : parseFloat(val);
                });
                data.push(row);
            }
        }
        return { headers, data };
    }

    // 2. Load dataset
    function loadDataset(csvContent) {
        const parsed = parseCSV(csvContent);
        headers = parsed.headers;
        currentData = parsed.data;

        // Update row count badge
        dataCountBadge.textContent = `${currentData.length} records loaded`;

        // Update Axis Selectors
        updateAxisDropdowns();

        // Render Preview Table
        renderPreview();

        // Calculate and Render Summary Statistics
        calculateSummaryStats();

        // Render the default Chart
        renderChart();
    }

    // 3. Update dropdown options
    function updateAxisDropdowns() {
        xAxisSelect.innerHTML = '';
        yAxisSelect.innerHTML = '';

        headers.forEach((header, idx) => {
            const optX = document.createElement('option');
            optX.value = header;
            optX.textContent = header;
            // Set defaults
            if (idx === 0) optX.selected = true;
            xAxisSelect.appendChild(optX);

            const optY = document.createElement('option');
            optY.value = header;
            optY.textContent = header;
            if (idx === Math.min(1, headers.length - 1)) optY.selected = true;
            yAxisSelect.appendChild(optY);
        });
    }

    // 4. Render Preview (first 5 rows)
    function renderPreview() {
        if (!dataPreviewTable) return;
        
        const thead = dataPreviewTable.querySelector('thead');
        const tbody = dataPreviewTable.querySelector('tbody') || document.createElement('tbody');
        
        thead.innerHTML = '';
        tbody.innerHTML = '';

        // Headers
        const headerRow = document.createElement('tr');
        headers.forEach(h => {
            const th = document.createElement('th');
            th.textContent = h;
            headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);

        // Body (First 5 records)
        const previewRows = currentData.slice(0, 5);
        previewRows.forEach(row => {
            const tr = document.createElement('tr');
            headers.forEach(h => {
                const td = document.createElement('td');
                td.textContent = row[h];
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });

        if (!dataPreviewTable.querySelector('tbody')) {
            dataPreviewTable.appendChild(tbody);
        }
    }

    // 5. Calculate Descriptive Statistics
    function calculateSummaryStats() {
        if (!summaryStatsTable) return;
        summaryStatsTable.innerHTML = '';

        headers.forEach(h => {
            // Check if column is numeric
            const values = currentData.map(d => d[h]).filter(v => typeof v === 'number');
            if (values.length === 0) return; // Skip non-numeric fields

            const count = values.length;
            const mean = (values.reduce((sum, val) => sum + val, 0) / count).toFixed(2);
            
            // Median
            const sorted = [...values].sort((a, b) => a - b);
            const mid = Math.floor(count / 2);
            const median = (count % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2).toFixed(2);

            const min = Math.min(...values).toFixed(2);
            const max = Math.max(...values).toFixed(2);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 700;">${h}</td>
                <td>${mean}</td>
                <td>${median}</td>
                <td>${min}</td>
                <td>${max}</td>
            `;
            summaryStatsTable.appendChild(tr);
        });
    }

    // 6. Draw Chart using Chart.js
    function renderChart() {
        const xVar = xAxisSelect.value;
        const yVar = yAxisSelect.value;
        const type = chartType.value;
        const color = colorTheme.value;

        if (!xVar || !yVar || currentData.length === 0) return;

        // Destroy previous chart to avoid hover overlay conflicts
        if (chartInstance) {
            chartInstance.destroy();
        }

        const ctx = document.getElementById('main-chart').getContext('2d');
        let chartDataConfig = {};

        if (type === 'scatter') {
            const scatterPoints = currentData.map(d => ({
                x: typeof d[xVar] === 'number' ? d[xVar] : d[xVar], 
                y: typeof d[yVar] === 'number' ? d[yVar] : d[yVar]
            }));

            chartDataConfig = {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: `${yVar} vs ${xVar}`,
                        data: scatterPoints,
                        backgroundColor: color,
                        borderColor: color,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: { display: true, text: xVar, color: '#94a3b8' },
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8' }
                        },
                        y: {
                            title: { display: true, text: yVar, color: '#94a3b8' },
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8' }
                        }
                    },
                    plugins: {
                        legend: { labels: { color: '#f8fafc' } }
                    }
                }
            };
        } else if (type === 'bar') {
            // Sort data by X variable for better visualization structure
            const labels = currentData.map(d => d[xVar]);
            const values = currentData.map(d => d[yVar]);

            chartDataConfig = {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: yVar,
                        data: values,
                        backgroundColor: color + 'bf', // Add transparency
                        borderColor: color,
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: { display: true, text: xVar, color: '#94a3b8' },
                            grid: { display: false },
                            ticks: { color: '#94a3b8' }
                        },
                        y: {
                            title: { display: true, text: yVar, color: '#94a3b8' },
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8' }
                        }
                    },
                    plugins: {
                        legend: { labels: { color: '#f8fafc' } }
                    }
                }
            };
        } else if (type === 'line') {
            const labels = currentData.map(d => d[xVar]);
            const values = currentData.map(d => d[yVar]);

            chartDataConfig = {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: yVar,
                        data: values,
                        borderColor: color,
                        backgroundColor: color + '20', // transparent fill
                        fill: true,
                        tension: 0.2,
                        pointRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: { display: true, text: xVar, color: '#94a3b8' },
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8' }
                        },
                        y: {
                            title: { display: true, text: yVar, color: '#94a3b8' },
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8' }
                        }
                    },
                    plugins: {
                        legend: { labels: { color: '#f8fafc' } }
                    }
                }
            };
        }

        chartInstance = new Chart(ctx, chartDataConfig);
    }

    // --- Interactive Event Listeners ---

    // 1. Dropdown dataset changes
    datasetSelect.addEventListener('change', () => {
        const val = datasetSelect.value;
        if (sampleDatasets[val]) {
            fileNameDisplay.textContent = "Preloaded Sample Dataset";
            fileInput.value = ''; // Reset uploader input
            loadDataset(sampleDatasets[val]);
        }
    });

    // 2. Custom CSV File uploads
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            fileNameDisplay.textContent = file.name;
            const reader = new FileReader();
            reader.onload = function(evt) {
                const text = evt.target.result;
                loadDataset(text);
            };
            reader.readAsText(file);
        }
    });

    // 3. Render Button triggers
    renderChartBtn.addEventListener('click', renderChart);

    // Initialise Default Load (Iris Dataset)
    loadDataset(sampleDatasets.iris);
});
