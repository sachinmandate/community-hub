const Settings = () => {
    return (
        <div className="space-y-8">

            <div>
                <h2 className="text-3xl font-bold text-slate-800">
                    Account Settings
                </h2>
                <p className="text-slate-500 mt-1">
                    Update your preferences and account security.
                </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-6">

                {/* Change Password */}
                <div>
                    <h3 className="font-semibold text-slate-700 mb-2">
                        Change Password
                    </h3>
                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition">
                        Update Password
                    </button>
                </div>

                {/* Notifications */}
                <div>
                    <h3 className="font-semibold text-slate-700 mb-2">
                        Notifications
                    </h3>

                    <div className="flex items-center gap-3">
                        <input type="checkbox" className="accent-indigo-600" defaultChecked />
                        <span className="text-slate-600 text-sm">
                            Email Notifications
                        </span>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                        <input type="checkbox" className="accent-indigo-600" />
                        <span className="text-slate-600 text-sm">
                            SMS Alerts
                        </span>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="border-t pt-6">
                    <h3 className="font-semibold text-red-600 mb-2">
                        Danger Zone
                    </h3>
                    <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition">
                        Delete Account
                    </button>
                </div>

            </div>

        </div>
    );
};

export default Settings;