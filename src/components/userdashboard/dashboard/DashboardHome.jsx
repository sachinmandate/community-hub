const DashboardHome = () => {
  return (
    <div className="space-y-8">

      {/* Page Title */}
      <div>
        <h2 className="text-3xl font-bold text-slate-800">
          Dashboard Overview
        </h2>
        <p className="text-slate-500 mt-1">
          Quick summary of your account activity.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm text-slate-500 mb-2">Total Courses</h3>
          <p className="text-3xl font-bold text-indigo-600">12</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm text-slate-500 mb-2">Completed Lessons</h3>
          <p className="text-3xl font-bold text-green-600">87</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm text-slate-500 mb-2">Upcoming Exams</h3>
          <p className="text-3xl font-bold text-red-600">3</p>
        </div>

      </div>

      {/* Activity Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold mb-4 text-slate-800">
          Recent Activity
        </h3>

        <ul className="space-y-3 text-slate-600 text-sm">
          <li>• Completed "Indian Polity - Chapter 5"</li>
          <li>• Updated profile information</li>
          <li>• Attempted Mock Test #4</li>
        </ul>
      </div>

    </div>
  );
};

export default DashboardHome;