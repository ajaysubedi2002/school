import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import { CourseToolbarProvider } from "../context/CourseToolbarContext";

export default function Layout() {
  return (
    <CourseToolbarProvider>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </CourseToolbarProvider>
  );
}