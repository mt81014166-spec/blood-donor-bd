import { useState, useEffect } from "react";
import { bangladeshDistricts, bloodGroups } from "../utils/bangladeshData";
import { Search, MapPin, Heart, HelpCircle, Users, Activity, SlidersHorizontal, RefreshCw } from "lucide-react";

interface HeroProps {
  bloodFilter: string;
  setBloodFilter: (val: string) => void;
  districtFilter: string;
  setDistrictFilter: (val: string) => void;
  upazilaFilter: string;
  setUpazilaFilter: (val: string) => void;
  onOpenDonorForm: () => void;
  onOpenEmergencyForm: () => void;
  totalDonorsCount: number;
  availableDonorsCount: number;
  activeRequestsCount: number;
}

export default function Hero({
  bloodFilter,
  setBloodFilter,
  districtFilter,
  setDistrictFilter,
  upazilaFilter,
  setUpazilaFilter,
  onOpenDonorForm,
  onOpenEmergencyForm,
  totalDonorsCount,
  availableDonorsCount,
  activeRequestsCount,
}: HeroProps) {
  const selectedDistrictData = bangladeshDistricts.find(d => d.name === districtFilter);
  const upazilaList = selectedDistrictData ? selectedDistrictData.upazilas : [];

  // Save/Clear logic
  const handleClearFilters = () => {
    setBloodFilter("");
    setDistrictFilter("");
    setUpazilaFilter("");
    localStorage.removeItem("blood_donor_search_blood");
    localStorage.removeItem("blood_donor_search_district");
    localStorage.removeItem("blood_donor_search_upazila");
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-red-600 via-red-500 to-red-700 text-white rounded-3xl p-6 md:p-12 mb-8 shadow-xl">
      {/* Dynamic Animated Blood Drops background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="10%" cy="20%" r="4" fill="white" className="animate-pulse" />
          <circle cx="80%" cy="15%" r="6" fill="white" className="animate-ping" />
          <circle cx="50%" cy="80%" r="5" fill="white" className="animate-pulse" />
          <circle cx="90%" cy="75%" r="3" fill="white" />
        </svg>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Little top badge */}
        <span className="bg-white/20 text-white font-bold text-xs px-3.5 py-1.5 rounded-full backdrop-blur-md uppercase tracking-wider mb-5 border border-white/10">
          রক্ত দান করুন, জীবন বাঁচান ❤️
        </span>

        {/* Title */}
        <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-4">
          আপনার এক ব্যাগ রক্ত,<br/>অন্য কারোর জীবন ফিরিয়ে দিতে পারে!
        </h1>

        <p className="text-red-100 max-w-2xl text-sm md:text-base leading-relaxed mb-8">
          "ব্লাড ডোনার বিডি" একটি নির্ভরযোগ্য রক্তদাতা খোঁজার অনলাইন মাধ্যম। সরাসরি রক্তদাতার সাথে যোগাযোগ করুন অথবা জরুরি রক্তের আবেদন পোস্ট করুন।
        </p>

        {/* Big Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-10 max-w-md">
          <button
            id="hero-become-donor-btn"
            onClick={onOpenDonorForm}
            className="flex-1 bg-white hover:bg-red-50 text-red-600 font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-sm md:text-base"
          >
            🩸 রক্তদাতা হোন
          </button>
          <button
            id="hero-emergency-request-btn"
            onClick={onOpenEmergencyForm}
            className="flex-1 bg-red-800 hover:bg-red-900 text-white border border-red-400/30 font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-sm md:text-base"
          >
            🚨 জরুরি রক্তের অনুরোধ
          </button>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 w-full max-w-3xl bg-white/10 backdrop-blur-md rounded-2xl p-4 md:p-6 mb-8 border border-white/10">
          <div className="text-center">
            <p className="text-2xl md:text-4xl font-black text-white">
              {totalDonorsCount.toLocaleString("bn-BD")}
            </p>
            <p className="text-xs md:text-sm text-red-100 font-medium mt-1 flex items-center justify-center gap-1">
              <Users size={14} className="shrink-0" />
              মোট রক্তদাতা
            </p>
          </div>
          <div className="text-center border-x border-white/15">
            <p className="text-2xl md:text-4xl font-black text-green-300">
              {availableDonorsCount.toLocaleString("bn-BD")}
            </p>
            <p className="text-xs md:text-sm text-red-100 font-medium mt-1 flex items-center justify-center gap-1">
              <Activity size={14} className="shrink-0" />
              রক্তদানে প্রস্তুত
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl md:text-4xl font-black text-yellow-300">
              {activeRequestsCount.toLocaleString("bn-BD")}
            </p>
            <p className="text-xs md:text-sm text-red-100 font-medium mt-1 flex items-center justify-center gap-1">
              <Heart size={14} className="shrink-0" />
              জরুরি রক্তের আবেদন
            </p>
          </div>
        </div>

        {/* Search Filter Panel */}
        <div className="w-full bg-white dark:bg-gray-800 rounded-3xl p-5 md:p-6 shadow-2xl text-gray-800 dark:text-white border border-gray-100 dark:border-gray-700/50">
          <h2 className="text-base md:text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-red-500" />
            রক্তদাতা অনুসন্ধান করুন (Search Donor)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Blood Group Select */}
            <div className="text-left">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                রক্তের গ্রুপ
              </label>
              <select
                id="search-blood-group"
                value={bloodFilter}
                onChange={(e) => {
                  setBloodFilter(e.target.value);
                  localStorage.setItem("blood_donor_search_blood", e.target.value);
                }}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-semibold transition-all"
              >
                <option value="">রক্তের গ্রুপ (সবগুলো)</option>
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {/* District Select */}
            <div className="text-left">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                জেলা
              </label>
              <select
                id="search-district"
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setUpazilaFilter(""); // reset upazila
                  localStorage.setItem("blood_donor_search_district", e.target.value);
                  localStorage.removeItem("blood_donor_search_upazila");
                }}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-semibold transition-all"
              >
                <option value="">জেলা (সবগুলো)</option>
                {bangladeshDistricts.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Upazila Select */}
            <div className="text-left">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                উপজেলা
              </label>
              <select
                id="search-upazila"
                value={upazilaFilter}
                onChange={(e) => {
                  setUpazilaFilter(e.target.value);
                  localStorage.setItem("blood_donor_search_upazila", e.target.value);
                }}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-semibold transition-all"
                disabled={!districtFilter}
              >
                <option value="">উপজেলা (সবগুলো)</option>
                {upazilaList.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Display & Clear Filters Button */}
          {(bloodFilter || districtFilter || upazilaFilter) && (
            <div className="flex flex-col sm:flex-row justify-between items-center mt-5 pt-4 border-t border-gray-100 dark:border-gray-700/50 gap-3">
              <div className="flex flex-wrap gap-1.5">
                {bloodFilter && (
                  <span className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-2.5 py-1 rounded-lg text-xs">
                    গ্রুপ: {bloodFilter}
                  </span>
                )}
                {districtFilter && (
                  <span className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-2.5 py-1 rounded-lg text-xs">
                    জেলা: {districtFilter.split(" ")[0]}
                  </span>
                )}
                {upazilaFilter && (
                  <span className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-2.5 py-1 rounded-lg text-xs">
                    উপজেলা: {upazilaFilter.split(" ")[0]}
                  </span>
                )}
              </div>
              <button
                id="clear-filters-btn"
                onClick={handleClearFilters}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RefreshCw size={12} />
                ফিল্টার মুছুন
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
