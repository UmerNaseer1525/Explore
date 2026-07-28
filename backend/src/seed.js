const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { db } = require('./database');

const RECOMMENDATIONS = [
  ['Lahore', 'Experience the cultural heart of Pakistan with historic monuments, vibrant food streets, and the magnificent Badshahi Mosque.', 'Punjab', 1, ['culture', 'food', 'history', 'cities']],
  ['Islamabad', "Visit Pakistan's beautiful capital city with its stunning Faisal Mosque, lush green Margalla Hills, and modern cityscape.", 'Federal Territory', 1, ['nature', 'cities', 'relaxation', 'culture']],
  ['Murree', 'Explore this popular hill station with pine forests, cool climate, and fun activities like chairlift rides and hiking trails.', 'Punjab', 0, ['mountains', 'nature', 'adventure', 'relaxation']],
  ['Hunza Valley', 'Discover breathtaking mountain landscapes, serene lakes, ancient forts, and the famous Attabad Lake in this northern paradise.', 'Gilgit-Baltistan', 1, ['mountains', 'nature', 'adventure', 'photography']],
  ['Swat Valley', "Experience the 'Switzerland of Pakistan' with lush green meadows, crystal clear rivers, and beautiful mountainous terrain.", 'Khyber Pakhtunkhwa', 1, ['mountains', 'nature', 'adventure', 'photography']],
  ['Naran Kaghan', 'Visit stunning valleys with alpine lakes, waterfalls, and the famous Saiful Muluk Lake surrounded by snow-capped peaks.', 'Khyber Pakhtunkhwa', 0, ['mountains', 'nature', 'adventure', 'photography']],
  ['Karachi', 'Explore Pakistan\'s largest city with beautiful beaches, bustling markets, historic architecture, and delicious seafood cuisine.', 'Sindh', 1, ['beaches', 'food', 'cities', 'culture']],
  ['Mohenjo-daro', 'Visit one of the world\'s oldest civilizations and explore the archaeological ruins of this ancient Indus Valley city.', 'Sindh', 1, ['history', 'culture', 'photography']],
  ['Taxila', 'Discover the ancient Buddhist archaeological site with ruins dating back to the Gandhara civilization and fascinating museums.', 'Punjab', 0, ['history', 'culture', 'photography']],
  ['Skardu', 'Experience the tranquil beauty of this high-altitude desert valley with majestic mountains, serene lakes, and historic forts.', 'Gilgit-Baltistan', 1, ['mountains', 'nature', 'adventure', 'photography', 'relaxation']],
  ['Quetta', "Visit the 'Fruit Garden of Pakistan' known for its mild climate, fruit orchards, and natural beauty surrounded by mountains.", 'Balochistan', 1, ['nature', 'food', 'culture', 'mountains']],
  ['Kalash Valley', 'Discover the unique culture, colorful festivals, and beautiful landscapes of the ancient Kalash people in these remote valleys.', 'Khyber Pakhtunkhwa', 0, ['culture', 'adventure', 'nature', 'photography']],
];

const SAFETY_DATA = {
  guidelines: {
    'General Safety': [
      'Always inform someone about your travel plans',
      'Keep copies of important documents',
      'Stay aware of your surroundings',
    ],
    Health: [
      'Drink bottled or boiled water',
      'Use mosquito repellent in rural areas',
      'Carry a basic first aid kit',
    ],
    Transportation: [
      'Use registered taxi services',
      'Avoid traveling alone at night',
      'Keep emergency contacts handy',
    ],
  },
  emergencyContacts: [
    { id: '1', title: 'Rescue 1122', number: '1122' },
    { id: '2', title: 'Police Emergency', number: '15' },
  ],
};

function seed() {
  const admin = db.prepare('SELECT uid FROM users WHERE email = ?').get('admin@gmail.com');
  if (!admin) {
    db.prepare(`INSERT INTO users (uid, email, password_hash, name, age, role, created_at, quiz_completed)
      VALUES (?,?,?,?,?,?,?,?)`).run(
      uuidv4(), 'admin@gmail.com', bcrypt.hashSync('admin123', 10),
      'Admin', '30', 'admin', Date.now(), 1
    );
    console.log('Seeded admin user: admin@gmail.com / admin123');
  }

  const recCount = db.prepare('SELECT COUNT(*) as c FROM recommendations').get().c;
  if (recCount === 0) {
    const insert = db.prepare(`INSERT INTO recommendations (name, description, image_url, region, featured, interests) VALUES (?,?,?,?,?,?)`);
    for (const [name, desc, region, featured, interests] of RECOMMENDATIONS) {
      insert.run(name, desc, '/api/placeholder/400/320', region, featured, JSON.stringify(interests));
    }
    console.log('Seeded 12 recommendations');
  } else {
    for (const [name, , , , interests] of RECOMMENDATIONS) {
      db.prepare('UPDATE recommendations SET interests = ? WHERE name = ? AND (interests IS NULL OR interests = \'[]\')')
        .run(JSON.stringify(interests), name);
    }
  }

  const safety = db.prepare('SELECT id FROM safety_data WHERE id = ?').get('safetyData');
  if (!safety) {
    db.prepare('INSERT INTO safety_data (id, json_data) VALUES (?,?)').run('safetyData', JSON.stringify(SAFETY_DATA));
    console.log('Seeded safety guidelines');
  }
}

module.exports = { seed };
