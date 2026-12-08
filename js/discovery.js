
/*
  ADVENTURE ATLAS
  Hidden Gems Discovery Engine
*/

const discoverySettings = {
    searchDelay: 1000,
    maxResults: 500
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
    console.log("Adventure Atlas: searching visible map area...");

    const bounds = map.getBounds();

    const south = bounds.getSouth();
    const west = bounds.getWest();
    const north = bounds.getNorth();
    const east = bounds.getEast();

    const query = `
        [out:json][timeout:25];
        (
            node["historic"](${south},${west},${north},${east});
            way["historic"](${south},${west},${north},${east});
            node["tourism"="museum"](${south},${west},${north},${east});
            way["tourism"="museum"](${south},${west},${north},${east});
            node["natural"="waterfall"](${south},${west},${north},${east});
            node["leisure"="park"](${south},${west},${north},${east});
            way["leisure"="park"](${south},${west},${north},${east});
            node["tourism"="attraction"](${south},${west},${north},${east});
        );
        out center tags;
    `;

    try {
        const response = await fetch(
            "https://overpass.private.coffee/api/interpreter",,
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
            new maplibregl.Marker({ color: "#39865c" })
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
