// import { useState } from "react";
// import { STATUS_COLORS } from "../constants/courseConstants";
// import { useNavigate } from "react-router-dom";
// import CourseContentForm from "./ContentForm";

// export default function CourseCard({ course, onEdit, onDelete, onSubmitContent, role = "student", loading }) {
//   const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
//   const navigate = useNavigate();

//   const [isFormOpen, setIsFormOpen] = useState(false);

//   const isTeacher = role === "teacher";

//   const handleAction = () => {
//     if (isTeacher) {
//       // Instead of navigating, open the inline form modal
//       setIsFormOpen(true);
//     } else {
//       // Students go to the standard course viewing page
//       navigate(`/courses/${course.id}`);
//     }
//   };

//   const viewContent = () => {
//     navigate(`/courses/${course.id}`);
//   }

//   const handleSubmit = async (formData) => {
//     // If you pass an upload handler from the parent, trigger it here
//     if (onSubmitContent) {
//       await onSubmitContent(course.id, formData);
//     }
//     // Close the form modal after successful submission
//     setIsFormOpen(false);
//   };



//   return (
//     <>
//       <div className="group bg-white border border-gray-200 rounded-2xl p-5
//         hover:shadow-lg hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between min-h-55"
//       >
//         <div className="flex flex-col gap-3">
//           {/* Top: Title + Description */}
//           <div className="flex items-start justify-between gap-3">
//             <div className="flex-1 min-w-0">
//               <h3 className="font-semibold text-gray-900 text-base leading-snug truncate group-hover:text-indigo-600 transition-colors">
//                 {course.title}
//               </h3>
//               <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">
//                 {course.description || "No description provided."}
//               </p>
//             </div>

//             <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${badge}`}>
//               {course.content_type || "General"}
//             </span>
//           </div>
//         </div>

//         {/* Bottom Action Area */}
//         <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">

//           {isTeacher && (
//             <div className="flex gap-2 justify-end mb-1">
//               <button
//                 onClick={() => onEdit?.(course)}
//                 className="text-xs font-medium text-gray-600 hover:text-indigo-600 px-2 py-1 rounded transition hover:bg-gray-50"
//               >
//                 Edit
//               </button>
//               <button
//                 onClick={() => onDelete?.(course)}
//                 className="text-xs font-medium text-red-500 hover:text-red-700 px-2 py-1 rounded transition hover:bg-red-50"
//               >
//                 Delete
//               </button>
//             </div>
//           )}

//           <button
//             onClick={handleAction}
//             className="flex-1 text-xs font-semibold text-gray-600 hover:text-indigo-600
//               py-2 rounded-lg hover:bg-indigo-50 transition border border-transparent hover:border-indigo-100"
//           >
//             {isTeacher ? "Upload Content" : "Explore"}
//           </button>

//           {isTeacher && (
//             <div className="flex gap-2 justify-end mb-1">
//               <button
//                 onClick={viewContent} 
//                 className="text-xs font-medium text-gray-600 hover:text-indigo-600 px-2 py-1 rounded transition hover:bg-gray-50"
//               >
//                 view content
//               </button>

//             </div>
//           )}


//         </div>
//       </div>

//       {/* Modal / Overlay for the Content Form */}
//       {isTeacher && isFormOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
//           <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-8">
//             {/* Close Button on Top Right of Modal */}
//             <button
//               onClick={() => setIsFormOpen(false)}
//               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold z-10 p-2"
//             >
//               &times;
//             </button>

//             <CourseContentForm
//               onSubmit={handleSubmit}
//               onCancel={() => setIsFormOpen(false)}
//               loading={loading}
//             />
//           </div>
//         </div>
//       )}
//     </>
//   );
// }





import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import CourseContentForm from "./ContentForm";

export default function CourseCard({ course, onEdit, onDelete, onSubmitContent, role = "student", loading }) {
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isTeacher = role === "teacher";

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAction = () => {
    if (isTeacher) {
      setIsFormOpen(true);
    } else {
      navigate(`/courses/${course.id}`);
    }
  };

  const viewContent = () => {
    navigate(`/courses/${course.id}`);
  };

  const handleSubmit = async (formData) => {
    if (onSubmitContent) {
      await onSubmitContent(course.id, formData);
    }
    setIsFormOpen(false);
  };

  return (
    <>
      <div className="group bg-white border border-gray-200 rounded-2xl p-5
        hover:shadow-lg hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between min-h-60 relative"
      >
        <div className="flex flex-col gap-3">
          {/* Top: Title + Description & Options Menu */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-base leading-snug truncate group-hover:text-indigo-600 transition-colors">
                {course.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                {course.description || "No description provided."}
              </p>
            </div>

            {/* Three-Dot Dropdown Menu for Teachers */}
            {isTeacher && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition focus:outline-none"
                  aria-label="Course options"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>

                {/* Dropdown Options */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-28 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-10 origin-top-right">
                    <button
                      onClick={() => {
                        onEdit?.(course);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        onDelete?.(course);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition border-t border-gray-50"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Centered Action Area */}
        <div className="flex flex-col gap-2 pt-4 border-t border-gray-100 mt-4">
          <button
            onClick={handleAction}
            className="w-full text-center text-xs font-semibold text-gray-600 hover:text-indigo-600
              py-2 rounded-lg hover:bg-indigo-50 transition border border-transparent hover:border-indigo-100"
          >
            {isTeacher ? "Upload Content" : "Explore"}
          </button>

          {isTeacher && (
            <button
              onClick={viewContent}
              className="w-full text-center text-xs font-medium text-gray-500 hover:text-indigo-600 
                py-1.5 rounded transition hover:bg-gray-50"
            >
              View Content
            </button>
          )}
        </div>
      </div>

      {/* Modal / Overlay for the Content Form */}
      {isTeacher && isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-8">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold z-10 p-2"
            >
              &times;
            </button>

            <CourseContentForm
              onSubmit={handleSubmit}
              onCancel={() => setIsFormOpen(false)}
              loading={loading}
            />
          </div>
        </div>
      )}
    </>
  );
}