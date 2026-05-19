import React from "react";
import { Briefcase, Users, CheckCircle, XCircle } from "lucide-react";

const stats = [
    {
        title: "Total Jobs",
        value: 12,
        icon: <Briefcase size={22} />,
        color: "bg-blue-100 text-blue-600",
    },
    {
        title: "Applicants",
        value: 245,
        icon: <Users size={22} />,
        color: "bg-purple-100 text-purple-600",
    },
    {
        title: "Shortlisted",
        value: 48,
        icon: <CheckCircle size={22} />,
        color: "bg-green-100 text-green-600",
    },
    {
        title: "Rejected",
        value: 32,
        icon: <XCircle size={22} />,
        color: "bg-red-100 text-red-600",
    },
];

const applicants = [
    { name: "Rahul Sharma", role: "Frontend Developer", status: "Shortlisted" },
    { name: "Anjali Mehta", role: "Backend Developer", status: "Pending" },
    { name: "Vikram Singh", role: "UI/UX Designer", status: "Rejected" },
];

const CompanyDashboard = () => {
    return (
        <div className="p-6 bg-gray-50 min-h-screen">

            {/* Heading */}
            <h1 className="text-2xl font-semibold text-gray-800 mb-6">
                Dashboard Overview
            </h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((item, index) => (
                    <div
                        key={index}
                        className="bg-white p-5 rounded-xl shadow-sm flex items-center justify-between hover:shadow-md transition"
                    >
                        <div>
                            <p className="text-gray-500 text-sm">{item.title}</p>
                            <h2 className="text-2xl font-bold mt-1">{item.value}</h2>
                        </div>
                        <div className={`p-3 rounded-lg ${item.color}`}>
                            {item.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Recent Activity */}
                <div className="bg-white p-5 rounded-xl shadow-sm lg:col-span-1">
                    <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                    <ul className="space-y-3 text-sm text-gray-600">
                        <li>📌 New job posted: React Developer</li>
                        <li>👤 5 new applicants received</li>
                        <li>✅ 2 candidates shortlisted</li>
                        <li>❌ 1 candidate rejected</li>
                    </ul>
                </div>

                {/* Applicants Table */}
                <div className="bg-white p-5 rounded-xl shadow-sm lg:col-span-2">
                    <h2 className="text-lg font-semibold mb-4">Recent Applicants</h2>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="text-gray-500 border-b">
                                    <th className="py-2">Name</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applicants.map((applicant, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className="py-3">{applicant.name}</td>
                                        <td>{applicant.role}</td>
                                        <td>
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${applicant.status === "Shortlisted"
                                                        ? "bg-green-100 text-green-600"
                                                        : applicant.status === "Rejected"
                                                            ? "bg-red-100 text-red-600"
                                                            : "bg-yellow-100 text-yellow-600"
                                                    }`}
                                            >
                                                {applicant.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyDashboard;