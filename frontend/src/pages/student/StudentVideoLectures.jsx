import { useState } from 'react';
import { Video, BookOpen, Search, PlayCircle } from 'lucide-react';

export default function StudentVideoLectures() {
  const [search, setSearch] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Temporary demo data
  const lectures = [];

  const filteredLectures = lectures.filter((lecture) =>
    lecture.title.toLowerCase().includes(search.toLowerCase()) ||
    lecture.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Video Lectures
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Watch recorded lectures uploaded by your teachers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <Video className="mb-3 h-7 w-7 text-blue-600" />
          <p className="text-sm text-slate-500">Available Lectures</p>
          <h2 className="mt-1 text-2xl font-bold">
            {lectures.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <BookOpen className="mb-3 h-7 w-7 text-blue-600" />
          <p className="text-sm text-slate-500">Subjects</p>
          <h2 className="mt-1 text-2xl font-bold">
            {new Set(lectures.map((v) => v.subject)).size}
          </h2>
        </div>

      </div>

      <div className="rounded-xl border bg-white p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lectures or subjects..."
            className="w-full rounded-lg border py-3 pl-10 pr-3 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {selectedVideo && (
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-3 text-lg font-bold">
            {selectedVideo.title}
          </h2>
          <video
            src={selectedVideo.videoUrl}
            controls
            className="w-full rounded-lg"
          />
          <button
            onClick={() => setSelectedVideo(null)}
            className="mt-3 rounded-lg bg-slate-200 px-4 py-2"
          >
            Close Video
          </button>
        </div>
      )}

      <div className="rounded-xl border bg-white p-6 shadow-sm">

        <h2 className="mb-4 text-lg font-bold">
          Available Video Lectures
        </h2>

        {filteredLectures.length === 0 ? (
          <div className="py-10 text-center">
            <Video className="mx-auto mb-3 h-12 w-12 text-slate-300" />

            <p className="font-semibold text-slate-600">
              No Video Lectures Available
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Your teachers have not uploaded any lectures yet.
              Please check again later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {filteredLectures.map((lecture) => (
              <div key={lecture._id} className="rounded-xl border p-4">

                <h3 className="font-bold">{lecture.title}</h3>

                <p className="text-sm text-slate-500">
                  {lecture.subject}
                </p>

                <p className="my-2 text-sm">
                  {lecture.description}
                </p>

                <button
                  onClick={() => setSelectedVideo(lecture)}
                  className="mt-2 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  <PlayCircle className="h-5 w-5" />
                  Watch Lecture
                </button>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}