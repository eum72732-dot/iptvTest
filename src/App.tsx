import { useState, useEffect, useMemo } from 'react';
import ReactPlayer from 'react-player';
import { Search, Tv, List, Settings, Play, Info, ChevronRight, LayoutGrid, Loader2, AlertCircle } from 'lucide-react';
import { parse } from 'iptv-playlist-parser';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Channel {
  name: string;
  url: string;
  tvg: {
    id: string;
    name: string;
    logo: string;
  };
  group: {
    title: string;
  };
}

const DEFAULT_PLAYLIST_URL = 'https://dnt33b.infinityfreeapp.com/c.m3u';

export default function App() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        setLoading(true);
        // Using a CORS proxy if needed, but trying direct first
        const response = await fetch(DEFAULT_PLAYLIST_URL);
        if (!response.ok) throw new Error('Failed to fetch playlist');
        const text = await response.text();
        const playlist = parse(text);
        
        // Map to our internal structure
        const mappedChannels: Channel[] = playlist.items.map(item => ({
          name: item.name,
          url: item.url,
          tvg: {
            id: item.tvg.id || '',
            name: item.tvg.name || item.name,
            logo: item.tvg.logo || '',
          },
          group: {
            title: item.group.title || 'Other',
          }
        }));

        setChannels(mappedChannels);
        if (mappedChannels.length > 0) {
          setSelectedChannel(mappedChannels[0]);
        }
      } catch (err) {
        console.error('Error loading playlist:', err);
        setError('Could not load playlist. This might be due to CORS restrictions on the source server.');
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylist();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(channels.map(c => c.group.title));
    return ['All', ...Array.from(cats)].sort();
  }, [channels]);

  const filteredChannels = useMemo(() => {
    return channels.filter(channel => {
      const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || channel.group.title === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [channels, searchQuery, selectedCategory]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0a0a0a] text-white">
        <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
        <p className="mt-4 font-medium tracking-widest uppercase text-xs opacity-50">Loading Playlist...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0a0a0a] p-6 text-center text-white">
        <AlertCircle className="h-16 w-16 text-red-500" />
        <h2 className="mt-4 text-2xl font-bold">Oops! Something went wrong</h2>
        <p className="mt-2 max-w-md text-gray-400">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-orange-500 px-8 py-3 font-bold transition-transform hover:scale-105 active:scale-95"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0a0a] text-white font-sans">
      {/* Sidebar - Categories */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 0, opacity: sidebarOpen ? 1 : 0 }}
        className="relative flex flex-col border-r border-white/10 bg-[#0f0f0f] shadow-2xl"
      >
        <div className="flex items-center gap-3 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-500/20">
            <Tv className="h-6 w-6 text-black" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Perfect IPTV</h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">Categories</p>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                selectedCategory === category 
                  ? "bg-orange-500 text-black shadow-lg shadow-orange-500/20" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="truncate">{category}</span>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:text-white transition-colors">
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-20 items-center justify-between px-8 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <List className="h-6 w-6 text-gray-400" />
            </button>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search channels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-xl bg-white/5 pl-10 pr-4 text-sm outline-none ring-1 ring-white/10 transition-all focus:bg-white/10 focus:ring-orange-500/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-orange-500 uppercase tracking-tighter">Live Status</span>
              <span className="text-sm font-medium text-gray-400">{filteredChannels.length} Channels</span>
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Channel Grid */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              <AnimatePresence mode="popLayout">
                {filteredChannels.map((channel, idx) => (
                  <motion.button
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, delay: idx * 0.01 }}
                    key={`${channel.url}-${idx}`}
                    onClick={() => setSelectedChannel(channel)}
                    className={cn(
                      "group relative flex flex-col items-center justify-center rounded-2xl p-4 transition-all duration-300",
                      selectedChannel?.url === channel.url 
                        ? "bg-orange-500 shadow-2xl shadow-orange-500/30 ring-2 ring-orange-500" 
                        : "bg-[#151515] hover:bg-[#1a1a1a] hover:translate-y-[-4px]"
                    )}
                  >
                    <div className="relative mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl bg-black/40 p-2">
                      {channel.tvg.logo ? (
                        <img 
                          src={channel.tvg.logo} 
                          alt={channel.name} 
                          className="h-full w-full object-contain"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/tv/200/200';
                          }}
                        />
                      ) : (
                        <Tv className={cn("h-12 w-12", selectedChannel?.url === channel.url ? "text-black" : "text-gray-600")} />
                      )}
                      
                      {selectedChannel?.url === channel.url && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
                          <Play className="h-8 w-8 fill-black text-black" />
                        </div>
                      )}
                    </div>
                    <span className={cn(
                      "w-full truncate text-center text-sm font-bold",
                      selectedChannel?.url === channel.url ? "text-black" : "text-gray-300"
                    )}>
                      {channel.name}
                    </span>
                    <span className={cn(
                      "mt-1 text-[10px] font-medium uppercase tracking-widest opacity-50",
                      selectedChannel?.url === channel.url ? "text-black" : "text-gray-500"
                    )}>
                      {channel.group.title}
                    </span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Player Overlay / Side Panel */}
          <AnimatePresence>
            {selectedChannel && (
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                className="w-[450px] border-l border-white/10 bg-[#0f0f0f] shadow-[-20px_0_40px_rgba(0,0,0,0.5)] z-20 flex flex-col"
              >
                <div className="aspect-video w-full bg-black relative group">
                  <ReactPlayer
                    url={selectedChannel.url}
                    playing
                    controls
                    width="100%"
                    height="100%"
                    config={{
                      file: {
                        forceHLS: true,
                      }
                    } as any}
                  />
                </div>

                <div className="flex-1 overflow-y-auto p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">{selectedChannel.name}</h2>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="rounded bg-orange-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-500 ring-1 ring-orange-500/20">
                          {selectedChannel.group.title}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-green-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                          Live Now
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedChannel(null)}
                      className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <ChevronRight className="h-6 w-6 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <section>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
                        <Info className="h-3 w-3" />
                        Channel Info
                      </h3>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        Streaming live from {selectedChannel.group.title} category. 
                        Enjoy high-quality playback with adaptive bitrate streaming.
                      </p>
                    </section>

                    <section className="rounded-2xl bg-white/5 p-4 border border-white/5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Quick Stats</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 uppercase font-bold">Resolution</span>
                          <span className="text-sm font-medium">Auto (HD)</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 uppercase font-bold">Latency</span>
                          <span className="text-sm font-medium">~2.4s</span>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>

                <div className="p-6 bg-black/20 border-t border-white/5">
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.02] active:scale-[0.98]">
                    <Play className="h-4 w-4 fill-black" />
                    Full Screen Mode
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
