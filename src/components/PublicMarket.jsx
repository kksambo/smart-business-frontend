import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { publicAPI } from "../api";
import { Globe, TrendingUp, BarChart3, MapPin, ArrowRight } from "lucide-react";
import ProductRecommendations from "./ProductRecommendations";

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function PublicMarket() {
  const [businesses, setBusinesses] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [insights, setInsights] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [businessRes, heatmapRes, insightRes, trendingRes] =
          await Promise.all([
            publicAPI.listBusinesses({ limit: 50 }),
            publicAPI.getHeatmap(),
            publicAPI.getInsights(),
            publicAPI.getTrendingProducts(),
          ]);

        const businessesData = businessRes.data.businesses || [];
        setBusinesses(businessesData);
        setHeatmap(heatmapRes.data || []);
        setInsights(insightRes.data || []);
        setTrendingProducts(trendingRes.data || []);

        if (businessesData.length > 0) {
          setSelectedBusiness(businessesData[0]);
        }
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load market insights. Please try again later.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const mapCenter = selectedBusiness
    ? [selectedBusiness.latitude, selectedBusiness.longitude]
    : [0, 20];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide">
                Public Market Explorer
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
                Discover high-demand business locations
              </h1>
              <p className="mt-3 max-w-2xl text-gray-600">
                Browse anonymized revenue, product demand, and opportunity data
                from live business locations across the network.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500">Active locations</p>
                <p className="text-3xl font-semibold text-slate-900">
                  {businesses.length}
                </p>
              </div>
              <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500">Top demand</p>
                <p className="text-3xl font-semibold text-slate-900">
                  {trendingProducts.length}
                </p>
              </div>
              <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500">AI insights</p>
                <p className="text-3xl font-semibold text-slate-900">
                  {insights.length}
                </p>
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="rounded-3xl bg-white p-12 shadow-sm text-center text-slate-600">
            Loading public market data...
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-red-50 p-8 text-red-700 border border-red-200">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-8 gap-6">
            <section className="xl:col-span-5 space-y-6">
              <div className="rounded-3xl bg-white p-4 shadow-sm border border-slate-200">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Map overview</p>
                    <h2 className="text-2xl font-semibold text-slate-900">
                      Market heatmap & active business locations
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4" />
                    Showing {businesses.length} locations
                  </div>
                </div>
                <div className="mt-6 h-[520px] rounded-3xl overflow-hidden border border-slate-200">
                  <MapContainer
                    center={mapCenter}
                    zoom={businesses.length ? 6 : 2}
                    scrollWheelZoom={false}
                    style={{ height: "100%", width: "100%" }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution="&copy; OpenStreetMap contributors"
                    />

                    {heatmap.map((point, index) => (
                      <Circle
                        key={`heat-${index}`}
                        center={[point.latitude, point.longitude]}
                        radius={Math.max(1000, point.intensity * 12000)}
                        fillOpacity={0.18}
                        color="rgb(59, 130, 246)"
                        weight={1}
                      />
                    ))}

                    {businesses.map((location) => (
                      <Marker
                        key={location.id}
                        position={[location.latitude, location.longitude]}
                        eventHandlers={{
                          click: () => setSelectedBusiness(location),
                        }}
                      >
                        <Popup>
                          <div className="text-sm">
                            <p className="font-semibold text-slate-900">
                              {location.name}
                            </p>
                            <p className="text-slate-600">{location.region}</p>
                            <p className="mt-2 text-slate-700">
                              Sales: R{location.total_sales.toLocaleString()}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>

              {selectedBusiness && (
                <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        Selected location
                      </p>
                      <h3 className="text-2xl font-semibold text-slate-900">
                        {selectedBusiness.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => {
                        if (selectedBusiness) {
                          setSelectedBusiness(selectedBusiness);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700 transition"
                    >
                      View details
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-3xl bg-slate-50 p-4 border border-slate-200">
                      <p className="text-sm text-slate-500">Revenue score</p>
                      <p className="mt-2 text-3xl font-semibold text-slate-900">
                        R{selectedBusiness.total_sales.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4 border border-slate-200">
                      <p className="text-sm text-slate-500">Region</p>
                      <p className="mt-2 text-3xl font-semibold text-slate-900">
                        {selectedBusiness.region || "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-50 p-4 border border-slate-200">
                      <p className="text-sm text-slate-500">Top categories</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(selectedBusiness.product_categories || []).map(
                          (cat) => (
                            <span
                              key={cat}
                              className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700"
                            >
                              {cat}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4 border border-slate-200">
                      <p className="text-sm text-slate-500">Top products</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(selectedBusiness.top_products || []).map(
                          (product) => (
                            <span
                              key={product.name}
                              className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
                            >
                              {product.name}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <aside className="xl:col-span-3 space-y-6">
              {selectedBusiness && (
                <ProductRecommendations
                  locationId={selectedBusiness.id}
                  userId={selectedBusiness.owner_id}
                />
              )}

              <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Insights</p>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Market opportunity signals
                    </h2>
                  </div>
                </div>
                <div className="space-y-4">
                  {insights.length > 0 ? (
                    insights.map((insight, idx) => (
                      <div
                        key={idx}
                        className="rounded-3xl bg-slate-50 p-4 border border-slate-200"
                      >
                        <p className="text-sm font-semibold text-slate-900">
                          {insight.title}
                        </p>
                        <p className="mt-2 text-slate-600 text-sm">
                          {insight.description}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      No insights available yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Trending demand</p>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Top product categories
                    </h2>
                  </div>
                </div>
                <div className="space-y-4">
                  {trendingProducts.length > 0 ? (
                    trendingProducts.map((product, idx) => (
                      <div
                        key={idx}
                        className="rounded-3xl bg-slate-50 p-4 border border-slate-200"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {product.category}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              Demand score: {product.demand_score.toFixed(1)}
                            </p>
                          </div>
                          <p className="text-lg font-semibold text-slate-900">
                            R{product.revenue.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      No trending products available yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">
                      Explore by strategy
                    </p>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Where to grow next
                    </h2>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li>• Focus on regions with newly rising sales intensity.</li>
                  <li>
                    • Match stock with the top categories the market is buying.
                  </li>
                  <li>
                    • Look for locations with low competition and high average
                    revenue.
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>

      <footer className="mt-12 bg-slate-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-xl font-semibold mb-4">
            Ready to unlock personalized insights?
          </h3>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Sign up for your own AI-powered business dashboard with
            location-specific analytics, sales tracking, and intelligent
            recommendations.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
            >
              Start Free Account
            </Link>
            <Link
              to="/login"
              className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-medium transition"
            >
              Login to Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicMarket;
