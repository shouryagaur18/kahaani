const bcrypt = require('bcryptjs');
const { initDb, query, queryOne } = require('../config/db');

async function seed() {
  await initDb();
  console.log(' Starting database seed process...');

  // Seed Admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const adminUser = await queryOne('SELECT id FROM users WHERE email = ?', ['admin@kahaani.com']);
  let adminId = adminUser ? adminUser.id : null;

  if (!adminId) {
    const res = await query(
      `INSERT INTO users (name, username, email, password, role, bio, favorite_quote) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        'Kahaani Editor',
        'kahaani_admin',
        'admin@kahaani.com',
        adminPassword,
        'admin',
        'Curating warmth, human connection, and quiet memories over coffee.',
        'Stories are the quiet light we leave behind.'
      ]
    );
    adminId = res.insertId;
  }

  // Seed Demo Authors
  const demoAuthors = [
    {
      name: 'Aarav Sharma',
      username: 'aarav_wanderer',
      email: 'aarav@kahaani.com',
      bio: 'Photographer and slow traveler exploring mountain villages & vintage cafes.',
      quote: 'Not all those who wander are lost, some are drinking warm chai.'
    },
    {
      name: 'Ananya Roy',
      username: 'ananya_reads',
      email: 'ananya@kahaani.com',
      bio: 'Literature enthusiast, tea lover, and collector of vintage postcards.',
      quote: 'A room without books is like a body without a soul.'
    },
    {
      name: 'Devansh Verma',
      username: 'devansh_v',
      email: 'devansh@kahaani.com',
      bio: 'Writer, coffee brewing nerd, and chronicler of everyday urban quietness.',
      quote: 'Peace is found in small morning rituals.'
    }
  ];

  const authorIds = [adminId];

  for (const author of demoAuthors) {
    const existing = await queryOne('SELECT id FROM users WHERE email = ?', [author.email]);
    if (existing) {
      authorIds.push(existing.id);
    } else {
      const res = await query(
        `INSERT INTO users (name, username, email, password, role, bio, favorite_quote) 
         VALUES (?, ?, ?, ?, 'user', ?, ?)`,
        [author.name, author.username, author.email, userPassword, author.bio, author.quote]
      );
      authorIds.push(res.insertId);
    }
  }

  // Check categories & moods exist
  const travelCategory = await queryOne('SELECT id FROM categories WHERE slug = "travel-stories"');
  const hiddenPlacesCategory = await queryOne('SELECT id FROM categories WHERE slug = "hidden-places"');
  const cozyReadsCategory = await queryOne('SELECT id FROM categories WHERE slug = "cozy-reads"');
  const lifeLessonsCategory = await queryOne('SELECT id FROM categories WHERE slug = "life-lessons"');
  const motivationalCategory = await queryOne('SELECT id FROM categories WHERE slug = "motivational"');
  const personalCategory = await queryOne('SELECT id FROM categories WHERE slug = "personal-experiences"');

  const peacefulMood = await queryOne('SELECT id FROM moods WHERE slug = "peaceful"');
  const heartwarmingMood = await queryOne('SELECT id FROM moods WHERE slug = "heartwarming"');
  const adventurousMood = await queryOne('SELECT id FROM moods WHERE slug = "adventurous"');

  const storiesCount = await queryOne('SELECT COUNT(*) as count FROM stories');
  if (storiesCount && storiesCount.count > 0) {
    console.log(' Stories table already contains seeded stories.');
    return;
  }

  // Seed sample stories
  const sampleStories = [
    {
      author_id: authorIds[1], // Aarav
      title: 'A Rain-Soaked Afternoon in Landour’s Hidden Bakery',
      subtitle: 'Listening to the rustle of pine trees with cinnamon tea and old wood fires.',
      content: `<p>The clouds rolled in over the Mussoorie hills around 3 PM, turning the valley into an ocean of mist. Landour has a way of stopping time. Walking up the steep winding path past the historic Char Dukan, the scent of wet pine bark filled the crisp mountain air.</p><p>Tucked away near the old cantonment church stands Prakash Bakery. Inside, the brass tea kettles sizzle softly against the wooden walls. I sat near the window sill, watching fat raindrops hit the tin roof while sipping warm cinnamon tea. An elder local sat in the corner reading Ruskin Bond, occasionally looking up to smile at passing strays.</p><blockquote>"In the quiet of the hills, you do not just hear nature—you hear your own thoughts finally settling down like fallen leaves."</blockquote><p>If you ever find yourself wandering near Dehradun, take the quiet road up to Landour. Don't rush. Order a slice of warm apple pie, lean back, and let the mountain rain tell you stories older than memory itself.</p>`,
      cover_image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      category_id: hiddenPlacesCategory ? hiddenPlacesCategory.id : 2,
      mood_id: peacefulMood ? peacefulMood.id : 4,
      tags: 'Landour, Mountains, Solitude, Himalayas, Chai',
      country: 'India',
      state: 'Uttarakhand',
      city: 'Landour',
      latitude: 30.4598,
      longitude: 78.0934,
      reading_time: 4,
      is_featured: 1,
      likes_count: 42,
      views_count: 280
    },
    {
      author_id: authorIds[2], // Ananya
      title: 'The Lost Art of Writing Letters by Hand',
      subtitle: 'Why ink, paper, and slow thought still hold the warmest human connections.',
      content: `<p>Last Sunday, while clearing out an old wooden chest in my grandmother's attic in Kolkata, I stumbled upon a bundle of yellowed aerogrammes tied with a frayed blue ribbon. They were letters written between my grandparents during the monsoon of 1968.</p><p>As I touched the textured paper and read the delicate fountain pen script, I realized how much we have traded for instant messaging. A text message arrives in milliseconds, but a letter carries the physical presence of the sender—the slight blotch where the pen lingered, the crease of the paper, the signature written with intentional care.</p><p>I bought a bottle of Sepia ink and a glass dip pen that evening. Writing a letter forces you to slow down your racing thoughts. You cannot hit backspace on paper; you must mean every word you write.</p>`,
      cover_image: 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=1200&q=80',
      category_id: cozyReadsCategory ? cozyReadsCategory.id : 8,
      mood_id: heartwarmingMood ? heartwarmingMood.id : 8,
      tags: 'Nostalgia, Letters, Writing, Memory, SlowLiving',
      country: 'India',
      state: 'West Bengal',
      city: 'Kolkata',
      latitude: 22.5726,
      longitude: 88.3639,
      reading_time: 5,
      is_featured: 0,
      likes_count: 35,
      views_count: 195
    },
    {
      author_id: authorIds[3], // Devansh
      title: 'Midnight Coffee in Kyoto’s Narrow Gion Alleys',
      subtitle: 'Discovering a 60-year-old Jazz Kissaten hidden behind paper lanterns.',
      content: `<p>The rain in Kyoto during November feels like a soft whisper. Walking down the cobblestone lanes of Gion after the main crowds had dispersed, a low saxophone melody filtered out from beneath a wooden Noren curtain.</p><p>Inside Jazz Cafe Yamatoya, time has stood still since 1970. Heavy mahogany tables, thousands of vintage vinyl records stacked floor to ceiling, and an old siphon brewer bubbling slowly on the counter. The master, a soft-spoken man in his seventies, poured a rich dark roast without saying a word.</p><p>Here, music and coffee are treated with sacred patience. Nobody was looking at phones. Everyone was immersed in the crackle of vinyl and the dark chocolate notes of roasted beans.</p>`,
      cover_image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
      category_id: travelCategory ? travelCategory.id : 1,
      mood_id: adventurousMood ? adventurousMood.id : 7,
      tags: 'Kyoto, Japan, Coffee, Jazz, Travel',
      country: 'Japan',
      state: 'Kansai',
      city: 'Kyoto',
      latitude: 35.0037,
      longitude: 135.7772,
      reading_time: 6,
      is_featured: 0,
      likes_count: 58,
      views_count: 410
    },
    {
      author_id: authorIds[0], // Admin
      title: 'What My Grandfather Taught Me About Quiet Resilience',
      subtitle: 'Lessons learned sitting under the ancient mango tree during summer evenings.',
      content: `<p>My grandfather spent fifty years farming a small patch of land in Kerala. He never raised his voice, never rushed his meals, and never complained about bad harvests. When storm rains flooded our courtyard, he would sit quietly on the wooden veranda, sipping black pepper tea, watching the rising waters with complete calm.</p><p>'The trees that bend with the wind,' he used to say, 'are the ones that stand tall when the sun comes back out tomorrow.'</p><p>In our hyper-connected world where every crisis feels immediate and overwhelming, his quiet philosophy remains my anchor. Resilience is not about fighting every wave; it is about knowing how to float until the tide turns.</p>`,
      cover_image: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80',
      category_id: lifeLessonsCategory ? lifeLessonsCategory.id : 7,
      mood_id: heartwarmingMood ? heartwarmingMood.id : 8,
      tags: 'Wisdom, Family, LifeLessons, Peace',
      country: 'India',
      state: 'Kerala',
      city: 'Wayanad',
      latitude: 11.6854,
      longitude: 76.1320,
      reading_time: 4,
      is_featured: 0,
      likes_count: 49,
      views_count: 320
    }
  ];

  for (const story of sampleStories) {
    await query(
      `INSERT INTO stories 
       (author_id, title, subtitle, content, cover_image, category_id, mood_id, tags, country, state, city, latitude, longitude, reading_time, is_featured, likes_count, views_count, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
      [
        story.author_id, story.title, story.subtitle, story.content, story.cover_image,
        story.category_id, story.mood_id, story.tags, story.country, story.state, story.city,
        story.latitude, story.longitude, story.reading_time, story.is_featured, story.likes_count, story.views_count
      ]
    );
  }

  console.log(' Database seed completed successfully!');
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}

module.exports = { seed };
