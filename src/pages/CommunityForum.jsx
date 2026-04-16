import { useState, useEffect, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageCircle, ThumbsUp, Search, Plus, X, ChevronDown,
    ArrowLeft, Send, Tag, Award, Filter
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getPosts, getPost, createPost, addAnswer,
    upvotePost, upvoteAnswer, getPopularTags, getForumStats
} from '../services/forumService';

const CROPS = ['All', 'Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Tomato', 'Potato', 'Mango', 'Banana', 'Soybean', 'Maize'];
const SORT_OPTIONS = [
    { value: 'recent', label: 'Most Recent' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'most-answers', label: 'Most Answers' },
];

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return `${Math.floor(days / 30)}mo ago`;
}

export default function CommunityForum() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [posts, setPosts] = useState([]);
    const [stats, setStats] = useState({ totalPosts: 0, totalAnswers: 0, totalExperts: 0 });
    const [popularTags, setPopularTags] = useState([]);
    const [selectedPost, setSelectedPost] = useState(null);
    const [sortBy, setSortBy] = useState('recent');
    const [cropFilter, setCropFilter] = useState('All');
    const [tagFilter, setTagFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showNewPost, setShowNewPost] = useState(false);

    // New post form
    const [newTitle, setNewTitle] = useState('');
    const [newBody, setNewBody] = useState('');
    const [newCrop, setNewCrop] = useState('');
    const [newState, setNewState] = useState('');
    const [newTags, setNewTags] = useState('');

    // Answer form
    const [answerText, setAnswerText] = useState('');

    const reload = useCallback(() => {
        setPosts(getPosts({
            sortBy,
            crop: cropFilter === 'All' ? '' : cropFilter,
            tag: tagFilter,
            search: searchTerm,
        }));
        setStats(getForumStats());
        setPopularTags(getPopularTags());
    }, [sortBy, cropFilter, tagFilter, searchTerm]);

    useEffect(() => {
        reload();
        window.addEventListener('forum-updated', reload);
        return () => window.removeEventListener('forum-updated', reload);
    }, [reload]);

    // Refresh selected post when data changes
    useEffect(() => {
        if (selectedPost) {
            const updated = getPost(selectedPost.id);
            if (updated) setSelectedPost(updated);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [posts]);

    const handleCreatePost = () => {
        if (!newTitle.trim() || !newBody.trim()) return;
        createPost({
            title: newTitle.trim(),
            body: newBody.trim(),
            crop: newCrop.trim(),
            state: newState.trim(),
            tags: newTags.split(',').map(t => t.trim()).filter(Boolean),
        });
        setNewTitle(''); setNewBody(''); setNewCrop(''); setNewState(''); setNewTags('');
        setShowNewPost(false);
        reload();
    };

    const handleAddAnswer = () => {
        if (!answerText.trim() || !selectedPost) return;
        addAnswer(selectedPost.id, { body: answerText.trim() });
        setAnswerText('');
        reload();
    };

    const handleUpvotePost = (postId) => {
        upvotePost(postId);
        reload();
    };

    const handleUpvoteAnswer = (postId, answerId) => {
        upvoteAnswer(postId, answerId);
        reload();
    };

    // Post Detail View
    if (selectedPost) {
        return (
            <div className="space-y-4">
                <button onClick={() => setSelectedPost(null)}
                    className={`flex items-center gap-1 text-sm ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} transition-colors`}>
                    <ArrowLeft size={16} /> Back to Forum
                </button>

                <GlassCard>
                    <div className="flex gap-3">
                        {/* Upvote */}
                        <div className="flex flex-col items-center gap-1">
                            <button onClick={() => handleUpvotePost(selectedPost.id)}
                                className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}>
                                <ThumbsUp size={16} className="text-primary" />
                            </button>
                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedPost.upvotes}</span>
                        </div>
                        <div className="flex-1">
                            <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedPost.title}</h2>
                            <div className="flex items-center gap-3 mt-1">
                                <span className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{selectedPost.author}</span>
                                {selectedPost.crop && <span className={`text-[10px] px-2 py-0.5 rounded-full bg-green-500/15 text-green-500`}>{selectedPost.crop}</span>}
                                {selectedPost.state && <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{selectedPost.state}</span>}
                                <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{timeAgo(selectedPost.createdAt)}</span>
                            </div>
                            <p className={`text-sm mt-3 whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{selectedPost.body}</p>
                            <div className="flex flex-wrap gap-1 mt-3">
                                {selectedPost.tags.map(tag => (
                                    <span key={tag} className={`text-[9px] px-2 py-0.5 rounded-full ${isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                                        <Tag size={8} className="inline mr-0.5" />{tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </GlassCard>

                {/* Answers */}
                <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {selectedPost.answers.length} Answer{selectedPost.answers.length !== 1 ? 's' : ''}
                </h3>

                {selectedPost.answers.map(answer => (
                    <motion.div key={answer.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <GlassCard>
                            <div className="flex gap-3">
                                <div className="flex flex-col items-center gap-1">
                                    <button onClick={() => handleUpvoteAnswer(selectedPost.id, answer.id)}
                                        className={`p-1 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}>
                                        <ThumbsUp size={14} className="text-primary" />
                                    </button>
                                    <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{answer.upvotes}</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{answer.author}</span>
                                        {answer.isExpert && (
                                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-yellow-500/15 text-yellow-500 flex items-center gap-0.5">
                                                <Award size={8} /> Expert
                                            </span>
                                        )}
                                        <span className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{timeAgo(answer.createdAt)}</span>
                                    </div>
                                    <p className={`text-sm mt-1.5 whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{answer.body}</p>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                ))}

                {/* Post Answer */}
                <GlassCard>
                    <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Your Answer</h4>
                    <textarea value={answerText} onChange={e => setAnswerText(e.target.value)}
                        placeholder="Share your knowledge..."
                        rows={3}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                    <button onClick={handleAddAnswer} disabled={!answerText.trim()}
                        className="mt-2 flex items-center gap-1 px-4 py-2 rounded-xl bg-primary/15 text-primary text-xs font-medium disabled:opacity-40 hover:bg-primary/25 transition-colors">
                        <Send size={12} /> Post Answer
                    </button>
                </GlassCard>
            </div>
        );
    }

    // Forum List View
    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {t('forum') || 'Community Forum'}
                    </h1>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {stats.totalPosts} posts · {stats.totalAnswers} answers
                    </p>
                </div>
                <button onClick={() => setShowNewPost(true)}
                    className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 transition-colors">
                    <Plus size={16} /> Ask Question
                </button>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap gap-2">
                <div className={`relative flex-1 min-w-[200px]`}>
                    <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                    <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search questions..."
                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                </div>
                <div className="relative">
                    <select value={cropFilter} onChange={e => setCropFilter(e.target.value)}
                        className={`px-3 py-2.5 rounded-xl text-sm appearance-none pr-8 outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-50 border border-gray-200 text-gray-900'}`}>
                        {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
                </div>
                <div className="relative">
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                        className={`px-3 py-2.5 rounded-xl text-sm appearance-none pr-8 outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-50 border border-gray-200 text-gray-900'}`}>
                        {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
                </div>
            </div>

            {/* Popular Tags */}
            <div className="flex flex-wrap gap-1.5">
                {tagFilter && (
                    <button onClick={() => setTagFilter('')}
                        className="text-[10px] px-2 py-1 rounded-full bg-primary/15 text-primary flex items-center gap-1">
                        <Filter size={9} /> {tagFilter} <X size={9} />
                    </button>
                )}
                {popularTags.filter(t => t !== tagFilter).slice(0, 10).map(tag => (
                    <button key={tag} onClick={() => setTagFilter(tag)}
                        className={`text-[10px] px-2 py-1 rounded-full transition-colors ${isDark ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                        #{tag}
                    </button>
                ))}
            </div>

            {/* Post List */}
            <div className="space-y-2">
                {posts.map((post, i) => (
                    <motion.div key={post.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                        <button className="w-full text-left" onClick={() => setSelectedPost(getPost(post.id))}>
                            <GlassCard hover>
                                <div className="flex items-start gap-3">
                                    {/* Upvote count */}
                                    <div className="flex flex-col items-center shrink-0 pt-0.5">
                                        <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{post.upvotes}</span>
                                        <span className={`text-[8px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>votes</span>
                                    </div>
                                    <div className="flex flex-col items-center shrink-0 pt-0.5">
                                        <span className={`text-sm font-bold ${post.answers.length > 0 ? 'text-green-500' : isDark ? 'text-gray-600' : 'text-gray-400'}`}>{post.answers.length}</span>
                                        <span className={`text-[8px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>ans</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{post.title}</h3>
                                        <p className={`text-[11px] mt-1 line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{post.body}</p>
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            {post.crop && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/15 text-green-500">{post.crop}</span>}
                                            {post.tags.slice(0, 3).map(tag => (
                                                <span key={tag} className={`text-[8px] px-1.5 py-0.5 rounded-full ${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-gray-400'}`}>{tag}</span>
                                            ))}
                                            <span className={`text-[9px] ml-auto ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                                                {post.author} · {timeAgo(post.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        </button>
                    </motion.div>
                ))}
                {posts.length === 0 && (
                    <div className="text-center py-10">
                        <MessageCircle size={36} className={`mx-auto mb-3 ${isDark ? 'text-gray-700' : 'text-gray-300'}`} />
                        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No posts match your filters. Be the first to ask!</p>
                    </div>
                )}
            </div>

            {/* New Post Modal */}
            <AnimatePresence>
                {showNewPost && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowNewPost(false)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            className={`w-full max-w-lg rounded-2xl p-6 max-h-[85vh] overflow-y-auto ${isDark ? 'bg-gray-900 border border-white/10' : 'bg-white border border-gray-200'}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Ask a Question</h3>
                                <button onClick={() => setShowNewPost(false)}><X size={18} className="text-gray-400" /></button>
                            </div>
                            <div className="space-y-3">
                                <input type="text" placeholder="Question title"
                                    value={newTitle} onChange={e => setNewTitle(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <textarea placeholder="Describe your issue in detail..."
                                    value={newBody} onChange={e => setNewBody(e.target.value)} rows={4}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="text" placeholder="Crop (e.g., Rice)"
                                        value={newCrop} onChange={e => setNewCrop(e.target.value)}
                                        className={`px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                    <input type="text" placeholder="State (e.g., Punjab)"
                                        value={newState} onChange={e => setNewState(e.target.value)}
                                        className={`px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                </div>
                                <input type="text" placeholder="Tags (comma-separated, e.g., fungicide, organic)"
                                    value={newTags} onChange={e => setNewTags(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`} />
                                <button onClick={handleCreatePost} disabled={!newTitle.trim() || !newBody.trim()}
                                    className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-40 hover:opacity-90 transition-opacity">
                                    Post Question
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
