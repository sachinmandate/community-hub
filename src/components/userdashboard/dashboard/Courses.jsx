import React, { useEffect, useState, useRef } from "react";
import { makeRequest } from "../../../axios";
import YouTube from "react-youtube";
import { useNavigate } from "react-router-dom";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");

  // 🔥 Course Player State
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);

  const navigate = useNavigate();

  const [generatingCertificate, setGeneratingCertificate] =
    useState(false);

  const handleGenerateCertificate = async () => {
    try {
      setGeneratingCertificate(true);

      const certRes = await makeRequest.get(
        `/certificates/${selectedCourse.id}`
      );

      if (certRes.data.status === "SUCCESS") {

        // store certificate data
        localStorage.setItem(
          "certificateData",
          JSON.stringify(certRes.data.data)
        );

        // navigate to certificate page
        navigate(
          `/user/dashboard/certificate/${selectedCourse.id}`
        );
      }

    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingCertificate(false);
    }
  };

  const [certificateUrl, setCertificateUrl] = useState(null);

  const intervalRef = useRef(null);

  const playerRef = useRef(null);
  const watchIntervalRef = useRef(null);

  const handlePlayerReady = (event) => {
    playerRef.current = event.target;
    setPlayerReady(true);
  };

  // ============================
  // 📦 FETCH COURSES
  // ============================
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await makeRequest.get(
        `/courses?page=${page}&size=10&search=${search}`
      );
      if (res.data.status === "SUCCESS") {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [page, search]);

  // ============================
  // 🎯 ENROLL
  // ============================
  const handleEnroll = async (courseId) => {
    try {
      const res = await makeRequest.post(`/lms/enroll/${courseId}`);
      if (res.data.status === "SUCCESS") {
        setCourses((prev) =>
          prev.map((c) =>
            c.id === courseId ? { ...c, enrolled: true } : c
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ============================
  // 🎬 OPEN COURSE
  // ============================
  const openCourse = async (course) => {
    setSelectedCourse(course);
    try {
      const [videosRes, materialsRes, progressRes] = await Promise.all([
        makeRequest.get(`/courses/${course.id}/videos`),
        makeRequest.get(`/courses/${course.id}/materials`),
        makeRequest.get(`/lms/progress/${course.id}`),
      ]);

      let vids = [];
      if (videosRes.data.status === "SUCCESS") {
        vids = videosRes.data.data || [];
        setVideos(vids);
        setSelectedVideo(vids[0] || null);
      }

      if (materialsRes.data.status === "SUCCESS") {
        setMaterials(materialsRes.data.data || []);
      }

      if (progressRes.data.status === "SUCCESS") {
        const courseProgress = progressRes.data.data;

        setIsCompleted(
          courseProgress.canGenerateCertificate
        );

        if (courseProgress.canGenerateCertificate) {
          const certRes = await makeRequest.get(
            `/certificates/${course.id}`
          );

          if (certRes.data.status === "SUCCESS") {
            setCertificateUrl(
              certRes.data.certificateUrl
            );
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const goBack = () => {
    setSelectedCourse(null);
    setVideos([]);
    setMaterials([]);
    setSelectedVideo(null);
    setProgressMap({});
    setIsCompleted(false);
    setCertificateUrl(null);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (watchIntervalRef.current) {
      clearInterval(watchIntervalRef.current);
    }
  };

  // ============================
  // 🎥 YOUTUBE HELPER
  // ============================
  const getYoutubeId = (url) => {
    if (!url) return "";

    // youtu.be format
    if (url.includes("youtu.be")) {
      return url.split("youtu.be/")[1].split("?")[0];
    }

    // watch?v= format
    if (url.includes("watch?v=")) {
      return url.split("v=")[1].split("&")[0];
    }

    // embed format
    if (url.includes("embed/")) {
      return url.split("embed/")[1].split("?")[0];
    }

    return "";
  };

  // ============================
  // ⏱️ PROGRESS TRACKING (every 5s)
  // ⚠️ iframe limitation → simulate progress
  // ============================
  useEffect(() => {
    if (!selectedVideo || !playerReady) return;
    // clear previous interval
    if (watchIntervalRef.current) {
      clearInterval(watchIntervalRef.current);
    }

    watchIntervalRef.current = setInterval(async () => {
      try {
        const player = playerRef.current;

        // current watched seconds
        const currentTime = player.getCurrentTime();

        // total duration seconds
        const duration = player.getDuration();

        if (!duration) return;

        // calculate real progress %
        const progress = Math.min(
          Math.floor((currentTime / duration) * 100),
          100
        );

        const completed = progress >= 90;

        // existing saved progress
        const existing =
          progressMap[selectedVideo.id]?.watchPercentage || 0;

        // only update every 5%
        if (progress - existing < 5) return;

        // update backend
        const res = await makeRequest.post(
          "/lms/video/progress",
          {
            videoId: selectedVideo.id,
            watchPercent: progress,
            completed,
          }
        );

        if (res.data.status === "SUCCESS") {
          setProgressMap((prev) => ({
            ...prev,
            [selectedVideo.id]: {
              videoId: selectedVideo.id,
              watchPercentage: progress,
              completed,
            },
          }));
        }

        // refresh course progress
        const progressRes = await makeRequest.get(
          `/lms/progress/${selectedCourse.id}`
        );

        if (progressRes.data.status === "SUCCESS") {
          const courseProgress = progressRes.data.data;

          setIsCompleted(
            courseProgress.canGenerateCertificate
          );

          // auto fetch certificate
          if (
            courseProgress.canGenerateCertificate
          ) {
            const certRes = await makeRequest.get(
              `/certificates/${selectedCourse.id}`
            );

            if (
              certRes.data.status === "SUCCESS"
            ) {
              setCertificateUrl(
                certRes.data.certificateUrl
              );
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    }, 30000); // every 30 sec

    return () => {
      if (watchIntervalRef.current) {
        clearInterval(watchIntervalRef.current);
      }
    };
  }, [selectedVideo, selectedCourse, playerReady]);
  // ============================
  // 🎬 COURSE PLAYER SCREEN
  // ============================
  if (selectedCourse) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <button
          onClick={goBack}
          className="bg-white shadow px-4 py-2 rounded"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold">
          {selectedCourse.title}
        </h2>

        {/* 🎥 Player */}
        {selectedVideo && (
          (() => {
            const videoId = getYoutubeId(selectedVideo.youtubeUrl);

            return videoId ? (
              <div className="w-full h-[420px] rounded-xl overflow-hidden shadow">
                <YouTube
                  videoId={videoId}
                  opts={{
                    width: "100%",
                    height: "420",
                    playerVars: {
                      autoplay: 0,
                    },
                  }}
                  onReady={handlePlayerReady}
                />
              </div>
            ) : (
              <p className="text-red-500">Invalid video URL</p>
            );
          })()
        )}

        <div className="grid grid-cols-3 gap-6">
          {/* 🎬 Videos */}
          <div className="col-span-2 bg-white p-4 rounded-xl shadow">
            <h3 className="font-semibold mb-4">Course Videos</h3>

            {videos.map((v) => {
              const progress = progressMap[v.id]?.watchPercentage || 0;

              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedVideo(v)}
                  className="p-3 border rounded mb-3 cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex justify-between text-sm">
                    <span>{v.title}</span>
                    <span>{Math.floor(progress)}%</span>
                  </div>

                  <div className="w-full bg-gray-200 h-2 mt-2 rounded">
                    <div
                      className="bg-indigo-600 h-2 rounded"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 📄 Materials + Certificate */}
          <div className="bg-white p-4 rounded-xl shadow">
            <h3 className="font-semibold mb-3">Materials</h3>

            {materials.map((m) => (
              <a
                key={m.id}
                href={m.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="block p-2 border rounded mb-2 hover:bg-gray-100 text-sm"
              >
                {m.title} ({m.type})
              </a>
            ))}

            {/* 🎓 Certificate */}
            <div className="mt-6">
              <h3 className="font-semibold mb-2">
                Certificate
              </h3>

              {(progressMap[selectedVideo?.id]
                ?.watchPercentage || 0) >= 90 ? (

                <button
                  onClick={handleGenerateCertificate}
                  disabled={generatingCertificate}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold"
                >
                  {generatingCertificate
                    ? "Generating..."
                    : "🎓 Generate Certificate"}
                </button>

              ) : (
                <div className="bg-gray-300 text-center py-2 rounded text-sm">
                  🔒 Complete video (≥90%) to unlock
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    );
  }

  // ============================
  // 📦 COURSE LIST UI (RICH)
  // ============================
  const isValidImage = (url) =>
    url && /\.(jpg|jpeg|png|webp)$/i.test(url);

  const getDefaultImage = (title) => {
    if (title?.toLowerCase().includes("java"))
      return "https://images.unsplash.com/photo-1515879218367-8466d910aaa4";
    return "https://images.unsplash.com/photo-1522202176988-66273c2fd55f";
  };


  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Explore Courses 🚀</h1>

        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border px-4 py-2 rounded-lg w-80"
        />
      </div>

      {loading ? (
        <p className="text-center py-20">Loading...</p>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {courses.map((course) => {
            const image = isValidImage(course.thumbnailUrl)
              ? course.thumbnailUrl
              : getDefaultImage(course.title);

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl shadow hover:shadow-xl transition flex flex-col overflow-hidden"
              >
                {/* Image */}
                <div className="relative h-48">
                  <img
                    src={image}
                    alt="course"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded">
                    {course.category}
                  </span>
                  <span className="absolute top-2 right-2 bg-white text-xs px-2 py-1 rounded">
                    {course.level}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg">
                    {course.title}
                  </h3>

                  <p className="text-sm text-gray-500 line-clamp-2">
                    {course.description}
                  </p>

                  <div className="text-xs text-gray-400 mt-1">
                    By {course.instructorName}
                  </div>

                  <div className="text-xs text-gray-400">
                    {new Date(course.createdAt).toLocaleDateString()}
                  </div>

                  <div className="flex justify-between mt-2">
                    <span className="text-indigo-600 font-bold">
                      ₹{course.price}
                    </span>
                    {course.verified && (
                      <span className="text-green-600 text-xs">
                        ✔ Verified
                      </span>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="mt-auto pt-4 flex gap-2">
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={course.enrolled}
                      className={`flex-1 py-2 rounded ${course.enrolled
                        ? "bg-gray-300"
                        : "bg-indigo-600 text-white"
                        }`}
                    >
                      {course.enrolled ? "Enrolled" : "Enroll"}
                    </button>

                    {course.enrolled && (
                      <button
                        onClick={() => openCourse(course)}
                        className="flex-1 py-2 bg-green-600 text-white rounded"
                      >
                        View
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}



    </div>
  );
};

export default Courses;