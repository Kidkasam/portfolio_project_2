// Pure data and domain helpers shared by the portfolio UI and unit tests.
// All project, experience, and education facts are verified from kidus_CV.pdf and the live GitHub repositories.

export const EMAIL_ADDRESS = 'kidus6135@gmail.com';
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_ADDRESS}`;

export const EXPERIENCE_DATA = [
    {
        period: '2026 – Present',
        role: '3D Artist & Animator',
        org: 'Independent Blender Projects',
        location: 'Addis Ababa, Ethiopia · Remote',
        highlights: [
            'Modeled hard-surface assets and animated rigged walk-cycle scenes in Blender 5.2 (Cycles / EEVEE).'
        ],
        tags: ['Blender', 'Hard-Surface', 'Rigging', 'Cycles']
    },
    {
        period: '2024 – Present',
        role: 'Backend & Full-Stack Developer',
        org: 'Independent & Team Software Projects',
        location: 'Addis Ababa, Ethiopia · Remote',
        highlights: [
            "Built PostGIS imports, Docker/Render config, Redis caching, Sanctum RBAC, and capacity checks on Ma'ed and ADAR Hotels.",
            'Built Django REST APIs for EdgeForge (live) and Kfits (GitHub) with JWT/OTP auth, query tuning, and Stripe checkout.'
        ],
        tags: ['Django', 'DRF', 'Laravel', 'PHP', 'React', 'PostgreSQL', 'PostGIS', 'MySQL', 'Redis', 'Docker', 'JWT', 'Sanctum']
    },
    {
        period: '2023 – 2028 (Expected)',
        role: 'B.Sc. in Software Engineering',
        org: 'Adama Science and Technology University (ASTU)',
        location: 'Adama, Ethiopia',
        highlights: [
            'Backend systems, relational databases, and web architecture.',
            'English (Professional).'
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
        description: "Local dining discovery app (Ma'ed / ማዕድ) with GPS search, Mapbox, and deals.",
        ownershipRole: 'Core Contributor (83 / 100 latest commits)',
        ownershipItems: [
            'Batch upserts and bulk PostGIS imports.',
            'Docker, dynamic port, and Render config.',
            'Vercel SPA rewrites and Google OAuth API URL.',
            'Resend email, password reset, README.'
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
        description: 'Multi-hotel booking app (ADAR Hotels) with 4 user roles.',
        ownershipRole: 'Backend Contributor (10 / 100 latest commits)',
        ownershipItems: [
            'Active-hotel and room-capacity checks.',
            'Guest store, show, and cancel flows.',
            'User-scoped reservation index.',
            'Super Admin endpoint and email validation fixes.'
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
        description: 'Trade journal and analytics app (React + Django).',
        ownershipRole: 'Sole Author (Kidkasam/edgeforge)',
        ownershipItems: [
            'Django API, PnL/pip service, selectors, filters.',
            'Auth: JWT, email verify, 6-digit OTP reset.',
            'React + Recharts UI deployed on Vercel / Render.'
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
        description: 'Menswear store (Django REST + React 19). Source only.',
        ownershipRole: 'Sole Author (Kidkasam/ecommerce)',
        ownershipItems: [
            'Catalog, inventory, cart, and order apps.',
            'SimpleJWT auth and OTP verification.',
            'Stripe integration and React 19 UI.'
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
        description: 'Hard-surface mech modeled in Blender 5.2 with twin cannons and emissive optic core.',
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
        description: '24-frame walk-cycle animation using the Phil rig in Cycles.',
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
    },
    {
        id: 'modeling-pack',
        index: '03',
        category: 'Clay Study Pack',
        title: 'Hard-Surface Modeling Pack',
        description: '7 curated props (headphones, trumpet, soda can, apple, keyboard, mouse, handheld) in studio clay.',
        stats: ['7 props', '8.2k base verts', '15.7k base tris', 'Cycles'],
        blendFile: 'assets/blender/modeling_pack.blend',
        blendName: 'modeling_pack.blend',
        blendSize: '332 KB',
        views: [
            {
                id: 'render',
                label: 'Clay Lineup',
                src: 'assets/blender/modeling_pack_render.webp',
                width: 1280,
                height: 720,
                alt: 'Studio clay lineup render of 7 curated Blender props'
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
        fieldErrors.name = 'Enter your name.';
    }
    if (!EMAIL_RE.test(cleanEmail)) {
        fieldErrors.email = 'Enter a valid email.';
    }
    if (cleanMessage.length < 10) {
        fieldErrors.message = 'Write at least 10 characters.';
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
