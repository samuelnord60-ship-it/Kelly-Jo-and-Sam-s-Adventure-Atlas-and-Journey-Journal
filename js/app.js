
// ADVENTURE ATLAS
// Sam & Kelly Jo's Journey Journal

const vehicles = {
    equionox: {
        name: "2017 Chevrolet Equinox LT V6",
        tank: 20.9,
        mpg: 18
    },
    forester: {
        name: "2023 Subaru Forester",
        tank: 16.6,
        mpg: 29
    }
};

// Initialize the map over Minnesota
const map = new maplibregl.Map({
    container: "map",
    style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
    center: [-94.5, 46.0],
    zoom: 6
});

// Add navigation controls
map.addControl(
    new maplibregl.NavigationControl(),
    "top-right"
);

// Add a marker for our starting area
const homeMarker = new maplibregl.Marker({ color: "#b58b50" })
    .setLngLat([-94.3, 45.25])
    .setPopup(
        new maplibregl.Popup().setHTML(
            "<strong>Adventure Headquarters</strong><br>Minnesota"
        )
    )
    .addTo(map);

// Fuel range calculator
function calculateRange() {
    const vehicleChoice =
        document.getElementById("vehicle").value;

    const tankCount =
        Number(document.getElementById("tankCount").value);

    const tripType =
        document.getElementById("tripType").value;

    const vehicle = vehicles[vehicleChoice];

    const totalRange =
        vehicle.tank * vehicle.mpg * tankCount;

    const usableDistance =
        tripType === "round-trip"
            ? totalRange / 2
            : totalRange;

    document.getElementById("rangeOutput").innerHTML =
        `<strong>${Math.round(usableDistance)} miles</strong><br>` +
        `${vehicle.name}<br>` +
        `${tankCount} tank(s), ${tripType === "round-trip" ? "round trip" : "one way"}`;
}

// Update calculations when settings change
document.getElementById("vehicle")
    .addEventListener("change", calculateRange);

document.getElementById("tankCount")
    .addEventListener("change", calculateRange);

document.getElementById("tripType")
    .addEventListener("change", calculateRange);

// Ask browser for current location
document.getElementById("locateButton")
    .addEventListener("click", () => {
        if (!navigator.geolocation) {
            alert("Location services are not supported.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                const coordinates = [
                    position.coords.longitude,
                    position.coords.latitude
                ];

                map.flyTo({
                    center: coordinates,
                    zoom: 10,
                    essential: true
                });

                homeMarker.setLngLat(coordinates);
            },
            () => {
                alert("Location unavailable. Check browser permissions.");
            }
        );
    });

// Initial calculation
calculateRange();

console.log("Adventure Atlas initialized.");
