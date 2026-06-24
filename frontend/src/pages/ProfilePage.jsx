import React, { useState, useEffect } from "react";
import { fetchProfile } from "../api/profile"; 
import ProfileCard from "../components/ProfileCard"; 

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getProfileData = async () => {
      try {
        setLoading(true);
        const data = await fetchProfile();
        console.log("Profile Data Successfully Fetched:", data);
        setProfile(data); // <-- Save the object into your state
      } catch (err) {
        setError(err.message || "Failed to load profile details.");
      } finally {
        setLoading(false);
      }
    };

    getProfileData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-gray-600 animate-pulse text-lg font-medium">Loading your profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 shadow-xs max-w-md text-center">
          <p className="font-semibold">Something went wrong</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Pass the state object 'profile' into the 'userData' prop.
        Your ProfileCard will destructure this automatically! 
      */}
      <ProfileCard userData={profile} />
    </div>
  );
};

export default ProfilePage;