const destination = {
        lat: 14.6521645,
        lng: 121.0625931
    };

    let map;
    let userMarker;

    function initMap() {

        map = new google.maps.Map(
            document.getElementById("map"),
            {
                center: destination,
                zoom: 16,
                mapTypeControl: true,
                streetViewControl: true,
                fullscreenControl: true
            }
        );

        const restaurantMarker = new google.maps.Marker({
            position: destination,
            map: map,
            title: "The Daily Wings - Gyud Food Market"
        });

        const infoWindow = new google.maps.InfoWindow({
            content: "<strong>The Daily Wings</strong><br>Gyud Food Market at UP Food Hub"
        });

        restaurantMarker.addListener("click", function() {
            infoWindow.open(map, restaurantMarker);
        });
    }

    function getDirections() {

        const distanceText = document.getElementById("distance");

        if (!navigator.geolocation) {
            distanceText.textContent =
                "Your browser does not support location services.";
            return;
        }

        distanceText.textContent =
            "Finding your current location...";

        navigator.geolocation.getCurrentPosition(

            function(position) {

                const userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                const earthRadius = 6371;

                const toRadians = degrees => degrees * Math.PI / 180;

                const dLat = toRadians(
                    destination.lat - userLocation.lat
                );

                const dLng = toRadians(
                    destination.lng - userLocation.lng
                );

                const a =
                    Math.sin(dLat / 2) ** 2 +
                    Math.cos(toRadians(userLocation.lat)) *
                    Math.cos(toRadians(destination.lat)) *
                    Math.sin(dLng / 2) ** 2;

                const c =
                    2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                    );

                const distance = earthRadius * c;

                distanceText.textContent =
                    "You are approximately " +
                    distance.toFixed(2) +
                    " km away from The Daily Wings.";

                if (userMarker) {
                    userMarker.setMap(null);
                }

                userMarker = new google.maps.Marker({
                    position: userLocation,
                    map: map,
                    title: "Your Current Location",
                    icon: {
                        url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"
                    }
                });

                const bounds = new google.maps.LatLngBounds();

                bounds.extend(userLocation);
                bounds.extend(destination);

                map.fitBounds(bounds);

                const directionsURL =
                    "https://www.google.com/maps/dir/?api=1" +
                    "&origin=" + userLocation.lat + "," + userLocation.lng +
                    "&destination=" + destination.lat + "," + destination.lng;

                document.getElementById("googleDirections").href =
                    directionsURL;

                document.getElementById("googleDirections").innerHTML =
                    '<i class="fa-solid fa-map-location-dot"></i> Get Directions from Your Location';

            },

            function(error) {

                if (error.code === error.PERMISSION_DENIED) {
                    distanceText.textContent =
                        "Location access was denied. Please allow location access to calculate your distance.";
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    distanceText.textContent =
                        "Your current location is unavailable.";
                } else if (error.code === error.TIMEOUT) {
                    distanceText.textContent =
                        "Location request timed out. Please try again.";
                } else {
                    distanceText.textContent =
                        "Unable to get your location. Please try again.";
                }

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }

        );
    }