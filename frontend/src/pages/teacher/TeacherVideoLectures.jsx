import { useState, useEffect } from 'react';
import {
  UploadCloud,
  Video,
  FileVideo,
  BookOpen,
  X,
  PlayCircle,
} from 'lucide-react';

import api from '../../services/api';

const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

export default function TeacherVideoLectures() {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [video, setVideo] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch uploaded videos
  const fetchVideos = async () => {
    try {
      const response = await api.get('/teacher/video-lectures');

      setLectures(response.data.lectures || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to load videos.'
      );
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Upload video
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!title.trim() || !subject || !video) {
      setMessage('Please fill all required fields.');
      return;
    }

    const formData = new FormData();

    formData.append('title', title);
    formData.append('subject', subject);
    formData.append('description', description);
    formData.append('video', video);

    try {
      setLoading(true);
      setMessage('');

      const response = await api.post(
        '/teacher/video-lectures',
        formData
      );

      setMessage(response.data.message || 'Video uploaded successfully!');

      setTitle('');
      setSubject('');
      setDescription('');
      setVideo(null);
      e.target.reset();

      await fetchVideos();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Video upload failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete video
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lecture?')) {
      return;
    }

    try {
      await api.delete(`/teacher/video-lectures/${id}`);

      setMessage('Video deleted successfully!');
      await fetchVideos();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to delete video.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Video Lectures
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload and manage recorded lectures for your students.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <Video className="mb-3 h-7 w-7 text-blue-600" />
          <p className="text-sm text-slate-500">Total Lectures</p>
          <h2 className="mt-1 text-2xl font-bold">
            {lectures.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <BookOpen className="mb-3 h-7 w-7 text-blue-600" />
          <p className="text-sm text-slate-500">Subjects</p>
          <h2 className="mt-1 text-2xl font-bold">
            {new Set(lectures.map((item) => item.subject)).size}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <UploadCloud className="mb-3 h-7 w-7 text-blue-600" />
          <p className="text-sm text-slate-500">Upload Status</p>
          <h2 className="mt-1 text-lg font-bold text-green-600">
            {loading ? 'Uploading...' : 'Ready to Upload'}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3">
            <UploadCloud className="h-6 w-6 text-blue-600" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Upload New Lecture
            </h2>
            <p className="text-sm text-slate-500">
              Add a recorded class video.
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Lecture Title *
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lecture title"
              className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Subject *
            </label>

            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border bg-white p-3 outline-none focus:border-blue-500"
              required
            >
              <option value="">Select Subject</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Database Management">Database Management</option>
              <option value="Web Development">Web Development</option>
              <option value="Programming">Programming</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a short description..."
              rows="3"
              className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Select Video *
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/40 p-8 text-center hover:bg-blue-50">
              <FileVideo className="mb-2 h-10 w-10 text-blue-600" />

              <span className="font-medium text-slate-700">
                {video ? video.name : 'Click to choose video'}
              </span>

              <span className="mt-1 text-xs text-slate-500">
                MP4, WebM or MOV (Maximum 500 MB)
              </span>

              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (file && file.type.startsWith('video/')) {
                    setVideo(file);
                    setMessage('');
                  } else {
                    setVideo(null);
                    setMessage('Please select a valid video file.');
                  }
                }}
              />
            </label>
          </div>

          {message && (
            <p className="text-sm text-blue-700" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
          >
            <UploadCloud className="h-5 w-5" />
            {loading ? 'Uploading...' : 'Add Lecture'}
          </button>
        </form>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Uploaded Lectures
        </h2>

        {lectures.length === 0 ? (
          <div className="py-10 text-center">
            <Video className="mx-auto mb-3 h-10 w-10 text-slate-300" />

            <p className="font-medium text-slate-600">
              No lectures uploaded yet.
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Your uploaded lectures will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {lectures.map((lecture) => (
              <div
                key={lecture._id}
                className="rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PlayCircle className="h-8 w-8 shrink-0 text-blue-600" />

                    <div>
                      <h3 className="font-semibold">
                        {lecture.title}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {lecture.subject}
                      </p>

                      <p className="text-xs text-slate-400">
                        {lecture.fileName}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(lecture._id)}
                    className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                    Delete
                  </button>
                </div>

                <video
                  controls
                  preload="metadata"
                  className="w-full rounded-lg bg-black"
                  src={`${API_ORIGIN}${lecture.videoUrl}`}
                />

                {lecture.description && (
                  <p className="mt-2 text-sm text-slate-600">
                    {lecture.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}