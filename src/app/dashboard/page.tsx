'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Video {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webContentLink?: string;
  createdTime: string;
}

interface ScheduledPost {
  id: string;
  video_name: string;
  caption: string;
  hashtags: string[];
  scheduled_at: string;
  status: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingCaption, setGeneratingCaption] = useState(false);
  const [activeTab, setActiveTab] = useState<'videos' | 'schedule' | 'history'>('videos');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/check');
      const data = await res.json();
      if (!data.authenticated) {
        router.push('/');
      } else {
        fetchVideos();
        fetchScheduledPosts();
      }
    } catch {
      router.push('/');
    }
  };

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/videos');
      const data = await res.json();
      if (data.videos) {
        setVideos(data.videos);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
    setLoading(false);
  };

  const fetchScheduledPosts = async () => {
    try {
      const res = await fetch('/api/schedule');
      const data = await res.json();
      if (data.posts) {
        setScheduledPosts(data.posts);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const generateCaption = async (videoName: string) => {
    setGeneratingCaption(true);
    try {
      const res = await fetch('/api/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoName }),
      });
      const data = await res.json();
      if (data.caption) {
        setCaption(data.caption);
        setHashtags(data.hashtags || []);
      }
    } catch (error) {
      console.error('Error generating caption:', error);
    }
    setGeneratingCaption(false);
  };

  const schedulePost = async () => {
    if (!selectedVideo || !scheduledDate || !scheduledTime) return;

    setLoading(true);
    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_id: selectedVideo.id,
          video_name: selectedVideo.name,
          video_url: selectedVideo.webContentLink,
          caption: caption + '\n\n' + hashtags.join(' '),
          hashtags,
          scheduled_at: scheduledAt,
        }),
      });

      if (res.ok) {
        setSelectedVideo(null);
        setCaption('');
        setHashtags([]);
        setScheduledDate('');
        setScheduledTime('');
        fetchScheduledPosts();
        setActiveTab('schedule');
      }
    } catch (error) {
      console.error('Error scheduling post:', error);
    }
    setLoading(false);
  };

  const logout = async () => {
    document.cookie = 'google_access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-lg border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-white">Instagram Auto-Poster</h1>
          </div>
          <button
            onClick={logout}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'videos'
                ? 'bg-pink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Vídeos do Drive
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'schedule'
                ? 'bg-pink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Agendados ({scheduledPosts.filter(p => p.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-pink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Histórico
          </button>
        </div>

        {/* Videos Tab */}
        {activeTab === 'videos' && (
          <div>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-pink-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400">Nenhum vídeo encontrado no seu Google Drive</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    onClick={() => {
                      setSelectedVideo(video);
                      generateCaption(video.name);
                    }}
                    className={`bg-gray-900 rounded-xl overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-pink-500 ${
                      selectedVideo?.id === video.id ? 'ring-2 ring-pink-500' : ''
                    }`}
                  >
                    <div className="aspect-video bg-gray-800 flex items-center justify-center">
                      {video.thumbnailLink ? (
                        <img
                          src={video.thumbnailLink}
                          alt={video.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg className="w-12 h-12 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>
                        </svg>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-white font-medium truncate">{video.name}</p>
                      <p className="text-gray-500 text-sm">
                        {new Date(video.createdTime).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div>
            {selectedVideo ? (
              <div className="bg-gray-900 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Agendar Post</h3>
                <div className="mb-4">
                  <p className="text-gray-400 text-sm mb-1">Vídeo selecionado</p>
                  <p className="text-white">{selectedVideo.name}</p>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-400 text-sm mb-1">Legenda</label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white resize-none h-32"
                    placeholder="Gerando legenda..."
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-400 text-sm mb-1">Hashtags</label>
                  <input
                    type="text"
                    value={hashtags.join(' ')}
                    onChange={(e) => setHashtags(e.target.value.split(' ').filter(Boolean))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white"
                    placeholder="#hashtag1 #hashtag2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Data</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Hora</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedVideo(null)}
                    className="flex-1 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={schedulePost}
                    disabled={loading || !scheduledDate || !scheduledTime}
                    className="flex-1 bg-pink-600 text-white py-3 rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Agendando...' : 'Agendar Post'}
                  </button>
                </div>
              </div>
            ) : scheduledPosts.filter(p => p.status === 'pending').length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400">Nenhum post agendado</p>
              </div>
            ) : (
              <div className="space-y-3">
                {scheduledPosts
                  .filter(p => p.status === 'pending')
                  .map((post) => (
                    <div
                      key={post.id}
                      className="bg-gray-900 rounded-xl p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-white font-medium">{post.video_name}</p>
                        <p className="text-gray-500 text-sm">
                          {new Date(post.scheduled_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      <span className="bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-full text-sm">
                        Pendente
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div>
            {scheduledPosts.filter(p => p.status === 'published').length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400">Nenhum post publicado ainda</p>
              </div>
            ) : (
              <div className="space-y-3">
                {scheduledPosts
                  .filter(p => p.status === 'published')
                  .map((post) => (
                    <div
                      key={post.id}
                      className="bg-gray-900 rounded-xl p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-white font-medium">{post.video_name}</p>
                        <p className="text-gray-500 text-sm">
                          {new Date(post.scheduled_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      <span className="bg-green-500/20 text-green-500 px-3 py-1 rounded-full text-sm">
                        Publicado
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}