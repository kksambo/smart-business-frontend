import React, { useEffect, useState } from "react";
import { TrendingUp, Lightbulb, BarChart3 } from "lucide-react";

function ProductRecommendations({ locationId, userId }) {
  const [recommendations, setRecommendations] = useState([]);
  const [insights, setInsights] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (locationId) {
      fetchRecommendations();
    }
  }, [locationId]);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (userId) params.append("user_id", userId);
      params.append("days", "30");
      params.append("limit", "5");

      const [recRes, insRes, topRes] = await Promise.all([
        fetch(
          `https://smart-business-backend-qubu.onrender.com/api/locations/${locationId}/recommendations?${params}`,
        ),
        fetch(
          `https://smart-business-backend-qubu.onrender.com/api/locations/${locationId}/insights?${params}`,
        ),
        fetch(
          `https://smart-business-backend-qubu.onrender.com/api/locations/${locationId}/top-products?${params}`,
        ),
      ]);

      if (recRes.ok) {
        const data = await recRes.json();
        setRecommendations(data.recommendations || []);
      }

      if (insRes.ok) {
        const data = await insRes.json();
        setInsights(data);
      }

      if (topRes.ok) {
        const data = await topRes.json();
        setTopProducts(data.top_products || []);
      }
    } catch (err) {
      console.error("Error fetching recommendations:", err);
      setError("Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-red-50 p-6 border border-red-200">
        <p className="text-red-700 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Insights */}
      {insights && (
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-900">
              Location Insights
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase">Total Sales</p>
              <p className="text-2xl font-bold text-slate-900">
                R{insights.total_sales?.toFixed(0) || 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">
                Avg Transaction
              </p>
              <p className="text-2xl font-bold text-blue-600">
                R{insights.average_transaction?.toFixed(2) || 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Items Sold</p>
              <p className="text-2xl font-bold text-green-600">
                {insights.total_items_sold || 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Profit Margin</p>
              <p className="text-2xl font-bold text-emerald-600">
                {insights.profit_margin?.toFixed(1) || 0}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Products */}
      {topProducts.length > 0 && (
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-slate-900">
              Top Selling Products
            </h3>
          </div>
          <div className="space-y-3">
            {topProducts.map((product, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {product.product_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Sold {product.sale_count} times
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {product.total_quantity} units
                  </p>
                  <p className="text-xs text-slate-500">
                    R{product.avg_price.toFixed(2)} avg
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm border border-amber-200">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-semibold text-slate-900">
              Smart Product Recommendations
            </h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Based on area sales analysis, these products complement best
            sellers:
          </p>
          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <div
                key={index}
                className="bg-white p-4 rounded-lg border-l-4 border-amber-500"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">
                      {rec.product_name}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{rec.reason}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium">
                      <TrendingUp className="w-3 h-3" />
                      {(rec.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductRecommendations;
