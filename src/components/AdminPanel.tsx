import React, { useState, useEffect } from "react";
import { Donor, EmergencyRequest } from "../types";
import { getDonors, getEmergencyRequests, deleteDonor, deleteEmergencyRequest } from "../firebase";
import { Trash2, Edit2, LogOut, Lock, Search, RefreshCw, Layers, CheckCircle } from "lucide-react";
import DonorForm from "./DonorForm";

interface AdminPanelProps {
  onRefreshData: () => void;
}

export default function AdminPanel({ onRefreshData }: AdminPanelProps) {
  const [password, setPassword] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return sessionStorage.getItem("blood_donor_admin_auth") === "true";
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"donors" | "requests">("donors");

  // Data lists
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Edit states
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);

  // Load lists
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const dList = await getDonors();
      const rList = await getEmergencyRequests();
      setDonors(dList);
      setRequests(rList);
    } catch (err) {
      console.error("Error loading admin lists:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      loadAdminData();
    }
  }, [isAuthorized]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin123") {
      setIsAuthorized(true);
      setErrorMsg("");
      sessionStorage.setItem("blood_donor_admin_auth", "true");
    } else {
      setErrorMsg("ভুল পাসওয়ার্ড! আবার চেষ্টা করুন।");
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    setPassword("");
    sessionStorage.removeItem("blood_donor_admin_auth");
  };

  const handleDeleteDonor = async (id: string, name: string) => {
    if (window.confirm(`আপনি কি নিশ্চিত যে আপনি রক্তদাতা "${name}" কে মুছে ফেলতে চান?`)) {
      try {
        await deleteDonor(id);
        loadAdminData();
        onRefreshData();
      } catch (err) {
        console.error(err);
        alert("রক্তদাতা মুছতে সমস্যা হয়েছে।");
      }
    }
  };

  const handleDeleteRequest = async (id: string, patientName: string) => {
    if (window.confirm(`আপনি কি নিশ্চিত যে আপনি রোগী "${patientName}" এর জরুরি আবেদনটি মুছে ফেলতে চান?`)) {
      try {
        await deleteEmergencyRequest(id);
        loadAdminData();
        onRefreshData();
      } catch (err) {
        console.error(err);
        alert("আবেদনটি মুছতে সমস্যা হয়েছে।");
      }
    }
  };

  // Filter lists based on search
  const filteredDonors = donors.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.upazila.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.mobileNumber.includes(searchQuery)
  );

  const filteredRequests = requests.filter(r => 
    r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // If not authorized, show Login form
  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-red-100 dark:border-gray-700 text-center">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock size={30} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">অ্যাডমিন প্যানেল প্রবেশদ্বার</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          রক্তদাতাদের তথ্য সম্পাদনা এবং মুছে ফেলার জন্য দয়া করে পাসওয়ার্ড প্রদান করুন।
        </p>

        {errorMsg && (
          <p className="text-red-600 dark:text-red-400 text-sm mb-4 font-semibold bg-red-50 dark:bg-red-950/30 py-2.5 px-4 rounded-xl border border-red-200 dark:border-red-900">
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              id="admin-password-input"
              type="password"
              placeholder="পাসওয়ার্ড লিখুন..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 text-center"
              required
            />
          </div>
          <button
            id="admin-login-submit"
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            প্রবেশ করুন
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-md border border-gray-100 dark:border-gray-800">
      {/* Header Admin */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 border-b border-gray-100 dark:border-gray-800 pb-5">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            ⚙️ অ্যাডমিন ড্যাশবোর্ড <span className="text-sm bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 font-bold px-2.5 py-0.5 rounded-full">সম্পূর্ণ নিরাপদ</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
            সরাসরি রক্তদাতা এবং জরুরী রক্তের আবেদন পরিচালনা করুন।
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadAdminData}
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl transition-all text-sm font-semibold cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            রিফ্রেশ
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 rounded-xl transition-all text-sm font-semibold cursor-pointer"
          >
            <LogOut size={15} />
            লগ আউট
          </button>
        </div>
      </div>

      {/* Tabs Switch */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
        <button
          onClick={() => { setActiveTab("donors"); setSearchQuery(""); }}
          className={`flex-1 sm:flex-none py-3 px-6 font-bold text-sm border-b-2 transition-all ${
            activeTab === "donors"
              ? "border-red-600 text-red-600 dark:text-red-500"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          রক্তদাতাদের তালিকা ({donors.length})
        </button>
        <button
          onClick={() => { setActiveTab("requests"); setSearchQuery(""); }}
          className={`flex-1 sm:flex-none py-3 px-6 font-bold text-sm border-b-2 transition-all ${
            activeTab === "requests"
              ? "border-red-600 text-red-600 dark:text-red-500"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          জরুরি রক্তের আবেদনসমূহ ({requests.length})
        </button>
      </div>

      {/* Admin Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          <Search size={18} />
        </div>
        <input
          id="admin-search-input"
          type="text"
          placeholder={activeTab === "donors" ? "নাম, রক্তের গ্রুপ, জেলা বা উপজেলা দিয়ে খুঁজুন..." : "রোগীর নাম, রক্তের গ্রুপ বা হাসপাতাল দিয়ে খুঁজুন..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 dark:text-white transition-all"
        />
      </div>

      {/* Content Rendering */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="animate-spin text-red-600 mx-auto mb-4" size={32} />
          <p className="text-gray-500 dark:text-gray-400">তথ্য লোড হচ্ছে...</p>
        </div>
      ) : activeTab === "donors" ? (
        <div className="overflow-x-auto">
          {filteredDonors.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
              কোনো রক্তদাতা পাওয়া যায়নি!
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800 font-bold">
                  <th className="p-4">রক্তের গ্রুপ</th>
                  <th className="p-4">নাম</th>
                  <th className="p-4">মোবাইল</th>
                  <th className="p-4">ঠিকানা</th>
                  <th className="p-4 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-800 dark:text-gray-200">
                {filteredDonors.map((donor) => (
                  <tr key={donor.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="p-4">
                      <span className="bg-red-600 text-white font-bold px-3 py-1 rounded-lg text-sm shadow">
                        {donor.bloodGroup}
                      </span>
                    </td>
                    <td className="p-4 font-bold">{donor.name}</td>
                    <td className="p-4 font-mono">{donor.mobileNumber}</td>
                    <td className="p-4">
                      <p>{donor.district}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{donor.upazila}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={() => setEditingDonor(donor)}
                          className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors cursor-pointer"
                          title="সম্পাদনা করুন"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteDonor(donor.id, donor.name)}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          {filteredRequests.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
              কোনো জরুরি রক্তের আবেদন পাওয়া যায়নি!
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800 font-bold">
                  <th className="p-4">রক্তের গ্রুপ</th>
                  <th className="p-4">রোগীর নাম</th>
                  <th className="p-4">হাসপাতাল</th>
                  <th className="p-4">যোগাযোগ</th>
                  <th className="p-4 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-800 dark:text-gray-200">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="p-4">
                      <span className="bg-red-600 text-white font-bold px-3 py-1 rounded-lg text-sm shadow animate-pulse">
                        {req.bloodGroup}
                      </span>
                    </td>
                    <td className="p-4 font-bold">{req.patientName}</td>
                    <td className="p-4">
                      <p className="font-semibold">{req.hospitalName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{req.district}</p>
                    </td>
                    <td className="p-4 font-mono">{req.contactNumber}</td>
                    <td className="p-4">
                      <div className="flex justify-center items-center">
                        <button
                          onClick={() => handleDeleteRequest(req.id, req.patientName)}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Edit Donor Modal */}
      {editingDonor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <DonorForm
            editDonorData={editingDonor}
            onSuccess={() => {
              setEditingDonor(null);
              loadAdminData();
              onRefreshData();
            }}
            onClose={() => setEditingDonor(null)}
          />
        </div>
      )}
    </div>
  );
}
