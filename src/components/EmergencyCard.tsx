import React from "react";
import { EmergencyRequest } from "../types";
import { Phone, MapPin, Calendar, Heart, Share2 } from "lucide-react";

interface EmergencyCardProps {
  request: EmergencyRequest;
  onShare?: (request: EmergencyRequest) => void;
  key?: string;
}

export default function EmergencyCard({ request, onShare }: EmergencyCardProps) {
  // Format posted time to readable Bangla format
  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "এইমাত্র";
    if (mins < 60) return `${mins.toLocaleString("bn-BD")} মিনিট আগে`;
    if (hours < 24) return `${hours.toLocaleString("bn-BD")} ঘণ্টা আগে`;
    return `${days.toLocaleString("bn-BD")} দিন আগে`;
  };

  return (
    <div 
      id={`emergency-card-${request.id}`}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border-l-4 border-red-600 p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 relative overflow-hidden"
    >
      {/* Red Alert pulse icon */}
      <div className="absolute right-4 top-4 flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
      </div>

      <div>
        {/* Header Patient & Blood Group */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-red-950/40 dark:text-red-400">
              জরুরি রক্ত প্রয়োজন
            </span>
            <h3 className="font-bold text-xl text-gray-800 dark:text-white mt-1.5">
              রোগী: {request.patientName}
            </h3>
          </div>
          <div className="bg-red-600 text-white rounded-2xl px-4 py-2 font-black text-2xl shadow-md animate-pulse">
            {request.bloodGroup}
          </div>
        </div>

        {/* Request details */}
        <div className="space-y-3 mb-5 text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-start gap-2">
            <MapPin size={16} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-800 dark:text-white">{request.hospitalName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{request.district}</p>
            </div>
          </div>

          <p className="bg-red-50/50 dark:bg-gray-900/50 p-3 rounded-xl border border-red-100/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 italic leading-relaxed">
            "{request.description}"
          </p>

          <div className="flex items-center gap-2 pt-2 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700">
            <Calendar size={14} />
            <p>আবেদন করা হয়েছে: {formatTimeAgo(request.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <a
          id={`call-emergency-btn-${request.id}`}
          href={`tel:${request.contactNumber}`}
          className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-bold text-sm transition-colors text-center shadow-md focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <Phone size={16} />
          কল করুন ({request.contactNumber})
        </a>

        {onShare && (
          <button
            onClick={() => onShare(request)}
            className="p-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
            title="শেয়ার করুন"
          >
            <Share2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
