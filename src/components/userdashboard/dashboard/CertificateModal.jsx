import React, { useEffect, useState } from "react";
import {
    Award,
    Download,
    ShieldCheck,
    ArrowLeft,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { makeRequest } from "../../../axios";

const CertificateModal = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [certificate, setCertificate] = useState(null);
    const [loading, setLoading] = useState(true);

    // ============================
    // 📄 FETCH CERTIFICATE
    // ============================
    const fetchCertificate = async () => {
        try {
            setLoading(true);

            const res = await makeRequest.get(
                `/certificates/${id}`
            );

            if (res.data.status === "SUCCESS") {
                setCertificate(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCertificate();
    }, [id]);

    // ============================
    // ⏳ LOADING
    // ============================
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-5 text-gray-600 font-medium text-lg">
                        Loading Certificate...
                    </p>
                </div>
            </div>
        );
    }

    // ============================
    // ❌ NO CERTIFICATE
    // ============================
    if (!certificate) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="bg-white p-10 rounded-2xl shadow text-center">
                    <h2 className="text-2xl font-bold text-red-500">
                        Certificate Not Found
                    </h2>

                    <button
                        onClick={() => navigate(-1)}
                        className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50 to-purple-100 p-3 sm:p-6 md:p-10">

            {/* Top Bar */}
            <div className="max-w-6xl mx-auto mb-5 flex justify-between items-center">

                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 bg-white shadow px-4 py-2 rounded-xl hover:bg-gray-100 transition"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                {certificate.certificateUrl && (
                    <a
                        href={`https://chintan.live${certificate.certificateUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg transition"
                    >
                        <Download size={20} />
                        Download PDF
                    </a>
                )}
            </div>

            {/* Certificate Container */}
            <div className="max-w-6xl mx-auto bg-white border-[6px] sm:border-[10px] md:border-[16px] border-indigo-100 rounded-[20px] sm:rounded-[30px] shadow-2xl overflow-hidden relative">

                {/* Decorative Blur */}
                <div className="absolute top-0 left-0 w-40 h-40 bg-indigo-200 rounded-full blur-3xl opacity-30"></div>

                <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-200 rounded-full blur-3xl opacity-30"></div>

                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 px-5 sm:px-10 py-6 text-white relative overflow-hidden">

                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 sm:p-4 rounded-full">
                            <Award size={40} />
                        </div>

                        <div>
                            <h1 className="text-2xl sm:text-4xl font-bold">
                                Course Certificate
                            </h1>

                            <p className="text-white/80 mt-1 text-sm sm:text-base">
                                Achievement & Completion Record
                            </p>
                        </div>
                    </div>
                </div>

                {/* Certificate Body */}
                <div className="relative z-10 p-5 sm:p-10 md:p-16 text-center">

                    {/* Award */}
                    <div className="flex justify-center mb-6">
                        <div className="bg-indigo-100 p-4 sm:p-5 rounded-full shadow-inner">
                            <Award
                                size={55}
                                className="text-indigo-700"
                            />
                        </div>
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-wide text-gray-800 leading-tight">
                        CERTIFICATE
                    </h1>

                    <p className="uppercase tracking-[4px] sm:tracking-[8px] text-gray-500 mt-3 text-xs sm:text-sm">
                        Of Completion
                    </p>

                    <div className="w-24 sm:w-40 h-1 bg-gradient-to-r from-indigo-500 to-pink-500 mx-auto my-6 sm:my-10 rounded-full"></div>

                    {/* User */}
                    <p className="text-gray-500 text-sm sm:text-lg">
                        This certificate is proudly presented to
                    </p>

                    <h2 className="text-3xl sm:text-6xl font-bold text-indigo-700 mt-4 break-words">
                        {certificate.userName}
                    </h2>

                    {/* Course */}
                    <p className="mt-8 text-gray-600 text-sm sm:text-xl">
                        For successfully completing the course
                    </p>

                    <h3 className="text-2xl sm:text-5xl font-bold text-purple-700 mt-4 break-words">
                        {certificate.courseName}
                    </h3>

                    {/* Info Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">

                        {/* Certificate ID */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                            <p className="text-sm text-gray-500 font-medium">
                                Certificate ID
                            </p>

                            <p className="text-2xl font-bold text-gray-800 mt-2">
                                #{certificate.certificateId}
                            </p>
                        </div>

                        {/* Date */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                            <p className="text-sm text-gray-500 font-medium">
                                Issued Date
                            </p>

                            <p className="text-xl font-bold text-gray-800 mt-2">
                                {new Date(
                                    certificate.issuedAt
                                ).toLocaleDateString()}
                            </p>
                        </div>

                        {/* Type */}
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                            <p className="text-sm text-gray-500 font-medium">
                                Certificate Type
                            </p>

                            <p className="text-lg font-bold text-gray-800 mt-2 break-words">
                                {certificate.type?.replaceAll(
                                    "_",
                                    " "
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Verification */}
                    <div className="mt-12 flex justify-center">
                        {certificate.verified ? (
                            <div className="flex items-center gap-3 bg-green-100 text-green-700 px-6 py-3 rounded-full font-semibold shadow">
                                <ShieldCheck size={22} />
                                Verified Certificate
                            </div>
                        ) : (
                            <div className="bg-yellow-100 text-yellow-700 px-6 py-3 rounded-full font-semibold shadow">
                                Pending Verification
                            </div>
                        )}
                    </div>

                    {/* Signatures */}
                    <div className="mt-16 sm:mt-24 flex justify-between gap-6 items-end">

                        <div className="flex-1 text-left">
                            <div className="border-t-2 border-gray-400 w-full max-w-[200px]"></div>

                            <p className="mt-2 text-xs sm:text-sm text-gray-500">
                                Course Instructor
                            </p>
                        </div>

                        <div className="flex-1 text-right">
                            <div className="border-t-2 border-gray-400 w-full max-w-[200px] ml-auto"></div>

                            <p className="mt-2 text-xs sm:text-sm text-gray-500">
                                Authorized Signature
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CertificateModal;