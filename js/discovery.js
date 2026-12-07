
/*
  ADVENTURE ATLAS
  Hidden Gems Discovery Engine
*/

const discoverySettings = {
    minLat: 43.5,
    maxLat: 49.5,
    minLon: -97.5,
    maxLon: -89.0
};

const discoveryCategories = [
    {
        name: "Historic Places",
        filter: 'node["historic"]'
    },
    {
        name: "Museums",
        filter: 'node["tourism"="museum"]'
    },
    {
        name: "Natural Wonders",
        filter: 'node["natural"="waterfall"]'
    },
    {
        name: "Parks & Nature",
        filter: 'node["leisure"="park"]'
    },
    {
        name: "Roadside Attractions",
        filter: 'node["tourism"="attraction"]'
    }
];

async function discoverPlaces() {
    console.log("Adventure Atlas: searching Minnesota...");

    const { minLat, maxLat, minLon, maxLon } = discoverySettings;

    const query = `
        [out:json][timeout:40];
        (
            node["historic"](${minLat},${minLon},${maxLat},${maxLon});
            way["historic"](${minLat},${minLon},${maxLat},${maxLon});
            node["tourism"="museum"](${minLat},${minLon},${maxLat},${maxLon});
            way["tourism"="museum"](${minLat},${minLon},${maxLat},${maxLon});
            node["natural"="waterfall"](${minLat},${minLon},${maxLat},${maxLon});
            node["leisure"="park"](${minLat},${minLon},${maxLat},${maxLon});
            way["leisure"="park"](${minLat},${minLon},${maxLat},${maxLon});
            node["tourism"="attraction"](${minLat},${minLon},${maxLat},${maxLon});
        );
        out center tags;
    `;

    try {
        const response = await fetch(
            "https://overpass-api.de/api/interpreter",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: "data=" + encodeURIComponent(query)
            }
        );

        if (!response.ok) {
            throw new Error(`Overpass returned ${response.status}`);
        }

        const data = await response.json();

        const places = data.elements.map(element => {
            const lat = element.lat ?? element.center?.lat;
            const lon = element.lon ?? element.center?.lon;

            return {
                id: `${element.type}-${element.id}`,
                name: element.tags?.name || "Unnamed place",
                lat,
                lon,
                tags: element.tags || {}
            };
        }).filter(place =>
            Number.isFinite(place.lat) &&
            Number.isFinite(place.lon)
        );

        console.log(`Found ${places.length} potential discoveries.`);

        places.forEach(place => {
            const marker = new maplibregl.Marker({
                color: "#39865c"
            })
                .setLngLat([place.lon, place.lat])
                .setPopup(
                    new maplibregl.Popup().setText(
                        `${place.name}\n${describePlace(place.tags)}`
                    )
                )
                .addTo(map);
        });

        return places;

    } catch (error) {
        console.error("Discovery engine failed:", error);
        return [];
    }
}

function describePlace(tags) {
    return (
        tags.historic ||
        tags.tourism ||
        tags.natural ||
        tags.leisure ||
        "Interesting place"
    );
}
