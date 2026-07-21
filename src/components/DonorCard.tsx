import React from "react";
import { Donor } from "../types";
import { Phone, MessageSquare, MapPin, Calendar, Heart } from "lucide-react";

interface DonorCardProps {
  donor: Donor;
  key?: string;
}

export function calculateAvailability(lastDonationDate: string) {
  if (!lastDonationDate) {
    return { available: true, label: "🟢 রক্তদানে প্রস্তুত", daysLeft: 0 };
  }

  const parts = lastDonationDate.split("-");
  if (parts.length !== 3) {
    return { available: true, label: "🟢 রক্তদানে প্রস্তুত", daysLeft: 0 };
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const donationDate = new Date(year, month, day, 0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - donationDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 90) {
    const daysLeft = 90 - diffDays;
    return { 
      available: false, 
      label: "🔴 সম্প্রতি রক্ত দিয়েছেন", 
      daysLeft: daysLeft > 0 ? daysLeft : 90 
    };
  }

  return { 
    available: true, 
    label: "🟢 রক্তদানে প্রস্তুত", 
    daysLeft: 0 
  };
}

export default function DonorCard({ donor }: DonorCardProps) {
  const { available, label, daysLeft } = calculateAvailability(donor.lastDonationDate);

  // Clean and format phone number for WhatsApp link
  const formatWhatsAppLink = (num: string) => {
    const clean = num.replace(/\D/g, "");
    if (clean.length === 11 && clean.startsWith("0")) {
      return `https://wa.me/88${clean}?text=${encodeURIComponent("আসসালামু আলাইকুম, Blood Donor BD অ্যাপের মাধ্যমে আপনার সাথে যোগাযোগ করছি। আপনার রক্তের গ্রুপ " + donor.bloodGroup + "। আপনি কি বর্তমানে রক্তদানে ইচ্ছুক?")}`;
    }
    if (clean.length === 13 && clean.startsWith("880")) {
      return `https://wa.me/${clean}?text=${encodeURIComponent("আসসালামু আলাইকুম, Blood Donor BD অ্যাপের মাধ্যমে আপনার সাথে যোগাযোগ করছি।")}`;
    }
    return `https://wa.me/${clean}`;
  };

  // Format date to local Bangla readable format
  const formatLastDonationDate = (dateStr: string) => {
    if (!dateStr) return "কখনো দেননি";
    try {
      const parts = dateStr.split("-");
      if (parts.length !== 3) return dateStr;
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);

      const date = new Date(year, month, day, 0, 0, 0, 0);
      return date.toLocaleDateString("bn-BD", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      id={`donor-card-${donor.id}`}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border-t-4 border-red-500 p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 relative overflow-hidden"
    >
      {/* Decorative Blood Drop Background */}
      <div className="absolute right-2 bottom-2 text-red-100 dark:text-gray-700 opacity-20 pointer-events-none">
        <Heart size={120} fill="currentColor" stroke="none" />
      </div>

      <div>
        {/* Header Name & Blood Group */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-1.5">
              {donor.name}
            </h3>
            {/* Status Badge */}
            <div className="mt-2.5">
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                available 
                  ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/50" 
                  : "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50"
              }`}>
                {label}
                {!available && daysLeft > 0 && ` (${daysLeft} দিন বাকি)`}
              </span>
            </div>
          </div>

          <div className="bg-red-600 text-white rounded-xl w-14 h-14 flex flex-col items-center justify-center font-bold text-xl shadow-md shrink-0">
            {donor.bloodGroup}
          </div>
        </div>

        {/* Location Details */}
        <div className="space-y-2 mb-5 text-sm text-gray-600 dark:text-gray-300">
          <div className="flex items-start gap-2">
            <MapPin size={16} className="text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">{donor.district}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{donor.upazila}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-gray-100 dark:border-gray-700">
            <Calendar size={16} className="text-red-400 shrink-0" />
            <p className="text-xs">
              সর্বশেষ রক্তদান: <span className="font-medium">{formatLastDonationDate(donor.lastDonationDate)}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Contact Actions */}
      <div className="grid grid-cols-2 gap-3 mt-auto relative z-10">
        <a
          id={`call-btn-${donor.id}`}
          href={`tel:${donor.mobileNumber}`}
          className="flex items-center justify-center gap-2 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-950/50 py-2.5 px-4 rounded-xl font-semibold text-sm transition-colors text-center"
        >
          <Phone size={16} />
          কল করুন
        </a>

        <a
          id={`whatsapp-btn-${donor.id}`}
          href={formatWhatsAppLink(donor.whatsAppNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 px-4 rounded-xl font-semibold text-sm transition-colors text-center shadow-sm"
        >
          <MessageSquare size={16} />
          হোয়াটসঅ্যাপ
        </a>
      </div>
    </div>
  );
}
