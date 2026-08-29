import { Truck, ShieldCheck, Leaf, Headphones } from "lucide-react";

const trustPoints = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your order delivered quickly, right to your door.",
  },
  {
    icon: Leaf,
    title: "Fresh Sourcing",
    description: "Produce sourced directly from trusted local farmers.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "Pay safely with Paystack — your details stay protected.",
  },
  {
    icon: Headphones,
    title: "Friendly Support",
    description: "Have a question about your order? We're here to help.",
  },
];

export default function TrustSection() {
  return (
    <section className="bg-gray-50 border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {trustPoints.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3">
                <Icon size={20} />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1">{title}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}