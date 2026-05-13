import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { analyticsAPI, insightsAPI } from "../api";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
} from "lucide-react";

function Dashboard({ user }) {
  const [metrics, setMetrics] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [metricsRes, insightsRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        insightsAPI.list(),
      ]);
      setMetrics(metricsRes.data);
      setInsights(insightsRes.data.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600">Unable to load metrics</p>
        <button
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const MetricCard = ({ icon: Icon, label, value, subtext, trend, color }) => (
    <div className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-3 text-sm">
          {trend > 0 ? (
            <TrendingUp className="w-4 h-4 text-green-600" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-600" />
          )}
          <span className={trend > 0 ? "text-green-600" : "text-red-600"}>
            {Math.abs(trend)}% vs last period
          </span>
        </div>
      )}
    </div>
  );

  const topProductsData = (metrics.top_products || []).map((p) => ({
    name: p.name.substring(0, 10),
    revenue: p.revenue,
    quantity: p.quantity_sold,
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.username}!
          </h1>
          <p className="text-gray-600 mt-2">{user?.business_name}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            icon={DollarSign}
            label="Total Sales"
            value={`R${(metrics.total_sales || 0).toFixed(2)}`}
            color="bg-blue-500"
          />
          <MetricCard
            icon={TrendingUp}
            label="Total Profit"
            value={`R${(metrics.total_profit || 0).toFixed(2)}`}
            color="bg-green-500"
          />
          <MetricCard
            icon={Package}
            label="Products"
            value={metrics.total_products || 0}
            subtext={`${metrics.low_stock_products || 0} low stock`}
            color="bg-orange-500"
          />
          <MetricCard
            icon={AlertTriangle}
            label="Profit Margin"
            value={`${(metrics.profit_margin || 0).toFixed(1)}%`}
            color="bg-purple-500"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Products */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Top Selling Products
            </h2>
            {topProductsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topProductsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No sales data yet
              </p>
            )}
          </div>

          {/* Performance Breakdown */}
        </div>

        {/* Insights Section */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            AI Business Insights
          </h2>

          {insights.length > 0 ? (
            <div className="space-y-3">
              {insights.map((insight, idx) => (
                <div
                  key={idx}
                  className="border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded"
                >
                  <p className="font-semibold text-gray-900">{insight.title}</p>
                  <p className="text-gray-700 text-sm mt-1">
                    {insight.description}
                  </p>
                  {insight.recommendation && (
                    <p className="text-blue-600 text-sm mt-2">
                      💡 {insight.recommendation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No insights yet. Keep selling!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
