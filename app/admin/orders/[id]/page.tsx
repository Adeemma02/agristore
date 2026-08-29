"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

type OrderStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED";

type OrderDetail = {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  status: OrderStatus;
  paystackRef: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    productVariant: {
      id: string;
      label: string;
      product: { id: string; name: string };
    };
  }>;
};

const STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-green-50 text-green-700",
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<OrderStatus>("PENDING");

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/orders/${id}`);
        if (!res.ok) {
          setOrder(null);
          return;
        }
        const data = await res.json();
        setOrder(data);
        setStatus(data.status);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!order) return;
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update status");
        return;
      }

      setOrder(data);
      toast.success("Order status updated");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading...</p>;
  }

  if (!order) {
    return (
      <div>
        <button
          type="button"
          onClick={() => router.push("/admin/orders")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 mb-4"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </button>
        <p className="text-sm text-gray-500">Order not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <button
        type="button"
        onClick={() => router.push("/admin/orders")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 mb-4"
      >
        <ArrowLeft size={16} />
        Back to Orders
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Order #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(order.createdAt).toLocaleString("en-NG", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        <span
          className={`inline-flex self-start text-xs font-medium px-2.5 py-1 rounded-full ${
            statusStyles[order.status]
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className="space-y-4">
        {/* Customer */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
          <h2 className="font-semibold text-gray-900">Customer</h2>
          <p className="text-sm text-gray-900">{order.customerName}</p>
          <p className="text-sm text-gray-600">{order.phone}</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">
            {order.address}
          </p>
          {order.user?.email && (
            <p className="text-sm text-gray-500">{order.user.email}</p>
          )}
        </div>

        {/* Items */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Items</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Product</th>
                  <th className="px-5 py-2.5 font-medium">Variant</th>
                  <th className="px-5 py-2.5 font-medium">Qty</th>
                  <th className="px-5 py-2.5 font-medium text-right">Price</th>
                  <th className="px-5 py-2.5 font-medium text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/products/${item.productVariant.product.id}`}
                        className="font-medium text-gray-900 hover:text-red-600"
                      >
                        {item.productVariant.product.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {item.productVariant.label}
                    </td>
                    <td className="px-5 py-3 text-gray-600">{item.quantity}</td>
                    <td className="px-5 py-3 text-right text-gray-600">
                      ₦{item.price.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-gray-900">
                      ₦{(item.price * item.quantity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-sm text-gray-500">Total</span>
            <span className="text-lg font-bold text-gray-900">
              ₦{order.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Payment + status */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900 mb-1">Payment</h2>
            <p className="text-sm text-gray-600">
              Paystack ref:{" "}
              <span className="font-mono text-gray-900">
                {order.paystackRef || "—"}
              </span>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Update status
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={saving || status === order.status}
                className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:bg-red-300"
              >
                {saving ? "Saving..." : "Save status"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}