import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { fetchProfile } from "../api/profile"; 

export default function Dashboard({ userData }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getProfileData = async () => {
      try {
        setLoading(true);
        const data = await fetchProfile();
        setProfile(data); 
      } catch (err) {
        setError(err.message || "Failed to load profile details.");
      } finally {
        setLoading(false);
      }
    };

    getProfileData();
  }, []); 

  const first_name = profile?.first_name || userData?.first_name || "User";

  if (loading && !profile) {
    return (
      <div>
        <Navbar />
        <div className="p-6 text-center text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        <p className="text-gray-700">
          Welcome, <span className="font-semibold capitalize">{first_name}</span>! lets explore the content .
        </p>
      </div>
    </div>
  );
}