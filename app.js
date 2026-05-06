// Map Initialization
let map;
let routeLayer;
let startMarker;
let destMarker;

// Mock Data for Routes
const mockRoutes = [
    {
        id: 'r1',
        type: 'Subway',
        typeClass: 'subway',
        time: 45, // minutes
        cost: 1400, // KRW
        walkTime: 10, // minutes
        recommended: true,
        description: 'Fastest and most reliable during traffic hours. Transfer at Seoul Station.',
        warning: 'Can be very crowded during rush hour (8-9 AM, 6-7 PM).',
        app: null
    },
    {
        id: 'r2',
        type: 'Bus',
        typeClass: 'bus',
        time: 55,
        cost: 1200,
        walkTime: 5,
        recommended: false,
        description: 'Direct route with no transfers. Scenic view of the city.',
        warning: 'Travel time may vary significantly depending on traffic conditions.',
        app: null
    },
    {
        id: 'r3',
        type: 'Taxi',
        typeClass: 'taxi',
        time: 30,
        cost: 15000,
        walkTime: 0,
        recommended: false,
        description: 'Most convenient, door-to-door service.',
        warning: 'Expensive compared to public transit. Subject to heavy traffic.',
        app: { name: 'Kakao T', link: '#' }
    },
    {
        id: 'r4',
        type: 'KTX',
        typeClass: 'ktx',
        time: 15,
        cost: 8400,
        walkTime: 15,
        recommended: false,
        description: 'Extremely fast for long distances or crossing the city quickly.',
        warning: 'Requires pre-booking. Fixed schedule.',
        app: { name: 'Korail Talk', link: '#' }
    }
];

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    setupEventListeners();
    
    // Ensure map initializes correctly when first shown
    setTimeout(() => {
        if(map) map.invalidateSize();
    }, 100);
});

function initMap() {
    // Initialize map centered on Seoul
    map = L.map('map', {
        zoomControl: false // Disable default zoom to add custom one later if needed
    }).setView([37.5665, 126.9780], 12);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
}

function setupEventListeners() {
    const searchBtn = document.getElementById('search-btn');
    const sortBtns = document.querySelectorAll('.sort-btn');
    const backBtn = document.getElementById('back-to-results');
    const newSearchBtn = document.getElementById('new-search-btn');
    
    // New Home View Buttons
    const homeSearchBtn = document.getElementById('home-search-btn');
    const openMapBtn = document.getElementById('open-map-btn');
    const backToHomeBtn = document.getElementById('back-to-home');

    // Home View Transitions
    homeSearchBtn.addEventListener('click', () => {
        const homeStart = document.getElementById('home-start-input').value;
        const homeDest = document.getElementById('home-dest-input').value;
        
        if (!homeStart || !homeDest) {
            alert("Please enter both origin and destination.");
            return;
        }

        // Sync inputs
        document.getElementById('start-input').value = homeStart;
        document.getElementById('dest-input').value = homeDest;
        
        switchToMapView();
        handleSearch();
    });

    openMapBtn.addEventListener('click', () => {
        document.getElementById('sidebar-search').style.display = 'flex';
        document.getElementById('results-section').classList.add('hidden');
        document.getElementById('details-section').classList.add('hidden');
        switchToMapView();
    });

    backToHomeBtn.addEventListener('click', () => {
        document.getElementById('map-view').classList.add('hidden');
        document.getElementById('home-view').classList.remove('hidden');
    });

    searchBtn.addEventListener('click', handleSearch);
    if (newSearchBtn) {
        newSearchBtn.addEventListener('click', handleNewSearch);
    }

    sortBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active state
            sortBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            // Re-render list
            const sortBy = e.target.getAttribute('data-sort');
            renderRouteList(sortBy);
        });
    });

    backBtn.addEventListener('click', () => {
        document.getElementById('details-section').classList.add('hidden');
        document.getElementById('results-section').classList.remove('hidden');
        document.getElementById('gps-tracker').classList.add('hidden');
    });
}

function switchToMapView() {
    document.getElementById('home-view').classList.add('hidden');
    document.getElementById('map-view').classList.remove('hidden');
    // Fix map rendering issue when unhidden
    setTimeout(() => {
        map.invalidateSize();
    }, 10);
}

function handleSearch() {
    const startInput = document.getElementById('start-input').value;
    const destInput = document.getElementById('dest-input').value;

    if (!startInput || !destInput) {
        alert("Please enter both origin and destination.");
        return;
    }

    // Simulate geocoding & routing by placing markers on the map
    simulateRouting();

    // Show results
    document.querySelector('.search-section').style.display = 'none';
    document.getElementById('results-section').classList.remove('hidden');
    
    // Initial render (sort by time)
    renderRouteList('time');
}

function handleNewSearch() {
    document.getElementById('results-section').classList.add('hidden');
    document.querySelector('.search-section').style.display = 'flex';
    
    document.getElementById('start-input').value = '';
    document.getElementById('dest-input').value = '';
    
    if (routeLayer) map.removeLayer(routeLayer);
    if (startMarker) map.removeLayer(startMarker);
    if (destMarker) map.removeLayer(destMarker);
    
    map.setView([37.5665, 126.9780], 12);
}

function simulateRouting() {
    // Clear existing
    if (routeLayer) map.removeLayer(routeLayer);
    if (startMarker) map.removeLayer(startMarker);
    if (destMarker) map.removeLayer(destMarker);

    // Random coordinates in Seoul for simulation
    const startLat = 37.5665 + (Math.random() - 0.5) * 0.1;
    const startLng = 126.9780 + (Math.random() - 0.5) * 0.1;
    const destLat = 37.5665 + (Math.random() - 0.5) * 0.1;
    const destLng = 126.9780 + (Math.random() - 0.5) * 0.1;

    // Create markers
    startMarker = L.marker([startLat, startLng]).addTo(map).bindPopup('Origin');
    destMarker = L.marker([destLat, destLng]).addTo(map).bindPopup('Destination');

    // Draw a mock route line
    const latlngs = [
        [startLat, startLng],
        [(startLat + destLat) / 2 + 0.01, (startLng + destLng) / 2 - 0.01],
        [destLat, destLng]
    ];

    routeLayer = L.polyline(latlngs, {color: 'var(--primary)', weight: 5, opacity: 0.7}).addTo(map);
    
    // Fit map to bounds
    map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
}

function renderRouteList(sortBy) {
    const listContainer = document.getElementById('route-list');
    listContainer.innerHTML = '';

    // Sort data
    const sortedRoutes = [...mockRoutes].sort((a, b) => {
        if (sortBy === 'time') return a.time - b.time;
        if (sortBy === 'cost') return a.cost - b.cost;
        return 0;
    });

    sortedRoutes.forEach(route => {
        const card = document.createElement('div');
        card.className = `route-card ${route.recommended ? 'recommended' : ''}`;
        
        card.innerHTML = `
            <div class="route-header">
                <div class="route-type">
                    <span class="dot ${route.typeClass}"></span>
                    ${route.type}
                </div>
                <div style="font-weight: 800; font-family: 'Outfit', sans-serif;">${formatCost(route.cost)}</div>
            </div>
            <div class="route-stats">
                <span><span class="material-symbols-rounded" style="font-size: 1.1rem;">schedule</span> ${route.time} min</span>
                <span><span class="material-symbols-rounded" style="font-size: 1.1rem;">directions_walk</span> ${route.walkTime} min walk</span>
            </div>
        `;

        card.addEventListener('click', () => showRouteDetails(route));
        listContainer.appendChild(card);
    });
}

function showRouteDetails(route) {
    document.getElementById('results-section').classList.add('hidden');
    const detailsSection = document.getElementById('details-section');
    const detailsContainer = document.getElementById('selected-route-details');
    
    // Determine recommendation message
    const recommendationMsg = route.recommended 
        ? `<div class="detail-block" style="border: 1px solid rgba(59, 130, 246, 0.6); background: linear-gradient(to right, rgba(59, 130, 246, 0.1), var(--bg-element));">
            <h3 style="color: var(--primary);"><span class="material-symbols-rounded">star</span> Recommended Choice</h3>
            <p>This is the most optimal route considering time and cost.</p>
           </div>` 
        : '';

    // App suggestion
    const appMsg = route.app 
        ? `<div class="detail-block">
            <h3><span class="material-symbols-rounded">smartphone</span> App Required</h3>
            <p>To use this transport, you might need to book via:</p>
            <a href="${route.app.link}" class="app-link" target="_blank"><span class="material-symbols-rounded" style="font-size: 1.2rem;">launch</span> ${route.app.name}</a>
           </div>`
        : '';

    detailsContainer.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h2 style="display: flex; align-items: center; gap: 8px;">
                <span class="dot ${route.typeClass}"></span> ${route.type} Route
            </h2>
            <div style="display: flex; gap: 16px; margin-top: 8px; font-weight: 600;">
                <span>${route.time} min</span>
                <span>${formatCost(route.cost)}</span>
            </div>
        </div>

        ${recommendationMsg}

        <div class="detail-block">
            <h3><span class="material-symbols-rounded">info</span> Route Description</h3>
            <p>${route.description}</p>
        </div>

        <div class="detail-block">
            <h3><span class="material-symbols-rounded" style="color: #f59e0b;">warning</span> Warnings</h3>
            <p class="warning-text">${route.warning}</p>
        </div>

        ${appMsg}

        <button class="primary-btn" style="width: 100%; margin-top: auto;" onclick="startJourney('${route.type}')">
            Start Journey
        </button>
    `;

    detailsSection.classList.remove('hidden');
}

function startJourney(type) {
    const destInput = document.getElementById('dest-input').value;
    
    // Hide details, show tracker
    document.getElementById('details-section').classList.add('hidden');
    document.querySelector('.sidebar').style.display = 'none'; // Collapse sidebar for journey
    
    const tracker = document.getElementById('gps-tracker');
    document.getElementById('tracker-dest').innerText = destInput || 'Destination';
    document.getElementById('tracker-eta').innerText = '12'; // Mock ETA
    
    tracker.classList.remove('hidden');

    // To simulate finishing journey or canceling, we can add a click to map
    map.once('click', () => {
        tracker.classList.add('hidden');
        document.querySelector('.sidebar').style.display = 'flex';
        document.getElementById('results-section').classList.remove('hidden');
    });
}

function formatCost(cost) {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(cost);
}
