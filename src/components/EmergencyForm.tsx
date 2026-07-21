import React, { useState } from "react";
import { bangladeshDistricts, bloodGroups } from "../utils/bangladeshData";
import { addEmergencyRequest } from "../firebase";
import { AlertCircle, CheckCircle2, Loader2, X } from "lucide-react";

interface EmergencyFormProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function EmergencyForm({ onSuccess, onClose }: EmergencyFormProps) {
  const [patientName, setPatientName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [district, setDistrict] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [description, setDescription] = useState("");

  // State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Validate
    if (!patientName.trim()) {
      setErrorMsg("অনুগ্রহ করে রোগীর নাম লিখুন।");
      return;
    }
    if (!bloodGroup) {
      setErrorMsg("অনুগ্রহ করে প্রয়োজনীয় রক্তের গ্রুপ নির্বাচন করুন।");
      return;
    }
    if (!hospitalName.trim()) {
      setErrorMsg("অনুগ্রহ করে হাসপাতালের নাম ও ঠিকানা লিখুন।");
      return;
    }
    if (!district) {
      setErrorMsg("অনুগ্রহ করে জেলা নির্বাচন করুন।");
      return;
    }
    if (!contactNumber.trim()) {
      setErrorMsg("অনুগ্রহ করে যোগাযোগের মোবাইল নাম্বার লিখুন।");
      return;
    }
    if (contactNumber.trim().length !== 11 || !contactNumber.startsWith("01")) {
      setErrorMsg("১১ ডিজিটের সঠিক মোবাইল নাম্বার লিখুন (যেমন: 017xxxxxxxx)।");
      return;
    }
    if (!description.trim()) {
      setErrorMsg("অনুগ্রহ করে বিস্তারিত বিবরণ দিন (যেমন: কত ব্যাগ রক্ত প্রয়োজন, কখন প্রয়োজন ইত্যাদি)।");
      return;
    }

    setLoading(true);

    try {
      await addEmergencyRequest({
        patientName: patientName.trim(),
        bloodGroup,
        hospitalName: hospitalName.trim(),
        district,
        contactNumber: contactNumber.trim(),
        description: description.trim()
      });

      setSuccessMsg("আপনার জরুরি রক্তদানের আবেদন সফলভাবে পোস্ট করা হয়েছে!");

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
        <h2 className="text-2xl font-bold text-red-600 dark:text-red-500 flex items-center justify-center gap-2">
          🚨 জরুরি রক্ত আবেদন (Emergency Blood Request)
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          জরুরি রক্তের প্রয়োজনের তথ্য পোস্ট করুন যেন রক্তদাতারা সরাসরি যোগাযোগ করতে পারেন।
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
        {/* Patient Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            রোগীর নাম <span className="text-red-500">*</span>
          </label>
          <input
            id="emergency-patient-input"
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="যেমন: রহিমা খাতুন"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            required
            disabled={loading}
          />
        </div>

        {/* Blood Group */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            প্রয়োজনীয় রক্তের গ্রুপ <span className="text-red-500">*</span>
          </label>
          <select
            id="emergency-blood-select"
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

        {/* Hospital Name & Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            হাসপাতালের নাম ও ঠিকানা <span className="text-red-500">*</span>
          </label>
          <input
            id="emergency-hospital-input"
            type="text"
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
            placeholder="যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল, কেবিন নং- ৪০২"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            required
            disabled={loading}
          />
        </div>

        {/* District */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            জেলা <span className="text-red-500">*</span>
          </label>
          <select
            id="emergency-district-select"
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

        {/* Contact Number */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            যোগাযোগের মোবাইল নাম্বার <span className="text-red-500">*</span>
          </label>
          <input
            id="emergency-contact-input"
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="যেমন: 017xxxxxxxx"
            maxLength={11}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all"
            required
            disabled={loading}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            বিস্তারিত বিবরণ <span className="text-red-500">*</span>
          </label>
          <textarea
            id="emergency-description-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="যেমন: থ্যালাসেমিয়া রোগীর জন্য জরুরি ২ ব্যাগ B+ রক্ত প্রয়োজন। আগামীকাল সকাল ৯টার মধ্যে রক্ত দিতে হবে। রক্তের ব্যাকআপ আছে বা নেই ইত্যাদি..."
            rows={4}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-sm transition-all resize-none"
            required
            disabled={loading}
          />
        </div>

        {/* Submit */}
        <button
          id="emergency-submit-btn"
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-6 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              পোস্ট করা হচ্ছে...
            </>
          ) : (
            "আবেদন পোস্ট করুন"
          )}
        </button>
      </form>
    </div>
  );
}
