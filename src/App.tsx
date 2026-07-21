import { useState, useEffect } from "react";
import { getDonors, getEmergencyRequests } from "./firebase";
import { Donor, EmergencyRequest } from "./types";
import { calculateAvailability } from "./components/DonorCard";
import { bangladeshDistricts } from "./utils/bangladeshData";
import Hero from "./components/Hero";
import DonorCard from "./components/DonorCard";
import EmergencyCard from "./components/EmergencyCard";
import DonorForm from "./components/DonorForm";
import EmergencyForm from "./components/EmergencyForm";
import AdminPanel from "./components/AdminPanel";
import ThemeToggle from "./components/ThemeToggle";
import { 
  Heart, 
  Search, 
  Plus, 
  HelpCircle, 
  Users, 
  ShieldAlert, 
  Share2, 
  Compass, 
  Menu, 
  X,
  ChevronUp,
  AlertCircle,
  Download
} from "lucide-react";

export default function App() {
  // Navigation & View control
  const [activeTab, setActiveTab] = useState<"home" | "emergencies" | "admin">("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search Filters (Loaded from localStorage and validated)
  const [bloodFilter, setBloodFilter] = useState<string>(() => {
    return localStorage.getItem("blood_donor_search_blood") || "";
  });
  const [districtFilter, setDistrictFilter] = useState<string>(() => {
    const saved = localStorage.getItem("blood_donor_search_district") || "";
    const exists = bangladeshDistricts.some(d => d.name === saved);
    if (!exists && saved) {
      localStorage.removeItem("blood_donor_search_district");
      localStorage.removeItem("blood_donor_search_upazila");
      return "";
    }
    return saved;
  });
  const [upazilaFilter, setUpazilaFilter] = useState<string>(() => {
    const savedDistrict = localStorage.getItem("blood_donor_search_district") || "";
    const savedUpazila = localStorage.getItem("blood_donor_search_upazila") || "";
    const districtData = bangladeshDistricts.find(d => d.name === savedDistrict);
    const exists = districtData?.upazilas.includes(savedUpazila) || false;
    if (!exists && savedUpazila) {
      localStorage.removeItem("blood_donor_search_upazila");
      return "";
    }
    return savedUpazila;
  });

  // Database lists
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal control
  const [isDonorFormOpen, setIsDonorFormOpen] = useState(false);
  const [isEmergencyFormOpen, setIsEmergencyFormOpen] = useState(false);

  // Floating Action Button (FAB) state
  const [fabExpanded, setFabExpanded] = useState(false);

  // Back to top button visibility
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Share overlay state
  const [shareData, setShareData] = useState<EmergencyRequest | null>(null);

  // PWA installation states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent browser mini-infobar from appearing automatically
      e.preventDefault();
      // Store event for triggering prompt manually
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // If already running in standalone mode (installed), don't show the install button
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setShowInstallBtn(false);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User installation choice outcome: ${outcome}`);
    setDeferredPrompt(null);
    setShowInstallBtn(false);
  };

  // Load database lists
  const loadData = async () => {
    setLoading(true);
    try {
      const dList = await getDonors();
      const rList = await getEmergencyRequests();
      setDonors(dList);
      setRequests(rList);
    } catch (error) {
      console.error("Error loading application lists:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Monitor scroll to show scroll to top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filter & sort donors
  const filteredDonors = donors.filter((donor) => {
    const matchBlood = !bloodFilter || donor.bloodGroup === bloodFilter;
    const matchDistrict = !districtFilter || donor.district === districtFilter;
    const matchUpazila = !upazilaFilter || donor.upazila === upazilaFilter;
    return matchBlood && matchDistrict && matchUpazila;
  });

  // Requirement: Sort Available donors first (and secondary sort by newest first)
  const sortedDonors = [...filteredDonors].sort((a, b) => {
    const avA = calculateAvailability(a.lastDonationDate).available;
    const avB = calculateAvailability(b.lastDonationDate).available;

    if (avA && !avB) return -1;
    if (!avA && avB) return 1;
    return b.createdAt - a.createdAt;
  });

  // Counts for Stats display
  const totalDonorsCount = donors.length;
  const availableDonorsCount = donors.filter(d => calculateAvailability(d.lastDonationDate).available).length;
  const activeRequestsCount = requests.length;

  // Handle Share copy
  const handleShareRequest = (req: EmergencyRequest) => {
    setShareData(req);
  };

  const copyShareText = () => {
    if (!shareData) return;
    const text = `🚨 জরুরি রক্ত প্রয়োজন 🚨\n\n🩸 রক্তের গ্রুপ: ${shareData.bloodGroup}\n👤 রোগী: ${shareData.patientName}\n🏥 হাসপাতাল: ${shareData.hospitalName}\n📍 জেলা: ${shareData.district}\n📞 যোগাযোগ: ${shareData.contactNumber}\n\n📝 বিস্তারিত: ${shareData.description}\n\n- Blood Donor BD অ্যাপের মাধ্যমে শেয়ারকৃত`;
    navigator.clipboard.writeText(text);
    alert("শেয়ার বার্তাটি সফলভাবে কপি করা হয়েছে!");
    setShareData(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors flex flex-col font-sans">
      
      {/* 1. Nav Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 transition-all shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <button 
            onClick={() => setActiveTab("home")} 
            className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none"
          >
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-red-500/20 group-hover:scale-105 transition-transform">
              <Heart fill="currentColor" size={22} className="animate-pulse" />
            </div>
            <div>
              <span className="block font-black text-xl text-red-600 dark:text-red-500 tracking-tight leading-none">
                ব্লাড ডোনার বিডি
              </span>
              <span className="block text-[10px] text-gray-400 font-bold tracking-wider uppercase mt-0.5">
                Blood Donor BD
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab("home")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === "home"
                  ? "bg-red-600 text-white shadow-md shadow-red-500/10"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              🔍 রক্তদাতা খুঁজুন
            </button>
            <button
              onClick={() => setActiveTab("emergencies")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all relative cursor-pointer ${
                activeTab === "emergencies"
                  ? "bg-red-600 text-white shadow-md shadow-red-500/10"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              🚨 জরুরি রক্তের আবেদনসমূহ
              {activeRequestsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 text-[9px] font-black text-white items-center justify-center">
                    {activeRequestsCount}
                  </span>
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-red-600 text-white shadow-md shadow-red-500/10"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              ⚙️ অ্যাডমিন প্যানেল
            </button>
          </nav>

          {/* Right Accessories (Theme, Hamburger) */}
          <div className="flex items-center gap-3">
            {showInstallBtn && (
              <button
                onClick={handleInstallApp}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs"
                title="অ্যাপটি মোবাইলে ইনস্টল করুন"
              >
                <Download size={14} className="animate-bounce" />
                <span className="hidden sm:inline">ইনস্টল করুন</span>
                <span className="sm:hidden">ইনস্টল</span>
              </button>
            )}

            <ThemeToggle />

            {/* Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 py-3 px-4 flex flex-col gap-2">
            {showInstallBtn && (
              <button
                onClick={() => {
                  handleInstallApp();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-black text-white bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 flex items-center gap-2 shadow-xs cursor-pointer animate-pulse"
              >
                <Download size={16} />
                <span>📱 অ্যাপ ইনস্টল করুন</span>
              </button>
            )}

            <button
              onClick={() => {
                setActiveTab("home");
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold ${
                activeTab === "home"
                  ? "bg-red-600 text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              🔍 রক্তদাতা খুঁজুন
            </button>
            <button
              onClick={() => {
                setActiveTab("emergencies");
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold flex justify-between items-center ${
                activeTab === "emergencies"
                  ? "bg-red-600 text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              <span>🚨 জরুরি রক্তের আবেদনসমূহ</span>
              {activeRequestsCount > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                  {activeRequestsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab("admin");
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold ${
                activeTab === "admin"
                  ? "bg-red-600 text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              ⚙️ অ্যাডমিন প্যানেল
            </button>
          </div>
        )}
      </header>

      {/* 2. Main Content View Area */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {activeTab === "home" ? (
          <div>
            {/* Hero Section */}
            <Hero
              bloodFilter={bloodFilter}
              setBloodFilter={setBloodFilter}
              districtFilter={districtFilter}
              setDistrictFilter={setDistrictFilter}
              upazilaFilter={upazilaFilter}
              setUpazilaFilter={setUpazilaFilter}
              onOpenDonorForm={() => setIsDonorFormOpen(true)}
              onOpenEmergencyForm={() => setIsEmergencyFormOpen(true)}
              totalDonorsCount={totalDonorsCount}
              availableDonorsCount={availableDonorsCount}
              activeRequestsCount={activeRequestsCount}
            />

            {/* Section: Donor Cards Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  🩸 রক্তদাতাদের তালিকা (Donor List)
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                  রক্তদানে প্রস্তুত দাতাদের অগ্রাধিকার দিয়ে সাজানো হয়েছে।
                </p>
              </div>

              {/* Reset filter helpers */}
              {(bloodFilter || districtFilter || upazilaFilter) && (
                <span className="text-xs bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-bold px-3 py-1.5 rounded-xl">
                  {sortedDonors.length} জন রক্তদাতা ফিল্টারকৃত
                </span>
              )}
            </div>

            {/* List Donors */}
            {loading ? (
              <div className="py-24 text-center">
                <div className="animate-spin text-red-600 mx-auto w-10 h-10 border-4 border-t-red-600 border-red-200 rounded-full mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">রক্তদাতাদের তথ্য লোড হচ্ছে...</p>
              </div>
            ) : sortedDonors.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-10 text-center shadow-xs border border-gray-100 dark:border-gray-800/80">
                <AlertCircle className="text-red-500 mx-auto mb-4" size={40} />
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">কোনো রক্তদাতা পাওয়া যায়নি!</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 max-w-md mx-auto">
                  আপনার নির্বাচিত রক্তের গ্রুপ বা জেলা/উপজেলায় এখনো কোনো রক্তদাতা নিবন্ধন করেননি। আপনি নিজেই রক্তদাতা হিসেবে নিবন্ধন করে শুরু করতে পারেন।
                </p>
                <button
                  onClick={() => setIsDonorFormOpen(true)}
                  className="mt-5 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all cursor-pointer text-sm shadow"
                >
                  🩸 রক্তদাতা হোন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedDonors.map((donor) => (
                  <DonorCard key={donor.id} donor={donor} />
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "emergencies" ? (
          <div>
            {/* Emergencies Page */}
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  🚨 জরুরি রক্তের আবেদনসমূহ (Emergency Requests)
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                  নিকটস্থ হাসপাতালে রোগীর জরুরি রক্তের গ্রুপ মিলিয়ে আজই রক্ত দিয়ে সহযোগিতা করুন।
                </p>
              </div>

              <button
                onClick={() => setIsEmergencyFormOpen(true)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all cursor-pointer shadow-md text-sm md:text-base"
              >
                🚨 নতুন রক্ত আবেদন করুন
              </button>
            </div>

            {loading ? (
              <div className="py-24 text-center">
                <div className="animate-spin text-red-600 mx-auto w-10 h-10 border-4 border-t-red-600 border-red-200 rounded-full mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">জরুরি আবেদনসমূহ লোড হচ্ছে...</p>
              </div>
            ) : requests.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-10 text-center shadow-xs border border-gray-100 dark:border-gray-800/80">
                <Heart className="text-green-500 mx-auto mb-4 animate-pulse" size={40} fill="currentColor" />
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">বর্তমানে কোনো জরুরি আবেদন নেই</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 max-w-md mx-auto">
                  সবাই সুস্থ ও নিরাপদে আছেন। কোনো রক্তের প্রয়োজন হলে আপনি আবেদন পোস্ট করতে পারেন।
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {requests.map((req) => (
                  <EmergencyCard 
                    key={req.id} 
                    request={req} 
                    onShare={handleShareRequest}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* Admin Panel View */}
            <AdminPanel onRefreshData={loadData} />
          </div>
        )}
      </main>

      {/* 3. Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 transition-colors py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-center">
          <div>
            <h3 className="font-extrabold text-red-600 dark:text-red-500 text-lg">ব্লাড ডোনার বিডি (Blood Donor BD)</h3>
            <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">রক্তদান একটি মানবিক কাজ। রক্ত দিয়ে জীবন বাঁচান।</p>
          </div>
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
            Developed with ❤️ for Blood Donation Community
          </p>
        </div>
      </footer>

      {/* 4. Floating Action Button (FAB) */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
        {fabExpanded && (
          <div className="flex flex-col gap-2 items-end">
            <button
              onClick={() => {
                setIsDonorFormOpen(true);
                setFabExpanded(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-xl shadow-lg transition-transform text-sm cursor-pointer"
            >
              🩸 রক্তদাতা নিবন্ধন
            </button>
            <button
              onClick={() => {
                setIsEmergencyFormOpen(true);
                setFabExpanded(false);
              }}
              className="bg-red-800 hover:bg-red-950 text-white font-bold py-2 px-4 rounded-xl shadow-lg transition-transform text-sm cursor-pointer"
            >
              🚨 রক্ত আবেদন করুন
            </button>
          </div>
        )}

        <button
          onClick={() => setFabExpanded(!fabExpanded)}
          className="w-14 h-14 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95 cursor-pointer focus:outline-none"
        >
          {fabExpanded ? <X size={24} /> : <Plus size={24} />}
        </button>
      </div>

      {/* 5. Back to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 left-6 z-30 w-10 h-10 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full flex items-center justify-center hover:bg-red-600 hover:text-white dark:hover:bg-red-600 transition-colors shadow-md cursor-pointer focus:outline-none"
          title="উপরে যান"
        >
          <ChevronUp size={20} />
        </button>
      )}

      {/* 6. Become a Donor Modal */}
      {isDonorFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <DonorForm
            onSuccess={() => {
              loadData();
              scrollToTop();
            }}
            onClose={() => setIsDonorFormOpen(false)}
          />
        </div>
      )}

      {/* 7. Emergency Request Modal */}
      {isEmergencyFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <EmergencyForm
            onSuccess={() => {
              loadData();
              setActiveTab("emergencies");
              scrollToTop();
            }}
            onClose={() => setIsEmergencyFormOpen(false)}
          />
        </div>
      )}

      {/* 8. Share Information Overlay Modal */}
      {shareData && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setShareData(null)}
              className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full"
            >
              <X size={20} />
            </button>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">আবেদনটি শেয়ার করুন</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              নিচের ফরম্যাট করা টেক্সটটি কপি করে ফেসবুক বা হোয়াটসঅ্যাপ মেসেঞ্জার এ পোস্ট করুন:
            </p>
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl text-left text-xs text-gray-700 dark:text-gray-300 font-mono mb-4 border border-gray-100 dark:border-gray-800 max-h-48 overflow-y-auto whitespace-pre-wrap">
              {`🚨 জরুরি রক্ত প্রয়োজন 🚨\n\n🩸 রক্তের গ্রুপ: ${shareData.bloodGroup}\n👤 রোগী: ${shareData.patientName}\n🏥 হাসপাতাল: ${shareData.hospitalName}\n📍 জেলা: ${shareData.district}\n📞 যোগাযোগ: ${shareData.contactNumber}\n\n📝 বিবরণ: ${shareData.description}`}
            </div>
            <button
              onClick={copyShareText}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm cursor-pointer"
            >
              কপি করুন (Copy Text)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
