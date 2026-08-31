"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      toast.success("OTP sent to your email!");
      setStep("otp");
    } catch  {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Invalid OTP");
        setLoading(false);
        return;
      }

      toast.success("Welcome back, Admin!");
      router.push("/admin/dashboard");
      router.refresh();
    } catch  {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Ade<span className="text-red-600">Emma</span> AgricStore
          </h1>
          <p className="text-gray-500 text-sm mt-1 font-medium bg-red-50 text-red-700 py-1 px-3 rounded-full inline-block">
            Admin Portal Access
          </p>
        </div>

        {step === "credentials" ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@agristore.com"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-11 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-medium py-2.5 rounded-lg transition-colors mt-2"
            >
              {loading ? "Sending OTP..." : "Continue"}
            </button>
          </form>
       ) : (
  <form onSubmit={handleVerifyOtp} className="space-y-6">
    <div className="text-center">
      <p className="text-sm text-gray-600">
        We sent a 6-digit code to <br />
        <span className="font-medium text-gray-900">{email}</span>
      </p>
    </div>

    {/* 6 individual OTP boxes */}
    <div className="flex justify-center gap-2 sm:gap-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          id={`otp-${index}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={otp[index] || ""}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            if (!value) return;

            const newOtp = otp.split("");
            newOtp[index] = value;
            setOtp(newOtp.join("").slice(0, 6));

            // Move to next box
            if (index < 5) {
              document.getElementById(`otp-${index + 1}`)?.focus();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              const newOtp = otp.split("");
              newOtp[index] = "";
              setOtp(newOtp.join(""));

              if (index > 0) {
                document.getElementById(`otp-${index - 1}`)?.focus();
              }
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const pasted = e.clipboardData
              .getData("text")
              .replace(/\D/g, "")
              .slice(0, 6);
            setOtp(pasted);

            const lastIndex = Math.min(pasted.length - 1, 5);
            document.getElementById(`otp-${lastIndex}`)?.focus();
          }}
          className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-semibold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
        />
      ))}
    </div>

    <button
      type="submit"
      disabled={loading || otp.length !== 6}
      className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-medium py-2.5 rounded-lg transition-colors"
    >
      {loading ? "Verifying..." : "Verify & Sign In"}
    </button>

    <button
      type="button"
      onClick={() => {
        setStep("credentials");
        setOtp("");
      }}
      className="w-full text-sm text-gray-500 hover:text-gray-700"
    >
      ← Back to login
    </button>
  </form>
)}
      </div>
    </div>
  );
}