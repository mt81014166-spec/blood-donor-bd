export interface Donor {
  id: string;
  name: string;
  bloodGroup: string;
  mobileNumber: string;
  whatsAppNumber: string;
  district: string;
  upazila: string;
  lastDonationDate: string; // YYYY-MM-DD format
  createdAt: number;
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  hospitalName: string;
  district: string;
  contactNumber: string;
  description: string;
  createdAt: number;
}
