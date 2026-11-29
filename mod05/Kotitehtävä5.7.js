
const API_KEY = "LISÄÄ_OMA_API_AVAIN_TÄHÄN";

const form = document.querySelector("#routeForm");
const routeInfo = document.querySelector("#routeInfo");

const map = L.map("map").setView([60.2, 24.9], 11);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
}).addTo(map);

const routeLayer = L.featureGroup().addTo(map);


async function getCoordinates(address) {

    const url = `https://api.digitransit.fi/geocoding/v1/search?text=${encodeURIComponent(address)}&size=1`;

    const response = await fetch(url, {
        headers: {
            "digitransit-subscription-key": API_KEY
        }
    });

    if (!response.ok) {
        throw new Error("Osoitehakua ei voitu suorittaa.");
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new Error("Osoitetta ei löytynyt.");
    }

    const coordinates = data.features[0].geometry.coordinates;

    return {
        lon: coordinates[0],
        lat: coordinates[1]
    };
}


async function getRoute(from, to) {

    const query = `
    {
        planConnection(
            origin: {
                location: {
                    coordinate: {
                        latitude: ${from.lat},
                        longitude: ${from.lon}
                    }
                }
            }
            destination: {
                location: {
                    coordinate: {
                        latitude: ${to.lat},
                        longitude: ${to.lon}
                    }
                }
            }
            first: 1
        ) {
            edges {
                node {
                    start
                    end
                    legs {
                        mode
                        legGeometry {
                            points
                        }
                    }
                }
            }
        }
    }`;

    const response = await fetch(
        "https://api.digitransit.fi/routing/v2/hsl/gtfs/v1",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "digitransit-subscription-key": API_KEY
            },
            body: JSON.stringify({ query: query })
        }
    );

    if (!response.ok) {
        throw new Error("Reittihakua ei voitu suorittaa.");
    }

    const data = await response.json();

    if (data.errors) {
        throw new Error(data.errors[0].message);
    }

    const itineraries = data.data.planConnection.edges;

    if (!itineraries || itineraries.length === 0) {
        throw new Error("Sopivaa reittiä ei löytynyt.");
    }

    return itineraries[0].node;
}


form.addEventListener("submit", async function(event) {

    event.preventDefault();

    try {

        const address = document.querySelector("#address").value;

        routeInfo.textContent = "Haetaan reittiä...";

        routeLayer.clearLayers();

        const from = await getCoordinates(address);

        const to = await getCoordinates("Karaportti 2, Espoo, Finland");

        const route = await getRoute(from, to);

        const startTime = new Date(route.start).toLocaleTimeString(
            "fi-FI",
            { hour: "2-digit", minute: "2-digit" }
        );

        const endTime = new Date(route.end).toLocaleTimeString(
            "fi-FI",
            { hour: "2-digit", minute: "2-digit" }
        );

        routeInfo.textContent =
            `Lähtöaika: ${startTime} – Saapumisaika: ${endTime}`;

        L.marker([from.lat, from.lon])
            .addTo(routeLayer)
            .bindPopup("Lähtöosoite");

        L.marker([to.lat, to.lon])
            .addTo(routeLayer)
            .bindPopup("Karaportti 2");

        route.legs.forEach(function(leg) {

            if (leg.legGeometry && leg.legGeometry.points) {

                const line = L.Polyline.fromEncoded(
                    leg.legGeometry.points
                );

                line.addTo(routeLayer);
            }

        });

        map.fitBounds(routeLayer.getBounds(), {
            padding: [30, 30]
        });

    } catch (error) {

        console.error(error);
        routeInfo.textContent = "Virhe: " + error.message;

    }

});