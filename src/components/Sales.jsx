import React, { useState, useEffect } from "react";
import { salesAPI, productsAPI } from "../api";
import { Plus } from "lucide-react";
import { format } from "date-fns";

function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [creatingSale, setCreatingSale] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [salesRes, productsRes] = await Promise.all([
        salesAPI.list(),
        productsAPI.list(),
      ]);

      setSales(salesRes?.data || []);
      setProducts((productsRes?.data || []).filter((p) => p.quantity > 0));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // OPEN MODAL
  const openSaleModal = () => {
    setCartItems([]);
    setPaymentMethod("cash");
    setShowModal(true);
  };

  // ADD TO CART (STOCK SAFE)
  const handleAddToCart = (product) => {
    const existing = cartItems.find((i) => i.product_id === product.id);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty >= product.quantity) {
      alert("Not enough stock");
      return;
    }

    if (existing) {
      setCartItems(
        cartItems.map((i) =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      );
    } else {
      setCartItems([
        ...cartItems,
        {
          product_id: product.id,
          quantity: 1,
          unit_price: product.selling_price,
          cost_price: product.cost_price,
          productName: product.name,
        },
      ]);
    }
  };

  const handleRemoveFromCart = (id) => {
    setCartItems(cartItems.filter((i) => i.product_id !== id));
  };

  // CREATE SALE
  const handleCompleteSale = async () => {
    if (cartItems.length === 0) {
      alert("Cart is empty");
      return;
    }

    setCreatingSale(true);

    try {
      await salesAPI.create({
        items: cartItems.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
        payment_method: paymentMethod,
      });

      setShowModal(false);
      setCartItems([]);
      await fetchData();

      alert("Sale created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create sale");
    } finally {
      setCreatingSale(false);
    }
  };

  // PRINT RECEIPT (A4 + BARCODE)
  const printReceipt = (sale) => {
    const win = window.open("", "_blank");

    const barcodeValue = `${format(
      new Date(sale.created_at),
      "yyyy-MM-dd",
    )}|${sale.total_amount}`;

    win.document.write(`
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            h2 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 6px; font-size: 12px; }
            .center { text-align: center; margin-top: 20px; }
            .total { font-size: 18px; font-weight: bold; margin-top: 15px; }
          </style>
        </head>

        <body>

          <h2>SALES RECEIPT</h2>

          <p><b>Date:</b> ${new Date(sale.created_at).toLocaleString()}</p>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              ${(sale.items || [])
                .map(
                  (i) => `
                <tr>
                  <td>${i.product_name || "Item"}</td>
                  <td>${i.quantity}</td>
                  <td>R${i.unit_price}</td>
                  <td>R${(i.unit_price * i.quantity).toFixed(2)}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>

          <div class="total center">
            TOTAL: R${sale.total_amount}
          </div>

          <div class="center">
            <svg id="barcode"></svg>
          </div>

          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <script>
            JsBarcode("#barcode", "${barcodeValue}", {
              format: "CODE128",
              width: 2,
              height: 60,
              displayValue: true
            });

            window.print();
          </script>

        </body>
      </html>
    `);

    win.document.close();
  };

  const cartTotal = cartItems.reduce(
    (sum, i) => sum + i.unit_price * i.quantity,
    0,
  );

  const cartProfit =
    cartTotal -
    cartItems.reduce((sum, i) => sum + i.cost_price * i.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between mb-6">
          <h1 className="text-3xl font-bold">Sales</h1>

          <button
            onClick={openSaleModal}
            className="bg-green-600 text-white px-4 py-2 rounded flex gap-2"
          >
            <Plus /> New Sale
          </button>
        </div>

        {/* SALES TABLE */}
        <div className="bg-white p-4 rounded">
          {loading ? (
            <p>Loading...</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td>{format(new Date(s.created_at), "MMM dd yyyy")}</td>
                    <td>{s.items?.length || 0}</td>
                    <td>R{s.total_amount}</td>
                    <td>
                      <button
                        onClick={() => printReceipt(s)}
                        className="text-blue-600"
                      >
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* CREATE SALE MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
            <div className="bg-white p-6 w-[500px] rounded">
              <h2 className="text-xl font-bold mb-4">Create Sale</h2>

              {/* PRODUCTS */}
              <div className="max-h-40 overflow-y-auto border p-2">
                {products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleAddToCart(p)}
                    className="cursor-pointer p-2 hover:bg-gray-100"
                  >
                    {p.name} - R{p.selling_price}
                  </div>
                ))}
              </div>

              {/* CART */}
              <div className="mt-4">
                <h3 className="font-bold">Cart</h3>

                {cartItems.map((i) => (
                  <div key={i.product_id} className="flex justify-between">
                    <span>
                      {i.productName} x {i.quantity}
                    </span>
                    <button
                      onClick={() => handleRemoveFromCart(i.product_id)}
                      className="text-red-500"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>

              {/* TOTAL */}
              <div className="mt-4">
                <p>Total: R{cartTotal.toFixed(2)}</p>
                <p>Profit: R{cartProfit.toFixed(2)}</p>
              </div>

              {/* PAYMENT */}
              <select
                className="w-full mt-2 border p-2"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
              </select>

              {/* ACTIONS */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-300 p-2"
                >
                  Cancel
                </button>

                <button
                  onClick={handleCompleteSale}
                  disabled={creatingSale}
                  className="flex-1 bg-green-600 text-white p-2"
                >
                  {creatingSale ? "Processing..." : "Complete Sale"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sales;
