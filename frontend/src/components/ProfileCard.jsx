import React from 'react';

const ProfileCard = ({ userData }) => {
  // Fallback state if data hasn't loaded yet
  if (!userData) return <div className="text-center p-4">Loading profile...</div>;

  const { id, first_name, last_name, email, phone_number, role, profile } = userData;

  // Extract initials dynamically
  const initials = `${first_name?.[0] || ''}${last_name?.[0] || ''}`.toUpperCase();

  // Helper check for safe string matching
  const isTeacher = role?.toUpperCase() === 'TEACHER';
  const isStudent = role?.toUpperCase() === 'STUDENT';

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 my-8 font-sans">
      {/* Dynamic Header Badge */}
      <div className="h-24 bg-linear-to-r from-indigo-600 to-purple-600 flex items-end justify-end p-4">
        <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-semibold tracking-wider uppercase rounded-full border border-white/10">
          ID: #{id}
        </span>
      </div>

      <div className="px-6 py-6 relative">
        {/* Dynamic Initials Avatar */}
        <div className="absolute -top-12 left-6 w-20 h-20 bg-linear-to-tr from-indigo-500 to-purple-500 rounded-xl border-4 border-white shadow-md flex items-center justify-center text-white text-2xl font-bold uppercase tracking-wider">
          {initials || '??'}
        </div>

        {/* Dynamic Name & Role */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">
            {first_name} {last_name}
          </h2>
          <p className="text-sm font-medium text-indigo-600 uppercase tracking-widest mt-0.5">
            {role || 'N/A'}
          </p>
        </div>

        <hr className="my-5 border-gray-100" />

        {/* Core Fields List */}
        <div className="space-y-4">
          {/* Email */}
          <div className="flex items-center space-x-3 text-gray-600">
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <div className="truncate">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Email Address</p>
              <a href={`mailto:${email}`} className="text-sm text-gray-700 hover:text-indigo-600 transition font-medium">
                {email}
              </a>
            </div>
          </div>

          {/* Phone Number */}
          <div className="flex items-center space-x-3 text-gray-600">
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Phone Number</p>
              <p className="text-sm text-gray-700 font-medium tracking-wide">{phone_number || 'N/A'}</p>
            </div>
          </div>

          {/* --- ROLE DEPENDENT METADATA FIELDS --- */}
          {profile && (
            <>
              {/* Common field for both profiles */}
              {profile.department_name && (
                <div className="flex items-center space-x-3 text-gray-600">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Department</p>
                    <p className="text-sm text-gray-700 font-medium">{profile.department_name}</p>
                  </div>
                </div>
              )}

              {/* STUDENT ONLY FIELDS */}
              {isStudent && (
                <>
                  {profile.roll_number && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 014 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Roll Number</p>
                        <p className="text-sm text-gray-700 font-medium tracking-mono">{profile.roll_number}</p>
                      </div>
                    </div>
                  )}

                  {profile.semester && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Semester</p>
                        <p className="text-sm text-gray-700 font-medium">Semester {profile.semester}</p>
                      </div>
                    </div>
                  )}

                  {profile.faculty_name && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Faculty</p>
                        <p className="text-sm text-gray-700 font-medium">{profile.faculty_name}</p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* TEACHER ONLY FIELDS */}
              {isTeacher && (
                <>
                  {profile.employee_id && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 014 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Employee ID</p>
                        <p className="text-sm text-gray-700 font-medium tracking-mono">{profile.employee_id}</p>
                      </div>
                    </div>
                  )}

                  {profile.designation && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Designation</p>
                        <p className="text-sm text-gray-700 font-medium">{profile.designation}</p>
                      </div>
                    </div>
                  )}

                  {profile.joining_date && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Joining Date</p>
                        <p className="text-sm text-gray-700 font-medium">{profile.joining_date}</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;