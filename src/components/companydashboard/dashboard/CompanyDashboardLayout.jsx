import { Outlet } from "react-router-dom";
import CompanySidebar from "../company/CompanySidebar";
import CompanyNavbar from "../company/CompanyNavbar";

const CompanyDashboardLayout = () => {
    return (
        <div className="flex h-screen overflow-hidden bg-slate-100">

            {/* Sidebar (Fixed) */}
            <div className="h-screen">
                <CompanySidebar />
            </div>

            {/* Main Section */}
            <div className="flex-1 flex flex-col h-screen">

                {/* Navbar (Fixed) */}
                <div className="flex-shrink-0">
                    <CompanyNavbar />
                </div>

                {/* Scrollable Content ONLY */}
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>

            </div>
        </div>
    );
};

export default CompanyDashboardLayout;