// Interactive pH Soil Detector Application

class PHSoilDetector {
    constructor() {
        this.currentPH = 7.0;
        this.favorites = this.loadFavorites();
        this.soilData = {};
        this.init();
    }

    async init() {
        await this.loadSoilData();
        this.setupEventListeners();
        this.updateDisplay();
        this.renderFavorites();
    }

    async loadSoilData() {
        try {
            // Load soil data from the provided JSON file
            const response = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0e8846a4f865cc3bf031cb4cb2dec956/846219eb-89da-4dce-89bb-09bcc7ca2c70/3c493f56.json');
            this.soilData = await response.json();
        } catch (error) {
            console.error('Error loading soil data:', error);
            // Fallback data in case the external file fails to load
            this.soilData = this.getFallbackData();
        }
    }

    getFallbackData() {
        return {
            "1.0": {
                "soil_type": "Extremely Acidic - Toxic Environment",
                "description": "Extremely hostile environment with very high aluminum toxicity. Mostly found in acid mine drainage areas.",
                "crops": [],
                "weather": "Variable, often associated with industrial pollution or mining areas",
                "characteristics": ["High aluminum toxicity", "Very low nutrient availability", "Poor plant survival", "Often contaminated"],
                "facts": "pH 1.0 is found in severely polluted environments and is unsuitable for most life forms."
            },
            "3.5": {
                "soil_type": "Very Strongly Acidic",
                "description": "Strongly acidic soils requiring careful management for most crops",
                "crops": ["Cranberries", "Blueberries", "Azaleas", "Rhododendrons"],
                "weather": "Cool, moist climates with 40-60 inches annual rainfall",
                "characteristics": ["High aluminum availability", "Iron and manganese may be toxic", "Low calcium and magnesium"],
                "facts": "Blueberries thrive in pH 3.5-4.5, making this an ideal range for berry production."
            },
            "5.5": {
                "soil_type": "Slightly Acidic",
                "description": "Optimal balance of nutrients for many crops, excellent growing conditions",
                "crops": ["Wheat", "Corn", "Soybeans", "Tomatoes", "Beans", "Strawberries", "Apples"],
                "weather": "Temperate climate, 20-35 inches rainfall, 70-85°F optimal growing temperatures",
                "characteristics": ["Optimal nutrient balance", "Good bacterial activity", "Excellent phosphorus availability"],
                "facts": "pH 5.5 provides the best balance of nutrient availability for most crops."
            },
            "7.0": {
                "soil_type": "Neutral",
                "description": "Neutral soil with balanced conditions for most crops",
                "crops": ["Alfalfa", "Sugar beets", "Asparagus", "Onions", "Garlic", "Most vegetables"],
                "weather": "Optimal growing conditions, 18-28 inches rainfall, 70-85°F",
                "characteristics": ["Perfect pH balance", "Maximum biological activity", "All nutrients available"],
                "facts": "pH 7.0 represents the balance point between acidic and alkaline conditions."
            },
            "8.5": {
                "soil_type": "Strongly Alkaline",
                "description": "High alkaline soils requiring specialized crop selection",
                "crops": ["Sugar beets", "Barley", "Cotton", "Salt-tolerant sorghum"],
                "weather": "Arid conditions, 6-15 inches rainfall, very hot summers",
                "characteristics": ["Severe iron deficiency", "High sodium possible", "Limited crop options"],
                "facts": "Sugar beets can tolerate pH up to 8.5 better than most crops."
            },
            "10.0": {
                "soil_type": "Extremely Alkaline - Desert/Saline",
                "description": "Extreme alkaline conditions found in salt flats and desert areas",
                "crops": ["Only specialized salt-tolerant plants"],
                "weather": "Desert conditions, minimal rainfall, extreme daily temperature variations",
                "characteristics": ["Extreme sodium levels", "Poor plant growth", "Requires major remediation"],
                "facts": "pH 10.0 soils are typically found in salt flats and require extensive treatment for agriculture."
            }
        };
    }

    setupEventListeners() {
        // pH Scale interaction
        const phScale = document.getElementById('phScale');
        const phThumb = document.getElementById('phThumb');
        const phInput = document.getElementById('phInput');
        const setPhBtn = document.getElementById('setPhBtn');
        const analyzeBtn = document.getElementById('analyzeBtn');

        // Drag functionality for pH slider
        let isDragging = false;
        
        phThumb.addEventListener('mousedown', (e) => {
            isDragging = true;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                this.handleSliderDrag(e, phScale);
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Touch events for mobile
        phThumb.addEventListener('touchstart', (e) => {
            isDragging = true;
            e.preventDefault();
        });

        document.addEventListener('touchmove', (e) => {
            if (isDragging) {
                const touch = e.touches[0];
                this.handleSliderDrag(touch, phScale);
                e.preventDefault();
            }
        });

        document.addEventListener('touchend', () => {
            isDragging = false;
        });

        // Click on pH scale
        phScale.addEventListener('click', (e) => {
            if (e.target !== phThumb) {
                this.handleSliderDrag(e, phScale);
            }
        });

        // pH markers click
        document.querySelectorAll('.ph-marker').forEach(marker => {
            marker.addEventListener('click', () => {
                const ph = parseFloat(marker.dataset.ph);
                this.setPH(ph);
            });
        });

        // pH input field
        phInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value) && value >= 0 && value <= 14) {
                this.setPH(value);
            }
        });

        setPhBtn.addEventListener('click', () => {
            const value = parseFloat(phInput.value);
            if (!isNaN(value) && value >= 0 && value <= 14) {
                this.setPH(value);
            } else {
                alert('Please enter a valid pH value between 0 and 14');
            }
        });

        // Quick pH buttons
        document.querySelectorAll('.quick-ph-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const ph = parseFloat(btn.dataset.ph);
                this.setPH(ph);
            });
        });

        // Analyze button
        analyzeBtn.addEventListener('click', () => {
            this.openAnalysisWindow(this.currentPH);
        });

        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const cropSearch = document.getElementById('cropSearch');

        searchBtn.addEventListener('click', () => {
            this.searchCrops(cropSearch.value);
        });

        cropSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchCrops(cropSearch.value);
            }
        });

        // Keyboard accessibility
        phScale.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                case 'ArrowDown':
                    e.preventDefault();
                    this.setPH(Math.max(0, this.currentPH - 0.1));
                    break;
                case 'ArrowRight':
                case 'ArrowUp':
                    e.preventDefault();
                    this.setPH(Math.min(14, this.currentPH + 0.1));
                    break;
                case 'Home':
                    e.preventDefault();
                    this.setPH(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.setPH(14);
                    break;
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    this.openAnalysisWindow(this.currentPH);
                    break;
            }
        });

        // Add tabindex for keyboard navigation
        phScale.setAttribute('tabindex', '0');
    }

    handleSliderDrag(e, phScale) {
        const rect = phScale.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        const ph = Math.round(percentage * 140) / 10; // 0 to 14 with 0.1 precision
        this.setPH(ph);
    }

    setPH(value) {
        this.currentPH = Math.max(0, Math.min(14, Math.round(value * 10) / 10));
        this.updateDisplay();
    }

    updateDisplay() {
        const phDisplay = document.getElementById('phDisplay');
        const phInput = document.getElementById('phInput');
        const phThumb = document.getElementById('phThumb');

        phDisplay.textContent = this.currentPH.toFixed(1);
        phInput.value = this.currentPH.toFixed(1);

        // Update thumb position
        const percentage = this.currentPH / 14;
        phThumb.style.left = `${percentage * 100}%`;

        // Update pH display color based on value
        if (this.currentPH < 7) {
            phDisplay.style.color = 'var(--color-ph-acidic)';
            phDisplay.style.borderColor = 'var(--color-ph-acidic)';
        } else if (this.currentPH === 7) {
            phDisplay.style.color = 'var(--color-ph-neutral)';
            phDisplay.style.borderColor = 'var(--color-ph-neutral)';
        } else {
            phDisplay.style.color = 'var(--color-ph-alkaline)';
            phDisplay.style.borderColor = 'var(--color-ph-alkaline)';
        }
    }

    openAnalysisWindow(ph) {
        this.showLoading();
        
        // Get soil data first
        const data = this.getSoilDataForPH(ph);
        
        setTimeout(() => {
            this.hideLoading();
            
            try {
                const windowContent = this.generateAnalysisHTML(ph, data);
                
                const analysisWindow = window.open(
                    '',
                    `analysis_ph_${ph}`,
                    'width=900,height=700,scrollbars=yes,resizable=yes,toolbar=no,menubar=no,location=no'
                );
                
                if (analysisWindow) {
                    // Write content and prevent auto-close
                    analysisWindow.document.open();
                    analysisWindow.document.write(windowContent);
                    analysisWindow.document.close();
                    
                    // Add reference to main window for communication
                    analysisWindow.mainApp = this;
                    
                    // Focus the new window
                    analysisWindow.focus();
                } else {
                    alert('Please allow popups for this website to view the detailed soil analysis. Check your browser\'s popup blocker settings.');
                }
            } catch (error) {
                console.error('Error opening analysis window:', error);
                alert('Error opening analysis window. Please try again.');
            }
        }, 1000);
    }

    getSoilDataForPH(ph) {
        const phStr = ph.toFixed(1);
        
        // First try exact match
        if (this.soilData[phStr]) {
            return this.soilData[phStr];
        }

        // Find closest pH value
        const availablePHs = Object.keys(this.soilData).map(parseFloat).sort((a, b) => a - b);
        let closestPH = availablePHs[0];
        let minDiff = Math.abs(ph - closestPH);

        for (const availablePH of availablePHs) {
            const diff = Math.abs(ph - availablePH);
            if (diff < minDiff) {
                minDiff = diff;
                closestPH = availablePH;
            }
        }

        return this.soilData[closestPH.toFixed(1)] || this.generateDefaultData(ph);
    }

    generateDefaultData(ph) {
        let soilType, description, crops, weather, characteristics, facts;

        if (ph < 3.5) {
            soilType = "Extremely Acidic";
            description = "Very acidic soil with challenging growing conditions";
            crops = ["Specialized acid-tolerant plants"];
            weather = "Cool, moist conditions";
            characteristics = ["High acidity", "Aluminum toxicity possible", "Limited nutrient availability"];
            facts = "Few plants can tolerate such extreme acidity.";
        } else if (ph < 5.5) {
            soilType = "Acidic";
            description = "Acidic soil suitable for acid-loving plants";
            crops = ["Blueberries", "Cranberries", "Azaleas", "Potatoes"];
            weather = "Cool to moderate climate, adequate rainfall";
            characteristics = ["Good iron availability", "May need lime for some crops", "Suitable for berries"];
            facts = "Many berries prefer acidic conditions.";
        } else if (ph < 7.5) {
            soilType = "Neutral to Slightly Acidic";
            description = "Excellent growing conditions for most crops";
            crops = ["Tomatoes", "Corn", "Wheat", "Most vegetables"];
            weather = "Temperate climate, moderate rainfall";
            characteristics = ["Optimal nutrient availability", "Good biological activity", "Suitable for most plants"];
            facts = "This pH range is ideal for most agricultural crops.";
        } else if (ph < 9.0) {
            soilType = "Alkaline";
            description = "Alkaline soil common in arid regions";
            crops = ["Barley", "Sugar beets", "Cotton"];
            weather = "Arid to semi-arid conditions";
            characteristics = ["High calcium content", "Iron deficiency possible", "Limited crop options"];
            facts = "Some crops are specifically adapted to alkaline conditions.";
        } else {
            soilType = "Highly Alkaline";
            description = "Very alkaline soil with challenging conditions";
            crops = ["Salt-tolerant plants only"];
            weather = "Desert conditions, minimal rainfall";
            characteristics = ["High sodium content", "Poor plant growth", "Requires remediation"];
            facts = "Very few plants can survive in highly alkaline conditions.";
        }

        return { soil_type: soilType, description, crops, weather, characteristics, facts };
    }

    generateAnalysisHTML(ph, data) {
        const cropCards = data.crops && data.crops.length > 0 
            ? data.crops.map(crop => this.generateCropCard(crop)).join('')
            : '<div class="no-crops"><h3>🚫 No Suitable Crops</h3><p>This pH level is not suitable for agricultural crops.</p></div>';

        const characteristics = data.characteristics.map(char => `<li>${char}</li>`).join('');

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>pH ${ph} Soil Analysis - Interactive pH Soil Detector</title>
    <style>
        :root {
            --color-primary: #218A8D;
            --color-secondary: #5E5E40;
            --color-success: #22c55e;
            --color-warning: #f59e0b;
            --color-error: #ef4444;
            --color-text: #1f2937;
            --color-text-light: #6b7280;
            --color-bg: #f9fafb;
            --color-surface: #ffffff;
            --color-border: rgba(94, 82, 64, 0.2);
            --radius: 8px;
            --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            color: var(--color-text);
            min-height: 100vh;
            padding: 10px;
        }

        .container {
            max-width: 850px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background: linear-gradient(135deg, var(--color-primary) 0%, #134252 100%);
            color: white;
            padding: 30px;
            border-radius: var(--radius);
            margin-bottom: 30px;
            text-align: center;
            box-shadow: var(--shadow);
        }

        .ph-value {
            font-size: 3em;
            font-weight: bold;
            margin-bottom: 10px;
        }

        .soil-type {
            font-size: 1.5em;
            margin-bottom: 5px;
        }

        .section {
            background: var(--color-surface);
            padding: 25px;
            margin-bottom: 20px;
            border-radius: var(--radius);
            box-shadow: var(--shadow);
            border: 1px solid var(--color-border);
        }

        .section-title {
            font-size: 1.4em;
            margin-bottom: 15px;
            color: var(--color-primary);
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .crops-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }

        .crop-card {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            padding: 15px;
            border-radius: var(--radius);
            border: 2px solid var(--color-success);
            text-align: center;
            transition: transform 0.2s ease;
        }

        .crop-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 15px rgba(34, 197, 94, 0.2);
        }

        .crop-emoji {
            font-size: 2em;
            margin-bottom: 8px;
            display: block;
        }

        .crop-name {
            font-weight: bold;
            color: var(--color-success);
            margin-bottom: 5px;
        }

        .characteristics-list {
            list-style: none;
            margin-top: 10px;
        }

        .characteristics-list li {
            padding: 8px 0;
            border-bottom: 1px solid #f3f4f6;
            position: relative;
            padding-left: 20px;
        }

        .characteristics-list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: var(--color-success);
            font-weight: bold;
        }

        .weather-info {
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
            padding: 15px;
            border-radius: var(--radius);
            border-left: 4px solid #3b82f6;
        }

        .facts-box {
            background: linear-gradient(135deg, #fefce8 0%, #fef3c7 100%);
            padding: 15px;
            border-radius: var(--radius);
            border-left: 4px solid var(--color-warning);
        }

        .no-crops {
            text-align: center;
            padding: 30px;
            background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
            border-radius: var(--radius);
            border: 2px solid var(--color-error);
        }

        .no-crops h3 {
            color: var(--color-error);
            margin-bottom: 10px;
        }

        .comparison-section {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 20px;
        }

        .compare-btn {
            background: var(--color-primary);
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: var(--radius);
            cursor: pointer;
            font-size: 0.9em;
            transition: all 0.2s ease;
        }

        .compare-btn:hover:not(:disabled) {
            background: #1a6b6e;
            transform: translateY(-1px);
        }

        .compare-btn:disabled {
            background: #6b7280;
            cursor: not-allowed;
        }

        .actions {
            display: flex;
            gap: 10px;
            margin-top: 20px;
            flex-wrap: wrap;
        }

        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: var(--radius);
            cursor: pointer;
            font-size: 1em;
            transition: all 0.2s ease;
        }

        .btn-primary {
            background: var(--color-primary);
            color: white;
        }

        .btn-secondary {
            background: #f3f4f6;
            color: var(--color-text);
            border: 1px solid var(--color-border);
        }

        .btn:hover {
            transform: translateY(-1px);
            box-shadow: var(--shadow);
        }

        @media (max-width: 768px) {
            .container {
                padding: 10px;
            }
            
            .header {
                padding: 20px;
            }
            
            .ph-value {
                font-size: 2em;
            }
            
            .crops-grid {
                grid-template-columns: 1fr;
            }
            
            .actions {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="ph-value">pH ${ph}</div>
            <div class="soil-type">${data.soil_type}</div>
        </div>

        <div class="section">
            <h2 class="section-title">📋 Soil Description</h2>
            <p>${data.description}</p>
        </div>

        <div class="section">
            <h2 class="section-title">🌾 Recommended Crops</h2>
            <div class="crops-container">
                ${cropCards}
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">🌤️ Weather Conditions</h2>
            <div class="weather-info">
                <p>${data.weather}</p>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">🔬 Soil Characteristics</h2>
            <ul class="characteristics-list">
                ${characteristics}
            </ul>
        </div>

        <div class="section">
            <h2 class="section-title">💡 Did You Know?</h2>
            <div class="facts-box">
                <p>${data.facts}</p>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">⚖️ Compare pH Levels</h2>
            <div class="comparison-section">
                <button class="compare-btn" onclick="comparePH(${Math.max(0, ph - 0.1)})">
                    pH ${Math.max(0, ph - 0.1).toFixed(1)}
                </button>
                <button class="compare-btn" disabled>
                    Current: pH ${ph}
                </button>
                <button class="compare-btn" onclick="comparePH(${Math.min(14, ph + 0.1)})">
                    pH ${Math.min(14, ph + 0.1).toFixed(1)}
                </button>
            </div>
        </div>

        <div class="actions">
            <button class="btn btn-primary" onclick="addToFavorites(${ph})">⭐ Add to Favorites</button>
            <button class="btn btn-secondary" onclick="window.print()">🖨️ Print Report</button>
            <button class="btn btn-secondary" onclick="window.close()">❌ Close Window</button>
        </div>
    </div>

    <script>
        function comparePH(newPH) {
            if (window.mainApp) {
                window.mainApp.openAnalysisWindow(newPH);
            } else if (window.opener && window.opener.phDetector) {
                window.opener.phDetector.openAnalysisWindow(newPH);
            }
        }

        function addToFavorites(ph) {
            try {
                let mainApp = null;
                if (window.mainApp) {
                    mainApp = window.mainApp;
                } else if (window.opener && window.opener.phDetector) {
                    mainApp = window.opener.phDetector;
                }
                
                if (mainApp) {
                    mainApp.addToFavorites(ph);
                    alert('pH ' + ph + ' added to favorites!');
                } else {
                    alert('Unable to add to favorites - connection to main window lost.');
                }
            } catch (error) {
                console.error('Error adding to favorites:', error);
                alert('Error adding to favorites');
            }
        }
    </script>
</body>
</html>`;
    }

    generateCropCard(crop) {
        const emoji = this.getCropEmoji(crop);
        return `
            <div class="crop-card">
                <span class="crop-emoji">${emoji}</span>
                <div class="crop-name">${crop}</div>
            </div>
        `;
    }

    getCropEmoji(crop) {
        const cropEmojis = {
            'cranberries': '🫐',
            'blueberries': '🫐', 
            'azaleas': '🌺',
            'rhododendrons': '🌸',
            'potatoes': '🥔',
            'sweet potatoes': '🍠',
            'hydrangeas': '🌺',
            'strawberries': '🍓',
            'peanuts': '🥜',
            'tobacco': '🚬',
            'oats': '🌾',
            'wheat': '🌾',
            'corn': '🌽',
            'soybeans': '🫘',
            'tomatoes': '🍅',
            'beans': '🫘',
            'apples': '🍎',
            'peppers': '🌶️',
            'carrots': '🥕',
            'lettuce': '🥬',
            'alfalfa': '🌾',
            'cabbage': '🥬',
            'cauliflower': '🥦',
            'broccoli': '🥦',
            'spinach': '🥬',
            'beets': '🍠',
            'sugar beets': '🍠',
            'asparagus': '🌿',
            'onions': '🧅',
            'garlic': '🧄',
            'barley': '🌾',
            'sunflowers': '🌻',
            'canola': '🌾',
            'cotton': '☁️',
            'sorghum': '🌾',
            'millet': '🌾',
            'most vegetables': '🥬'
        };

        const cropLower = crop.toLowerCase();
        return cropEmojis[cropLower] || '🌱';
    }

    searchCrops(query) {
        const searchResults = document.getElementById('searchResults');

        if (!query.trim()) {
            searchResults.classList.remove('show');
            return;
        }

        const results = this.findCropsInData(query.toLowerCase());
        
        if (results.length === 0) {
            searchResults.innerHTML = '<p>No crops found matching your search.</p>';
        } else {
            searchResults.innerHTML = results.map(result => `
                <div class="crop-result" onclick="phDetector.setPH(${result.ph})" style="cursor: pointer;">
                    <div class="crop-name">${result.crop}</div>
                    <div class="crop-ph-range">Optimal pH: ${result.ph} - Click to select</div>
                </div>
            `).join('');
        }

        searchResults.classList.add('show');
    }

    findCropsInData(query) {
        const results = [];
        
        for (const [ph, data] of Object.entries(this.soilData)) {
            if (data.crops && Array.isArray(data.crops)) {
                data.crops.forEach(crop => {
                    if (crop.toLowerCase().includes(query)) {
                        results.push({ crop, ph: parseFloat(ph) });
                    }
                });
            }
        }

        // Remove duplicates and sort by pH
        const uniqueResults = results.filter((result, index, self) => 
            index === self.findIndex(r => r.crop === result.crop && r.ph === result.ph)
        ).sort((a, b) => a.ph - b.ph);

        return uniqueResults;
    }

    addToFavorites(ph) {
        const phValue = parseFloat(ph);
        if (!this.favorites.includes(phValue)) {
            this.favorites.push(phValue);
            this.saveFavorites();
            this.renderFavorites();
        }
    }

    removeFromFavorites(ph) {
        const index = this.favorites.indexOf(parseFloat(ph));
        if (index > -1) {
            this.favorites.splice(index, 1);
            this.saveFavorites();
            this.renderFavorites();
        }
    }

    renderFavorites() {
        const favoritesContainer = document.getElementById('favoritesContainer');
        
        if (this.favorites.length === 0) {
            favoritesContainer.innerHTML = '<p class="no-favorites">No favorites saved yet. Click on pH values to explore!</p>';
            return;
        }

        favoritesContainer.innerHTML = this.favorites
            .sort((a, b) => a - b)
            .map(ph => `
                <div class="favorite-item" onclick="phDetector.setPH(${ph})">
                    <span>pH ${ph.toFixed(1)}</span>
                    <button class="remove-favorite" onclick="event.stopPropagation(); phDetector.removeFromFavorites(${ph})" title="Remove from favorites">×</button>
                </div>
            `).join('');
    }

    loadFavorites() {
        try {
            const saved = localStorage.getItem('ph-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading favorites:', error);
            return [];
        }
    }

    saveFavorites() {
        try {
            localStorage.setItem('ph-favorites', JSON.stringify(this.favorites));
        } catch (error) {
            console.error('Error saving favorites:', error);
        }
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.add('show');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.remove('show');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.phDetector = new PHSoilDetector();
});