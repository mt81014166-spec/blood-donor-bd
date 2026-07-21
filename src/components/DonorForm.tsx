import React, { useState, useEffect } from "react";
import { bangladeshDistricts, bloodGroups } from "../utils/bangladeshData";
import { addDonor, updateDonor } from "../firebase";
import { Donor } from "../types";
import { AlertCircle, CheckCircle2, Loader2, X, Info } from "lucide-react";

interface DonorFormProps {
  onSuccess: () => void;
  onClose: () => void;
  editDonorData?: Donor | null; // Pass if editing
}

export default function DonorForm({ onSuccess, onClose, editDonorData }: DonorFormProps) {
  const isEditMode = !!editDonorData;

  const [name, setName] = useState(editDonorData?.name || "");
  const [bloodGroup, setBloodGroup] = useState(editDonorData?.bloodGroup || "");
  const [mobileNumber, setMobileNumber] = useState(editDonorData?.mobileNumber || "");
  const [whatsAppNumber, setWhatsAppNumber] = useState(editDonorData?.whatsAppNumber || "");
  const [district, setDistrict] = useState(editDonorData?.district || "");
  const [upazila, setUpazila] = useState(editDonorData?.upazila || "");
  const [lastDonationDate, setLastDonationDate] = useState(editDonorData?.lastDonationDate || "");
  const [sameAsMobile, setSameAsMobile] = useState(false);

  // Form State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Populate Upazilas when district changes
  const selectedDistrictData = bangladeshDistricts.find(d => d.name === district);
  const upazilaList = selectedDistrictData ? selectedDistrictData.upazilas : [];

  // If district changes and current upazila is not in the new district's list, reset upazila
  useEffect(() => {
    if (district && editDonorData?.district !== district) {
      setUpazila("");
    }
  }, [district]);

  // Same as mobile copy logic
  useEffect(() => {
    if (sameAsMobile) {
      setWhatsAppNumber(mobileNumber);
    }
  }, [sameAsMobile, mobileNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Validate
    if (!name.trim()) {
      setErrorMsg("অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।");
      return;
    }
    if (!bloodGroup) {
      setErrorMsg("অনুগ্রহ করে রক্তের গ্রুপ নির্বাচন করুন।");
      return;
    }
    if (!mobileNumber.trim()) {
      setErrorMsg("অনুগ্রহ করে মোবাইল নাম্বার লিখুন।");
      return;
    }
    if (mobileNumber.trim().length !== 11 || !mobileNumber.startsWith("01")) {
      setErrorMsg("১১ ডিজিটের সঠিক মোবাইল নাম্বার লিখুন (যেমন: 017xxxxxxxx)।");
      return;
    }
    if (!whatsAppNumber.trim()) {
      setErrorMsg("অনুগ্রহ করে হোয়াটসঅ্যাপ নাম্বার লিখুন।");
      return;
    }
    if (whatsAppNumber.trim().length !== 11 || !whatsAppNumber.startsWith("01")) {
      setErrorMsg("১১ ডিজিটের সঠিক হোয়াটসঅ্যাপ নাম্বার লিখুন (যেমন: 017xxxxxxxx)।");
      return;
    }
    if (!district) {
      setErrorMsg("অনুগ্রহ করে জেলা নির্বাচন করুন।");
      return;
    }
    if (!upazila) {
      setErrorMsg("অনুগ্রহ করে উপজেলা নির্বাচন করুন।");
      return;
    }

    setLoading(true);

    try {
      const donorPayload = {
        name: name.trim(),
        bloodGroup,
        mobileNumber: mobileNumber.trim(),
        whatsAppNumber: whatsAppNumber.trim(),
        district,
        upazila,
        lastDonationDate
      };

      if (isEditMode && editDonorData) {
        await updateDonor(editDonorData.id, donorPayload);
        setSuccessMsg("রক্তদাতার তথ্য সফলভাবে আপডেট করা হয়েছে!");
      } else {
        await addDonor(donorPayload);
        setSuccessMsg("আপনাকে রক্তদাতা হিসেবে নিবন্ধন করার জন্য ধন্যবাদ!");
      }

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err) {
      console.error(err);
      setErrorMsg("একটি সমস্যা দেখা দিয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg mx-auto p-6 md:p-8 relative">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <X size={20} />
      </button>

      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-2">
          🩸 {isEditMode ? "রক্তদাতার তথ্য পরিবর্তন" : "রক্তদাতা হিসেবে নিবন্ধন করুন"}
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {isEditMode 
            ? "রক্তদাতার প্রয়োজনীয় তথ্য পরিবর্তন করুন" 
            : "আপনার সঠিক তথ্য দিয়ে হাজারো মানুষের জীবন বাঁচাতে সাহায্য করুন।"}
        </p>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="mb-5 flex items-center gap-2 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 p-4 rounded-xl text-green-700 dark:text-green-400 text-sm">
          <CheckCircle2 size={18} className="shrink-0" />
          <p className="font-medium">{successMsg}</p>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="mb-5 flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-4 rounded-xl text-red-700 dark:text-red-400 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <p className="font-medium">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            পূর্ণ নাম <span className="text-red-500">*</span>
          </label>
          <input
            id="donor-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="যেমন: আরিফুল ইসলাম"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            required
            disabled={loading}
          />
        </div>

        {/* Blood Group */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            রক্তের গ্রুপ <span className="text-red-500">*</span>
          </label>
          <select
            id="donor-blood-select"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            required
            disabled={loading}
          >
            <option value="">রক্তের গ্রুপ সিলেক্ট করুন</option>
            {bloodGroups.map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Mobile Number */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              মোবাইল নাম্বার <span className="text-red-500">*</span>
            </label>
            <input
              id="donor-mobile-input"
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="যেমন: 017xxxxxxxx"
              maxLength={11}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
              required
              disabled={loading}
            />
          </div>

          {/* WhatsApp Number */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                হোয়াটসঅ্যাপ নাম্বার <span className="text-red-500">*</span>
              </label>
              <label className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 font-medium cursor-pointer">
                <input
                  id="same-as-mobile-checkbox"
                  type="checkbox"
                  checked={sameAsMobile}
                  onChange={(e) => setSameAsMobile(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500 border-gray-300 dark:border-gray-700"
                />
                মোবাইলের মতই
              </label>
            </div>
            <input
              id="donor-whatsapp-input"
              type="tel"
              value={whatsAppNumber}
              onChange={(e) => {
                setWhatsAppNumber(e.target.value);
                if (sameAsMobile) setSameAsMobile(false);
              }}
              placeholder="যেমন: 017xxxxxxxx"
              maxLength={11}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
              required
              disabled={loading || sameAsMobile}
            />
          </div>
        </div>

        {/* Location grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* District */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              জেলা <span className="text-red-500">*</span>
            </label>
            <select
              id="donor-district-select"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
              required
              disabled={loading}
            >
              <option value="">জেলা সিলেক্ট করুন</option>
              {bangladeshDistricts.map((d) => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* Upazila */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              উপজেলা <span className="text-red-500">*</span>
            </label>
            <select
              id="donor-upazila-select"
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
              required
              disabled={loading || !district}
            >
              <option value="">উপজেলা সিলেক্ট করুন</option>
              {upazilaList.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Last Blood Donation Date */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1.5">
            সর্বশেষ রক্তদানের তারিখ <span className="text-xs text-gray-400 font-normal">(ঐচ্ছিক - আগে রক্ত না দিয়ে থাকলে খালি রাখুন)</span>
          </label>
          <input
            id="donor-last-date-input"
            type="date"
            value={lastDonationDate}
            onChange={(e) => setLastDonationDate(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            disabled={loading}
          />
          <p className="text-xs text-red-500 dark:text-red-400 mt-1 flex items-center gap-1">
            <Info size={12} />
            রক্তদানের পর ৯০ দিন অতিবাহিত হলে আপনি আবার রক্ত দিতে পারবেন।
          </p>
        </div>

        {/* Submit */}
        <button
          id="donor-submit-btn"
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-6 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              তথ্য সংরক্ষণ করা হচ্ছে...
            </>
          ) : (
            isEditMode ? "তথ্য আপডেট করুন" : "নিবন্ধন সম্পূর্ণ করুন"
          )}
        </button>
      </form>
    </div>
  );
}
