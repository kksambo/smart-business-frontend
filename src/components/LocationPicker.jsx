import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet icon path
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LocationEvents({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });
  return null;
}

function LocationPicker({ value, onChange }) {
  const defaultLocation = {
    latitude: -26.2041,
    longitude: 28.0473,
    formatted_address: "",
    city: "",
    province_state: "",
    name: "My Business Location",
  };

  const [location, setLocation] = useState(value || defaultLocation);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (value) {
      setLocation(value);
    }
  }, [value]);

  useEffect(() => {
    onChange?.(location);
  }, [location, onChange]);

  const updateLocation = (patch) => {
    setLocation((current) => ({ ...current, ...patch }));
  };

  const searchAddress = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setError("");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(
          searchQuery,
        )}`,
      );
      const results = await response.json();
      setSearchResults(results || []);
    } catch (err) {
      setError("Unable to search address. Try again.");
    }
  };

  const applySearchResult = (result) => {
    const address = result.address || {};
    updateLocation({
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      formatted_address: result.display_name,
      city:
        address.city || address.town || address.village || address.county || "",
      province_state: address.state || address.region || "",
      name: result.display_name.split(",")[0] || "Business Location",
    });
    setSearchResults([]);
    setSearchQuery("");
  };

  const locateCurrentPosition = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        updateLocation({ latitude, longitude });

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
          );
          const result = await response.json();
          const address = result.address || {};
          updateLocation({
            formatted_address: result.display_name || "",
            city:
              address.city ||
              address.town ||
              address.village ||
              address.county ||
              "",
            province_state: address.state || address.region || "",
            name: result.display_name?.split(",")[0] || "Current location",
          });
        } catch (err) {
          console.warn(err);
        }
      },
      () => setError("Unable to access current location."),
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Search address or location
          </label>
          <div className="flex gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a business address"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={searchAddress}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Search
            </button>
          </div>
          {searchResults.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm max-h-72 overflow-auto">
              {searchResults.slice(0, 5).map((result) => (
                <button
                  key={result.place_id}
                  type="button"
                  onClick={() => applySearchResult(result)}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100"
                >
                  <p className="font-medium text-sm text-gray-900">
                    {result.display_name}
                  </p>
                  <p className="text-xs text-gray-500">{result.type}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Use current GPS location
          </label>
          <button
            type="button"
            onClick={locateCurrentPosition}
            className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            Use Current Location
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <MapContainer
          center={[location.latitude, location.longitude]}
          zoom={13}
          style={{ minHeight: "340px", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <LocationEvents
            onLocationSelect={(coords) => updateLocation(coords)}
          />
          <Marker
            position={[location.latitude, location.longitude]}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const marker = event.target;
                const position = marker.getLatLng();
                updateLocation({
                  latitude: position.lat,
                  longitude: position.lng,
                });
              },
            }}
          >
            <Popup>
              <div>
                <p className="font-semibold">Selected business location</p>
                <p className="text-xs text-gray-600 mt-1">
                  Drag marker to refine position.
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="font-semibold text-gray-900">Address Preview</p>
          <p className="text-sm text-gray-600 mt-2">
            {location.formatted_address || "No address selected yet."}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="font-semibold text-gray-900">Coordinates</p>
          <p className="text-sm text-gray-600 mt-2">
            Latitude: {location.latitude.toFixed(6)}
          </p>
          <p className="text-sm text-gray-600">
            Longitude: {location.longitude.toFixed(6)}
          </p>
          <p className="text-sm text-gray-600">City: {location.city || "—"}</p>
          <p className="text-sm text-gray-600">
            Province/State: {location.province_state || "—"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default LocationPicker;
