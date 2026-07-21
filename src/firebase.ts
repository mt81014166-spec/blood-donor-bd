import { initializeApp, getApp, getApps } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  Firestore
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import { Donor, EmergencyRequest } from "./types";

// Initialize Firebase App & Firestore
let db: Firestore | null = null;

try {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  db = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
  console.log("Firebase Firestore connected successfully!");
} catch (error) {
  console.error("Firebase initialization error:", error);
}

// ---------------------------------------------------------
// LOCAL STORAGE INITIALIZATION (FALLBACK IF OFFLINE)
// ---------------------------------------------------------
const initLocalStorage = () => {
  if (!localStorage.getItem("blood_donors_db_donors")) {
    localStorage.setItem("blood_donors_db_donors", JSON.stringify([]));
  }
  if (!localStorage.getItem("blood_donors_db_requests")) {
    localStorage.setItem("blood_donors_db_requests", JSON.stringify([]));
  }
};

function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 8000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Database operation timed out")), timeoutMs)
    )
  ]);
}

// 1. Add a Donor
export async function addDonor(donorData: Omit<Donor, "id" | "createdAt">): Promise<string> {
  const newDonor = {
    ...donorData,
    createdAt: Date.now()
  };

  if (db) {
    try {
      const docRef = await withTimeout(addDoc(collection(db, "donors"), newDonor));
      return docRef.id;
    } catch (error) {
      console.warn("Firestore save failed, falling back to local storage:", error);
    }
  }

  // Fallback / Standalone LocalStorage code
  initLocalStorage();
  const donorsList = JSON.parse(localStorage.getItem("blood_donors_db_donors") || "[]") as Donor[];
  const id = "donor-" + Math.random().toString(36).substr(2, 9);
  const donorObj: Donor = { ...newDonor, id };
  donorsList.push(donorObj);
  localStorage.setItem("blood_donors_db_donors", JSON.stringify(donorsList));
  return id;
}

// 2. Get all Donors
export async function getDonors(): Promise<Donor[]> {
  if (db) {
    try {
      const querySnapshot = await withTimeout(getDocs(query(collection(db, "donors"), orderBy("createdAt", "desc"))));
      const donors: Donor[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        donors.push({
          id: doc.id,
          name: data.name,
          bloodGroup: data.bloodGroup,
          mobileNumber: data.mobileNumber,
          whatsAppNumber: data.whatsAppNumber,
          district: data.district,
          upazila: data.upazila,
          lastDonationDate: data.lastDonationDate,
          createdAt: data.createdAt || Date.now()
        });
      });
      return donors;
    } catch (error) {
      console.warn("Firestore read failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  const localDonors = JSON.parse(localStorage.getItem("blood_donors_db_donors") || "[]") as Donor[];
  return localDonors.sort((a, b) => b.createdAt - a.createdAt);
}

// 3. Update a Donor
export async function updateDonor(id: string, donorData: Partial<Donor>): Promise<void> {
  if (db && !id.startsWith("donor-")) {
    try {
      const docRef = doc(db, "donors", id);
      await withTimeout(updateDoc(docRef, donorData));
      return;
    } catch (error) {
      console.warn("Firestore update failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  let localDonors = JSON.parse(localStorage.getItem("blood_donors_db_donors") || "[]") as Donor[];
  localDonors = localDonors.map((item) => {
    if (item.id === id) {
      return { ...item, ...donorData };
    }
    return item;
  });
  localStorage.setItem("blood_donors_db_donors", JSON.stringify(localDonors));
}

// 4. Delete a Donor
export async function deleteDonor(id: string): Promise<void> {
  if (db && !id.startsWith("donor-")) {
    try {
      await withTimeout(deleteDoc(doc(db, "donors", id)));
      return;
    } catch (error) {
      console.warn("Firestore delete failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  let localDonors = JSON.parse(localStorage.getItem("blood_donors_db_donors") || "[]") as Donor[];
  localDonors = localDonors.filter((item) => item.id !== id);
  localStorage.setItem("blood_donors_db_donors", JSON.stringify(localDonors));
}

// 5. Add Emergency Request
export async function addEmergencyRequest(requestData: Omit<EmergencyRequest, "id" | "createdAt">): Promise<string> {
  const newRequest = {
    ...requestData,
    createdAt: Date.now()
  };

  if (db) {
    try {
      const docRef = await withTimeout(addDoc(collection(db, "emergency_requests"), newRequest));
      return docRef.id;
    } catch (error) {
      console.warn("Firestore save failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  const requestsList = JSON.parse(localStorage.getItem("blood_donors_db_requests") || "[]") as EmergencyRequest[];
  const id = "req-" + Math.random().toString(36).substr(2, 9);
  const reqObj: EmergencyRequest = { ...newRequest, id };
  requestsList.push(reqObj);
  localStorage.setItem("blood_donors_db_requests", JSON.stringify(requestsList));
  return id;
}

// 6. Get all Emergency Requests
export async function getEmergencyRequests(): Promise<EmergencyRequest[]> {
  if (db) {
    try {
      const querySnapshot = await withTimeout(getDocs(query(collection(db, "emergency_requests"), orderBy("createdAt", "desc"))));
      const requests: EmergencyRequest[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        requests.push({
          id: doc.id,
          patientName: data.patientName,
          bloodGroup: data.bloodGroup,
          hospitalName: data.hospitalName,
          district: data.district,
          contactNumber: data.contactNumber,
          description: data.description,
          createdAt: data.createdAt || Date.now()
        });
      });
      return requests;
    } catch (error) {
      console.warn("Firestore read failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  const localRequests = JSON.parse(localStorage.getItem("blood_donors_db_requests") || "[]") as EmergencyRequest[];
  return localRequests.sort((a, b) => b.createdAt - a.createdAt);
}

// 7. Delete Emergency Request
export async function deleteEmergencyRequest(id: string): Promise<void> {
  if (db && !id.startsWith("req-")) {
    try {
      await withTimeout(deleteDoc(doc(db, "emergency_requests", id)));
      return;
    } catch (error) {
      console.warn("Firestore delete failed, falling back to local storage:", error);
    }
  }

  // LocalStorage Fallback
  initLocalStorage();
  let localRequests = JSON.parse(localStorage.getItem("blood_donors_db_requests") || "[]") as EmergencyRequest[];
  localRequests = localRequests.filter((item) => item.id !== id);
  localStorage.setItem("blood_donors_db_requests", JSON.stringify(localRequests));
}
