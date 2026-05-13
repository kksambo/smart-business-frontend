import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Demo sales locations data (Limpopo, South Africa)
const DEMO_LOCATIONS = [
  {
    id: 1,
    name: "Polokwane Central",
    latitude: -23.8962,
    longitude: 29.4486,
    region: "Polokwane",
    total_sales: 15000,
    sales_count: 120,
    popular_products: ["Laptop", "Smartphone"],
  },
  {
    id: 2,
    name: "Thohoyandou Mall",
    latitude: -22.9456,
    longitude: 30.4848,
    region: "Thohoyandou",
    total_sales: 18000,
    sales_count: 145,
    popular_products: ["Rice 5kg", "Cooking Oil 2L"],
  },
  {
    id: 3,
    name: "Tzaneen Market",
    latitude: -23.8332,
    longitude: 30.1596,
    region: "Tzaneen",
    total_sales: 22000,
    sales_count: 180,
    popular_products: ["A4 Paper Pack", "Ballpoint Pens"],
  },
  {
    id: 4,
    name: "Phalaborwa Gateway",
    latitude: -23.942,
    longitude: 31.1411,
    region: "Phalaborwa",
    total_sales: 12000,
    sales_count: 95,
    popular_products: ["T-Shirt", "Jeans"],
  },
  {
    id: 5,
    name: "Mokopane Plaza",
    latitude: -24.1833,
    longitude: 29.0167,
    region: "Mokopane",
    total_sales: 18500,
    sales_count: 150,
    popular_products: ["Laptop", "Mouse"],
  },
];

function Map({ user }) {
  const [locations] = useState(DEMO_LOCATIONS);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [filterRegion, setFilterRegion] = useState("");

  const maxSales = Math.max(...locations.map((l) => l.total_sales));

  const filteredLocations = filterRegion
    ? locations.filter((l) => l.region === filterRegion)
    : locations;

  const regions = [...new Set(locations.map((l) => l.region))];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Sales Locations & Map Analytics
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Region
                </label>
                <select
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Regions</option>
                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stats */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">
                  Sales by Location
                </h3>
                {filteredLocations.map((location) => (
                  <div
                    key={location.id}
                    onClick={() => setSelectedLocation(location)}
                    className={`p-3 rounded-lg cursor-pointer transition ${
                      selectedLocation?.id === location.id
                        ? "bg-blue-100 border-2 border-blue-500"
                        : "bg-gray-50 border border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <p className="font-medium text-gray-900 text-sm">
                      {location.name}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {location.region}
                    </p>
                    <div className="flex justify-between items-end mt-2">
                      <div>
                        <p className="text-xs text-gray-500">
                          Sales: R{location.total_sales.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          Txns: {location.sales_count}
                        </p>
                      </div>
                      <div
                        className="w-8 h-8 rounded-full hover:shadow-md transition"
                        style={{
                          backgroundColor: `hsl(${(location.total_sales / maxSales) * 120}, 70%, 50%)`,
                          opacity: 0.7,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden h-[600px]">
              <MapContainer
                center={[40.7128, -74.006]}
                zoom={11}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />

                {/* Render location markers */}
                {filteredLocations.map((location) => {
                  const intensity = location.total_sales / maxSales;
                  const color = `hsl(${intensity * 120}, 100%, 50%)`;

                  return (
                    <div key={location.id}>
                      {/* Heatmap circle */}
                      <Circle
                        center={[location.latitude, location.longitude]}
                        radius={intensity * 5000}
                        fill
                        color={color}
                        fillOpacity={0.3}
                        weight={2}
                      />

                      {/* Marker */}
                      <Marker
                        position={[location.latitude, location.longitude]}
                        eventHandlers={{
                          click: () => setSelectedLocation(location),
                        }}
                      >
                        <Popup>
                          <div className="text-sm">
                            <p className="font-semibold">{location.name}</p>
                            <p className="text-gray-600">{location.region}</p>
                            <p className="mt-2">
                              <strong>Sales:</strong> R
                              {location.total_sales.toLocaleString()}
                            </p>
                            <p>
                              <strong>Transactions:</strong>{" "}
                              {location.sales_count}
                            </p>
                            <p className="mt-2 text-xs">
                              <strong>Popular:</strong>{" "}
                              {location.popular_products.join(", ")}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    </div>
                  );
                })}
              </MapContainer>
            </div>

            {/* Selected Location Details */}
            {selectedLocation && (
              <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {selectedLocation.name}
                </h3>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <p className="text-gray-600 text-sm">Total Sales</p>
                    <p className="text-2xl font-bold text-blue-600">
                      R{selectedLocation.total_sales.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Transactions</p>
                    <p className="text-2xl font-bold text-green-600">
                      {selectedLocation.sales_count}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Avg Transaction</p>
                    <p className="text-2xl font-bold text-purple-600">
                      R
                      {(
                        selectedLocation.total_sales /
                        selectedLocation.sales_count
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    Popular Products
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLocation.popular_products.map((product, idx) => (
                      <span
                        key={idx}
                        className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                      >
                        {product}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    📍 <strong>Location:</strong> {selectedLocation.latitude},{" "}
                    {selectedLocation.longitude}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Map Legend</h3>
          <p className="text-gray-600 text-sm mb-3">
            Circle size and color intensity represent total sales value at each
            location. Larger and brighter circles indicate higher-performing
            locations.
          </p>
          <div className="flex gap-8">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: "hsl(0, 100%, 50%)", opacity: 0.3 }}
              ></div>
              <span className="text-sm text-gray-600">Low Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: "hsl(60, 100%, 50%)", opacity: 0.3 }}
              ></div>
              <span className="text-sm text-gray-600">Medium Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full"
                style={{ backgroundColor: "hsl(120, 100%, 50%)", opacity: 0.3 }}
              ></div>
              <span className="text-sm text-gray-600">High Sales</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Map;
