"use client";

export default function Loader({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full py-10">
      {/* Bouncing dots */}
      <div className="flex space-x-2">
        <span className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></span>
        <span className="w-3 h-3 bg-green-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-3 h-3 bg-pink-500 rounded-full animate-bounce [animation-delay:-0.6s]"></span>
      </div>

      {/* Optional message */}
      <p className="mt-4 text-sm text-gray-600">{message}</p>
    </div>
  );
}
