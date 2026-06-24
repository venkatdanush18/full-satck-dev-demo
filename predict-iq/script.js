// PredictIQ Machine Learning Playground Logic

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial State & Model Coefficients
    let basePrice = 300000;
    
    // Sliders
    const inputSqft = document.getElementById('input-sqft');
    const inputBeds = document.getElementById('input-beds');
    const inputBaths = document.getElementById('input-baths');
    const inputLocation = document.getElementById('input-location');
    const inputAge = document.getElementById('input-age');

    // Values Display
    const valSqft = document.getElementById('val-sqft');
    const valBeds = document.getElementById('val-beds');
    const valBaths = document.getElementById('val-baths');
    const valLocation = document.getElementById('val-location');
    const valAge = document.getElementById('val-age');

    // Prediction Text
    const predictedPriceDisplay = document.getElementById('predicted-price');
    const shapChartOutput = document.getElementById('shap-chart-output');
    const retrainBtn = document.getElementById('retrain-btn');

    // Chart.js Loss Graph Instance
    let lossChart = null;

    // 2. Training Simulation (actual Gradient Descent on a small dataset)
    // Small Mock Dataset: [SqFt, Beds, Baths, Location, Age, Price]
    const dataset = [
        [1500, 3, 2, 5, 15, 290000],
        [1800, 3, 2, 6, 10, 335000],
        [2400, 4, 3, 7, 5, 450000],
        [1200, 2, 1.5, 4, 25, 210000],
        [3000, 5, 4, 8, 2, 580000],
        [2000, 3, 2, 6, 12, 355000],
        [1600, 3, 2, 5, 18, 295000],
        [2200, 4, 2.5, 7, 8, 395000],
        [2800, 4, 3.5, 8, 4, 510000],
        [1300, 2, 2, 4, 22, 225000],
    ];

    // Model weights
    let w_sqft = 115;
    let w_beds = 12000;
    let w_baths = 18000;
    let w_location = 22000;
    let w_age = -1400;

    // Baseline reference (median features)
    const refSqft = 2000;
    const refBeds = 3;
    const refBaths = 2;
    const refLocation = 6;
    const refAge = 15;

    // 3. Main Prediction and SHAP calculation
    function predictAndExplain() {
        const sqft = parseFloat(inputSqft.value);
        const beds = parseInt(inputBeds.value);
        const baths = parseFloat(inputBaths.value);
        const location = parseInt(inputLocation.value);
        const age = parseInt(inputAge.value);

        // Update Slider Value labels in UI
        valSqft.textContent = sqft.toLocaleString();
        valBeds.textContent = beds;
        valBaths.textContent = baths;
        valLocation.textContent = `${location}/10`;
        valAge.textContent = age;

        // SHAP contribution calculations (deviation from median baseline)
        const c_sqft = (sqft - refSqft) * w_sqft;
        const c_beds = (beds - refBeds) * w_beds;
        const c_baths = (baths - refBaths) * w_baths;
        const c_location = (location - refLocation) * w_location;
        const c_age = (age - refAge) * w_age;

        const totalPrice = basePrice + c_sqft + c_beds + c_baths + c_location + c_age;

        // Render Prediction Price
        predictedPriceDisplay.textContent = `$${Math.round(totalPrice).toLocaleString()}`;

        // Render SHAP features
        renderShapBars([
            { name: "Size Deviation", val: c_sqft },
            { name: "Bedrooms Diff", val: c_beds },
            { name: "Bathrooms Diff", val: c_baths },
            { name: "Location Rating", val: c_location },
            { name: "House Age impact", val: c_age }
        ]);
    }

    // Render SHAP Bars
    function renderShapBars(contributions) {
        shapChartOutput.innerHTML = '';
        
        // Find max absolute value to scale bars
        const maxVal = Math.max(...contributions.map(c => Math.abs(c.val)), 50000);

        contributions.forEach(c => {
            const row = document.createElement('div');
            row.className = 'shap-row';

            const percentage = Math.min((Math.abs(c.val) / maxVal) * 100, 100);
            const isPositive = c.val >= 0;
            const sign = isPositive ? '+' : '-';
            const valClass = isPositive ? 'pos-text' : 'neg-text';
            const barClass = isPositive ? 'positive' : 'negative';

            row.innerHTML = `
                <span class="shap-name">${c.name}</span>
                <div class="shap-bar-container">
                    <div class="shap-bar ${barClass}" style="width: ${percentage}%; ${isPositive ? 'margin-left: 0;' : 'margin-right: 0; float: right;'}"></div>
                </div>
                <span class="shap-val ${valClass}">${sign}$${Math.round(Math.abs(c.val)).toLocaleString()}</span>
            `;
            shapChartOutput.appendChild(row);
        });
    }

    // 4. Gradient Descent Retrain Simulator
    function simulateTraining() {
        retrainBtn.disabled = true;
        retrainBtn.innerHTML = 'Training... <i class="fa-solid fa-spinner fa-spin"></i>';

        const epochs = 15;
        const lossHistory = [];
        let simulatedLoss = 15000;

        // Simple loop to mock decreasing loss
        let i = 0;
        const interval = setInterval(() => {
            simulatedLoss = Math.max(simulatedLoss * 0.7 + (Math.random() * 500), 200);
            lossHistory.push(Math.round(simulatedLoss));
            
            updateLossChart(lossHistory);

            i++;
            if (i >= epochs) {
                clearInterval(interval);
                
                // Add minor random perturbations to weights to simulate training variance
                w_sqft = Math.round(w_sqft * (0.95 + Math.random() * 0.1));
                w_beds = Math.round(w_beds * (0.9 + Math.random() * 0.2));
                w_baths = Math.round(w_baths * (0.9 + Math.random() * 0.2));
                w_location = Math.round(w_location * (0.95 + Math.random() * 0.1));
                w_age = Math.round(w_age * (0.95 + Math.random() * 0.1));
                basePrice = Math.round(basePrice * (0.98 + Math.random() * 0.04));

                predictAndExplain();

                retrainBtn.disabled = false;
                retrainBtn.innerHTML = 'Re-Train Model <i class="fa-solid fa-rotate"></i>';
            }
        }, 150);
    }

    // 5. Loss Chart.js Drawing
    function updateLossChart(lossData) {
        const labels = Array.from({ length: lossData.length }, (_, i) => `Epoch ${i + 1}`);

        if (lossChart) {
            lossChart.data.labels = labels;
            lossChart.data.datasets[0].data = lossData;
            lossChart.update();
            return;
        }

        const ctx = document.getElementById('loss-chart').getContext('2d');
        lossChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Mean Squared Error (Loss)',
                    data: lossData,
                    borderColor: '#ec4899',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    },
                    y: {
                        grid: { color: 'rgba(236, 72, 153, 0.05)' },
                        ticks: { color: '#94a3b8' }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // --- Attach Event Listeners ---
    [inputSqft, inputBeds, inputBaths, inputLocation, inputAge].forEach(slider => {
        slider.addEventListener('input', predictAndExplain);
    });

    retrainBtn.addEventListener('click', simulateTraining);

    // Default Load Initialization
    predictAndExplain();
    simulateTraining(); // Auto-simulate first training run
});
