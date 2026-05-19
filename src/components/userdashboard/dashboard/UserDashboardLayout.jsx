import { Outlet } from "react-router-dom";
import UserSidebar from "../user/UserSidebar";
import UserNavbar from "../user/UserNavbar";
import ProfileModal from "../user/ProfileModal";
import { useEffect, useState } from "react";


const UserDashboardLayout = () => {

    const [showProfileModal, setShowProfileModal] = useState(false);

    useEffect(() => {
        const isProfileCompleted = localStorage.getItem("profile_completed");

        if (!isProfileCompleted) {
            setShowProfileModal(true);
        }
    }, []);

    return (
        <>
            {showProfileModal && (
                <ProfileModal onClose={() => setShowProfileModal(false)} />
            )}
            <div className="flex bg-slate-100 min-h-screen">

                {/* Sidebar */}
                <UserSidebar />

                {/* Main Section */}
                <div className="flex-1 flex flex-col">

                    {/* Top Navbar */}
                    <UserNavbar />

                    {/* Page Content */}
                    <main className="flex-1 p-8">
                        <Outlet />
                    </main>

                </div>
            </div>
        </>
    );
};

export default UserDashboardLayout;