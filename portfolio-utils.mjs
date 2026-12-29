// Pure data and domain helpers shared by the portfolio UI and unit tests.
// All project, experience, and education facts are verified from kidus_CV.pdf and the live GitHub repositories.

export const EMAIL_ADDRESS = 'kidus6135@gmail.com';
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_ADDRESS}`;

export const EXPERIENCE_DATA = [
    {
        period: '2024 – Present',
        role: 'Backend & Full-Stack Developer',
        org: 'Independent & Team Software Projects',
        location: 'Addis Ababa, Ethiopia · Remote',
        highlights: [
            "Collaborated on Laravel + React platforms (Ma'ed and ADAR Hotels), shipping PostGIS batch imports, Docker and Render deployment config, Redis cache/queue setup, Sanctum RBAC endpoints, and reservation capacity checks.",
            'Built Django REST Framework backends for EdgeForge (deployed on Vercel and Render) and Kfits (source on GitHub), implementing JWT/OTP auth, PostgreSQL/SQLite schemas, prefetch_related query tuning, and Stripe test-mode checkout.'
        ],
        tags: ['Django', 'DRF', 'Laravel', 'PHP', 'React', 'PostgreSQL', 'PostGIS', 'MySQL', 'Redis', 'Docker', 'JWT', 'Sanctum']
    },
    {
        period: '2023 – 2028 (Expected)',
        role: 'B.Sc. in Software Engineering',
        org: 'Adama Science and Technology University (ASTU)',
        location: 'Adama, Ethiopia',
        highlights: [
            'Undergraduate software engineering track focused on backend systems, relational databases, RESTful API design, and web application architecture.',
            'Languages: English (Professional).'
        ],
        tags: ['Software Engineering', 'Databases', 'REST APIs', 'Web Architecture']
    }
];

export const PROJECT_DATA = {
    'maed': {
        index: '01',
        category: 'LOCAL DISCOVERY & GEO',
        statusLabel: 'Live + Source',
        title: "Ma'ed — Local Discovery",
        image: 'assets/projects/maed_discovery.webp',
        width: 1024,
        height: 463,
        tags: ['Laravel 12', 'PHP', 'React 18', 'PostGIS', 'Redis', 'Docker'],
        description: "Full-stack Ethiopian dining and local business discovery platform (Ma'ed / ማዕድ) for finding restaurants, cafés, bakeries, and local spots across Addis Ababa and Bishoftu with GPS proximity search, Mapbox maps, deals, and owner verification.",
        architectureFlow: 'React 18 · Vite · Leaflet/Mapbox → Laravel 12 API (Sanctum, OAuth) → PostgreSQL/PostGIS + Redis → Docker Compose',
        architectureNotes: [
            'Modular Laravel backend separated into 5 domains: Discovery, Identity, Place, Review, and Social.',
            'Docker Compose runs 4 services: db (postgres:16-alpine), redis (cache store & queue connection), backend, and frontend.',
            'Python + Playwright crawler (scripts/scrape_places.py) feeds backend/database/data/scraped_places.json into artisan import.'
        ],
        ownershipRole: 'Core Contributor (83 of latest 100 commits in eyyuf/local_BIZ_discovery)',
        ownershipItems: [
            'Optimized places:import-scraped with batch upserts and bulk PostGIS spatial updates.',
            'Configured Dockerfile dynamic port binding, trusted proxies, ext-pdo_pgsql, and writable storage/cache for Render.',
            'Added Vercel SPA rewrite rules and wired VITE_API_URL for Google OAuth redirects.',
            'Integrated Resend transactional email delivery, hardened password reset, and authored project README documentation.'
        ],
        specs: [
            { label: 'Role', value: 'Core Full-Stack Contributor' },
            { label: 'Modules', value: 'Discovery, Identity, Place, Review, Social' },
            { label: 'Infra', value: 'PostgreSQL/PostGIS · Redis Cache/Queues · Docker · Render · Vercel' }
        ],
        live: 'https://maed-plum.vercel.app/',
        repo: 'https://github.com/eyyuf/local_BIZ_discovery'
    },
    'hotel-reservation': {
        index: '02',
        category: 'MULTI-PROPERTY SYSTEM',
        statusLabel: 'Live + Source',
        title: 'Hotel Reservation System',
        image: 'assets/projects/hotel_reservation.webp',
        width: 1024,
        height: 460,
        tags: ['Laravel', 'PHP', 'React', 'PostgreSQL', 'Sanctum'],
        description: 'Multi-hotel reservation platform (ADAR Hotels) supporting Super Admin, Hotel Manager, Receptionist, and Guest roles to coordinate room-type inventory, reservations, walk-ins, invoices, payments, and check-in/check-out operations.',
        architectureFlow: 'React Frontend → Laravel API (Sanctum RBAC) → PostgreSQL Transactions & Row-Level Locking → Chapa Test Checkout',
        architectureNotes: [
            'Room-type inventory model backed by database transactions and row-level locking to guard against overbooking.',
            'Role-based access across 4 user tiers: Super Admin, Hotel Manager, Receptionist, and Guest.',
            'Chapa test-mode payment flow: pending payment creation → hosted checkout init → /verify/{tx_ref} ETB & amount check.'
        ],
        ownershipRole: 'Backend Contributor — Team Project (10 of latest 100 commits in eyyuf/hotel_reservation)',
        ownershipItems: [
            'Enforced hotel active status and room capacity validation in guest reservation creation.',
            'Aligned guest reservation controller with model layer across store, show, and cancellation flows.',
            'Implemented reservation index endpoint with user account isolation.',
            'Fixed Super Admin hotel/manager endpoints, response handling, and required hotel email validation.'
        ],
        specs: [
            { label: 'Role', value: 'Backend Contributor (Team Project)' },
            { label: 'Auth', value: 'Laravel Sanctum · 4-Role Access Control' },
            { label: 'Stack', value: 'Laravel · PHP · PostgreSQL · React' }
        ],
        live: 'https://adar-hotels.vercel.app/reservation',
        repo: 'https://github.com/eyyuf/hotel_reservation'
    },
    'edgeforge': {
        index: '03',
        category: 'ANALYTICS & TRADING',
        statusLabel: 'Live + Source',
        title: 'EdgeForge',
        image: 'assets/projects/edgeforge_preview.webp',
        width: 1280,
        height: 581,
        tags: ['Django 6.1', 'DRF', 'React 18', 'PostgreSQL', 'JWT', 'Cloudinary'],
        description: 'Full-stack trade journal and performance analytics platform originally started in the ALX Software Engineering Program and expanded into a deployed React + Django application for logging executions, auditing risk, and tracking session win rates.',
        architectureFlow: 'React 18 · Vite · Recharts → Django 6.1 REST API (SimpleJWT) → PostgreSQL + Cloudinary',
        architectureNotes: [
            '6 Django models: Strategy, TradingAccount, Trade, UserProfile, EmailVerification, and PasswordResetToken (hashed token + 6-digit OTP).',
            'DRF router resources (/trades/, /strategies/, /accounts/) plus /overview/, /statistics/, /accounts-summary/, /analytics/equity-curve/, /analytics/calendar/, /analytics/risk-status/, and /user/export/.',
            'Uses prefetch_related strategies to avoid N+1 queries and Cloudinary for trade analysis screenshot persistence.'
        ],
        ownershipRole: 'Sole Full-Stack Author (Kidkasam/edgeforge)',
        ownershipItems: [
            'Designed the Django backend architecture, PnL/pip calculation service (trades/services/pnl.py), selectors, and filters.',
            'Built full authentication lifecycle: register, login, logout, email verification, OTP password reset, JWT obtain/refresh.',
            'Engineered the React 18 + Recharts analytics dashboard and deployed frontend (Vercel) + backend (Render).'
        ],
        specs: [
            { label: 'Role', value: 'Sole Full-Stack Engineer' },
            { label: 'Models', value: 'Strategy, Trade, TradingAccount, UserProfile, EmailVerification, PasswordResetToken' },
            { label: 'Nodes', value: 'edgeforge-nu.vercel.app · edgeforge-ct0r.onrender.com' }
        ],
        live: 'https://edgeforge-nu.vercel.app/',
        repo: 'https://github.com/Kidkasam/edgeforge'
    },
    'kfits': {
        index: '04',
        category: 'E-COMMERCE',
        statusLabel: 'Source & API Walkthrough',
        title: 'Kfits',
        image: 'assets/projects/kfits_preview.webp',
        width: 1280,
        height: 583,
        tags: ['Django', 'DRF', 'SimpleJWT', 'React 19', 'Stripe', 'SQLite'],
        description: 'Menswear and sustainable fashion e-commerce platform pairing a modular Django REST backend with a React 19 + Framer Motion storefront. Presented intentionally as a source & API walkthrough while local deployment is pending.',
        architectureFlow: 'React 19 · Vite · Framer Motion → Django REST API (SimpleJWT + OTP) → Stripe Checkout → SQLite / PostgreSQL-ready',
        architectureNotes: [
            '4 Django domain apps inside ecommerce_backend: users (auth & OTP), products (catalog/inventory), cart, and orders.',
            'Backend integrates Stripe checkout via environment-configured STRIPE_SECRET_KEY with CORS and Pillow media handling.',
            'React 19 frontend uses Axios, Framer Motion, React Icons / Lucide, and React Hot Toast for responsive shopping flows.'
        ],
        ownershipRole: 'Sole Full-Stack Author (Kidkasam/ecommerce)',
        ownershipItems: [
            'Structured product catalog, category filtering, inventory tracking, cart state, and order checkout backend apps.',
            'Implemented JWT authentication, registration, and OTP verification using djangorestframework-simplejwt.',
            'Integrated Stripe payment processing and built the responsive React 19 storefront UI.'
        ],
        specs: [
            { label: 'Role', value: 'Sole Full-Stack Engineer' },
            { label: 'Apps', value: 'users · products · cart · orders (ecommerce_backend)' },
            { label: 'Status', value: 'Source Only — Public Demo Not Yet Deployed' }
        ],
        live: '',
        repo: 'https://github.com/Kidkasam/ecommerce'
    }
};

export const BLENDER_WORKS = [
    {
        id: 'game-project',
        index: '01',
        category: 'Hard-Surface Modeling',
        title: 'Quadruped Mech Drone',
        description: 'Spherical quadruped mech modeled and textured in Blender 5.2 with twin side cannons, brushed metallic wear, and an emissive optic core.',
        stats: ['35.2k verts', '70.1k tris', '8 materials', 'EEVEE / Cycles'],
        blendFile: 'assets/blender/game_project.blend',
        blendName: 'game_project.blend',
        blendSize: '519 KB',
        views: [
            {
                id: 'render',
                label: 'Studio Render',
                src: 'assets/blender/game_project_render.webp',
                width: 1280,
                height: 720,
                alt: 'Cycles studio render of Quadruped Mech Drone'
            },
            {
                id: 'viewport',
                label: 'Viewport',
                src: 'assets/blender/game_project_viewport.webp',
                width: 1024,
                height: 538,
                alt: 'Blender 5.2 viewport capture of Quadruped Mech Drone'
            }
        ]
    },
    {
        id: 'phil-walk-cycle',
        index: '02',
        category: 'Character Animation & Lighting',
        title: 'Phil — Walk Cycle Study',
        description: '24-frame walk-cycle pose and studio lighting setup using the Phil character rig in Blender Cycles. Full .blend source file included.',
        stats: ['33.8k verts', '45.7k tris', '24 frames', '24 materials', 'Cycles'],
        blendFile: 'assets/blender/phil.blend',
        blendName: 'phil.blend',
        blendSize: '14.2 MB',
        views: [
            {
                id: 'gif',
                label: 'Walk Cycle GIF',
                src: 'assets/blender/phil_walkcycle.gif',
                width: 640,
                height: 360,
                alt: 'Looping Cycles walk-cycle GIF of Phil character'
            }
        ]
    }
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function classifyContactResponse(ok, result = {}) {
    const rawSuccess = result && result.success;
    const isSuccess = ok && (rawSuccess === true || rawSuccess === 'true');
    const serverMessage = typeof result?.message === 'string' ? result.message.trim() : '';

    if (isSuccess) {
        return { status: 'success', message: serverMessage };
    }

    if (/activat/i.test(serverMessage)) {
        return {
            status: 'activation',
            message: `One-time setup needed: FormSubmit sent an activation link to ${EMAIL_ADDRESS}. Click "Activate Form" in that email, then resend.`
        };
    }

    if (/web server|html file/i.test(serverMessage)) {
        return {
            status: 'error',
            message: `Open the site over HTTP/HTTPS (not file://) so FormSubmit can deliver messages to ${EMAIL_ADDRESS}.`
        };
    }

    return {
        status: 'error',
        message: serverMessage || `Delivery failed. Please email ${EMAIL_ADDRESS} directly.`
    };
}

export function validateContactPayload({ name = '', email = '', message = '', honey = '' } = {}) {
    if (String(honey).trim().length > 0) {
        return { valid: false, isBot: true, fieldErrors: {}, error: 'Spam check triggered.' };
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim();
    const cleanMessage = String(message).trim();
    const fieldErrors = {};

    if (cleanName.length < 2) {
        fieldErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(cleanEmail)) {
        fieldErrors.email = 'Please enter a valid email address.';
    }
    if (cleanMessage.length < 10) {
        fieldErrors.message = 'Please enter a short message (at least 10 characters).';
    }

    const valid = Object.keys(fieldErrors).length === 0;
    return {
        valid,
        isBot: false,
        fieldErrors,
        error: valid ? '' : Object.values(fieldErrors)[0],
        cleaned: { name: cleanName, email: cleanEmail, message: cleanMessage }
    };
}
