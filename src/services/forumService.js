/**
 * Community Forum Service
 * Farmer-to-farmer Q&A with upvotes, photos, and region filtering.
 * Persists all data in localStorage for realtime operation.
 */

const STORAGE_KEY = 'agrivision-forum';

// Seed data for initial forum posts
const SEED_POSTS = [
    {
        id: 'seed_1', title: 'Yellow spots appearing on my tomato leaves — what disease is this?',
        body: 'I noticed yellow circular spots on my tomato plant leaves last week. They are growing bigger. I grow tomatoes in my 2-acre field in Karnataka. Has anyone faced this issue? Please advise treatment.',
        author: 'Rajesh Kumar', state: 'Karnataka', crop: 'Tomato',
        tags: ['tomato', 'leaf-disease', 'fungus'], imageData: null,
        upvotes: 24, downvotes: 1, views: 156,
        answers: [
            { id: 'a1', body: 'This looks like Early Blight caused by Alternaria solani. Spray Mancozeb (2.5g/L) every 10 days. Remove infected leaves immediately.', author: 'Dr. Anitha (TNAU)', upvotes: 18, createdAt: '2026-02-20T08:30:00Z', isExpert: true },
            { id: 'a2', body: 'I had the same issue. I used Trichoderma viride as soil treatment + sprayed Copper Oxychloride. Worked well within 2 weeks.', author: 'Sunil Patel', upvotes: 12, createdAt: '2026-02-21T14:00:00Z', isExpert: false },
        ],
        createdAt: '2026-02-19T06:15:00Z',
    },
    {
        id: 'seed_2', title: 'Best organic method to control whitefly on cotton?',
        body: 'Our cotton field (5 acres) in Gujarat is infested with whitefly. I want to avoid chemical pesticides as we are transitioning to organic. What alternatives work?',
        author: 'Bhavna Devi', state: 'Gujarat', crop: 'Cotton',
        tags: ['cotton', 'whitefly', 'organic', 'pest-control'], imageData: null,
        upvotes: 31, downvotes: 0, views: 203,
        answers: [
            { id: 'a3', body: 'Install yellow sticky traps (25 per acre). Spray Neem Oil (5ml/L) every 7 days. Release Encarsia formosa parasitoids if available from your KVK.', author: 'Mr. Baldev Singh (Ext. Officer)', upvotes: 22, createdAt: '2026-02-16T10:00:00Z', isExpert: true },
            { id: 'a4', body: 'Try spraying a mixture of buttermilk + turmeric. It worked in our village in Rajkot district. Also planting marigold borders helps.', author: 'Anand Joshi', upvotes: 8, createdAt: '2026-02-17T11:30:00Z', isExpert: false },
        ],
        createdAt: '2026-02-15T09:00:00Z',
    },
    {
        id: 'seed_3', title: 'When should I apply zinc sulphate to rice nursery?',
        body: 'I am preparing my rice nursery for Kharif season. My soil test shows zinc deficiency. When and how much zinc sulphate should I apply?',
        author: 'Mahesh Yadav', state: 'Bihar', crop: 'Rice',
        tags: ['rice', 'zinc', 'nursery', 'nutrient'], imageData: null,
        upvotes: 15, downvotes: 2, views: 89,
        answers: [
            { id: 'a5', body: 'Apply Zinc Sulphate 21% at 25 kg/ha as basal dose during last puddling. For nursery, use 5 kg per 1000 sq meter of bed area mixed with compost.', author: 'Dr. Ramesh Sharma (KVK)', upvotes: 14, createdAt: '2026-02-24T07:00:00Z', isExpert: true },
        ],
        createdAt: '2026-02-23T16:45:00Z',
    },
    {
        id: 'seed_4', title: 'Banana leaves turning brown and splitting — Panama wilt?',
        body: 'My banana plantation in Tamil Nadu is showing brown discoloration starting from lower leaves. The pseudostem is splitting when cut. I am worried it might be Panama wilt. What should I do? 100 plants affected out of 500.',
        author: 'Senthil Murugan', state: 'Tamil Nadu', crop: 'Banana',
        tags: ['banana', 'panama-wilt', 'fungus', 'serious'], imageData: null,
        upvotes: 42, downvotes: 0, views: 315,
        answers: [
            { id: 'a6', body: 'This is very likely Fusarium wilt (Panama disease). Unfortunately, there is no effective chemical control once infected. Immediately: 1) Remove and burn all affected plants. 2) Do not replant banana in this area for 5+ years. 3) Use tissue culture plants of resistant varieties (Grand Naine is moderately resistant). 4) Apply Trichoderma to healthy plants as preventive. Contact your district agriculture officer for compensation under crop insurance.', author: 'Dr. Meera Nair (CTCRI)', upvotes: 38, createdAt: '2026-02-26T09:15:00Z', isExpert: true },
            { id: 'a7', body: 'We lost 200 plants to the same disease last year. The expert advice above is correct. Also apply lime to increase soil pH above 6.5 — Fusarium is more active in acidic soils.', author: 'Karthik R', upvotes: 15, createdAt: '2026-02-27T06:30:00Z', isExpert: false },
        ],
        createdAt: '2026-02-25T11:00:00Z',
    },
    {
        id: 'seed_5', title: 'Government subsidy for drip irrigation — how to apply?',
        body: 'I want to install drip irrigation for my 3-acre chilli field in Andhra Pradesh. I have heard there are PM-KUSUM and state subsidies available. How to apply and what is the subsidy percentage?',
        author: 'Lakshmi Prasad', state: 'Andhra Pradesh', crop: 'Chilli',
        tags: ['subsidy', 'irrigation', 'government-scheme', 'drip'], imageData: null,
        upvotes: 56, downvotes: 1, views: 420,
        answers: [
            { id: 'a8', body: 'Under PMKSY (Pradhan Mantri Krishi Sinchayee Yojana), small/marginal farmers get 55% subsidy and other farmers get 45% on drip/micro irrigation. Apply through your district agriculture office or online at pmksy.gov.in. Documents needed: land records (pattadar passbook), Aadhaar, bank passbook, and recent photo. Processing takes 30-60 days.', author: 'Mr. Suresh Patel (Ext. Officer)', upvotes: 45, createdAt: '2026-02-22T08:00:00Z', isExpert: true },
        ],
        createdAt: '2026-02-21T07:30:00Z',
    },
];

function loadPosts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
        // First time: seed with initial data
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_POSTS));
        return [...SEED_POSTS];
    } catch {
        return [...SEED_POSTS];
    }
}

function savePosts(posts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    window.dispatchEvent(new Event('forum-updated'));
}

/** Get all posts, optionally filtered and sorted */
export function getPosts(filter = {}) {
    let posts = loadPosts();

    if (filter.state) {
        posts = posts.filter(p => p.state.toLowerCase().includes(filter.state.toLowerCase()));
    }
    if (filter.crop) {
        posts = posts.filter(p => p.crop?.toLowerCase().includes(filter.crop.toLowerCase()));
    }
    if (filter.tag) {
        posts = posts.filter(p => p.tags?.some(t => t.toLowerCase().includes(filter.tag.toLowerCase())));
    }
    if (filter.search) {
        const q = filter.search.toLowerCase();
        posts = posts.filter(p =>
            p.title.toLowerCase().includes(q) ||
            p.body.toLowerCase().includes(q) ||
            p.crop?.toLowerCase().includes(q) ||
            p.tags?.some(t => t.includes(q))
        );
    }

    // Sort
    const sortBy = filter.sortBy || 'recent';
    if (sortBy === 'recent') {
        posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'popular') {
        posts.sort((a, b) => b.upvotes - a.upvotes);
    } else if (sortBy === 'most-answers') {
        posts.sort((a, b) => (b.answers?.length || 0) - (a.answers?.length || 0));
    }

    return posts;
}

/** Get a single post by ID */
export function getPost(postId) {
    const posts = loadPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.views = (post.views || 0) + 1;
        savePosts(posts);
    }
    return post || null;
}

/** Create a new post */
export function createPost({ title, body, crop, state, tags, imageData, author }) {
    const posts = loadPosts();
    const newPost = {
        id: `post_${Date.now()}`,
        title: title.trim(),
        body: body.trim(),
        crop: crop || '',
        state: state || '',
        tags: tags || [],
        imageData: imageData || null,
        author: author || 'Anonymous Farmer',
        upvotes: 0,
        downvotes: 0,
        views: 0,
        answers: [],
        createdAt: new Date().toISOString(),
    };
    posts.unshift(newPost);
    savePosts(posts);
    return newPost;
}

/** Add an answer to a post */
export function addAnswer(postId, { body, author, imageData }) {
    const posts = loadPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return null;

    const answer = {
        id: `ans_${Date.now()}`,
        body: body.trim(),
        author: author || 'Anonymous Farmer',
        imageData: imageData || null,
        upvotes: 0,
        isExpert: false,
        createdAt: new Date().toISOString(),
    };

    post.answers = post.answers || [];
    post.answers.push(answer);
    savePosts(posts);
    return answer;
}

/** Upvote a post */
export function upvotePost(postId) {
    const posts = loadPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.upvotes = (post.upvotes || 0) + 1;
        savePosts(posts);
    }
    return post;
}

/** Upvote an answer */
export function upvoteAnswer(postId, answerId) {
    const posts = loadPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
        const answer = post.answers?.find(a => a.id === answerId);
        if (answer) {
            answer.upvotes = (answer.upvotes || 0) + 1;
            savePosts(posts);
        }
    }
}

/** Get popular tags */
export function getPopularTags() {
    const posts = loadPosts();
    const tagCounts = {};
    posts.forEach(p => {
        (p.tags || []).forEach(t => {
            tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
    });
    return Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([tag]) => tag);
}

/** Get stats */
export function getForumStats() {
    const posts = loadPosts();
    const totalAnswers = posts.reduce((s, p) => s + (p.answers?.length || 0), 0);
    const expertAnswers = posts.reduce((s, p) =>
        s + (p.answers?.filter(a => a.isExpert)?.length || 0), 0);

    return {
        totalPosts: posts.length,
        totalAnswers,
        expertAnswers,
        states: [...new Set(posts.map(p => p.state).filter(Boolean))],
    };
}
