require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const SALT_ROUNDS = 10;

const mentors = [
  {
    name: 'Arjun Sharma',
    email: 'arjun@mentorque.com',
    password: 'Mentor@123',
    tags: ['tech', 'big_tech', 'senior_developer'],
    description: 'Senior Software Engineer at Google with 8 years experience. Ex-Amazon. Strong in system design and DSA.',
    metadata: { tags: ['big_tech', 'senior_developer', 'good_communication'], company: 'Google', domain: 'Software Engineering', description: 'Specializes in FAANG interview prep, resume building, and system design.' }
  },
  {
    name: 'Priya Mehta',
    email: 'priya@mentorque.com',
    password: 'Mentor@123',
    tags: ['non_tech', 'good_communication'],
    description: 'Career coach and ex-recruiter at Microsoft. Expert in job market trends and career pivots.',
    metadata: { tags: ['good_communication', 'career_coach'], company: 'Microsoft', domain: 'Career Coaching', description: 'Helps professionals navigate job markets, LinkedIn optimization, and career pivots.' }
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@mentorque.com',
    password: 'Mentor@123',
    tags: ['tech', 'big_tech'],
    description: 'Staff Engineer at Meta with expertise in ML/AI. IIT graduate with strong interview coaching skills.',
    metadata: { tags: ['big_tech', 'senior_developer'], company: 'Meta', domain: 'Machine Learning', description: 'Expert in ML interviews, research roles, and tech leadership.' }
  },
  {
    name: 'Sneha Patel',
    email: 'sneha@mentorque.com',
    password: 'Mentor@123',
    tags: ['tech', 'good_communication', 'ireland'],
    description: 'Product Manager at Stripe (Dublin). Expert in product strategy, stakeholder management, and job market in Ireland/Europe.',
    metadata: { tags: ['good_communication', 'ireland'], company: 'Stripe', domain: 'Product Management', description: 'Guides users on PM roles, European job market, and product thinking.' }
  },
  {
    name: 'Vikram Nair',
    email: 'vikram@mentorque.com',
    password: 'Mentor@123',
    tags: ['tech', 'senior_developer'],
    description: 'Principal Engineer at a public company. Extensive experience with distributed systems, cloud architecture.',
    metadata: { tags: ['senior_developer', 'public_company'], company: 'Infosys (Public)', domain: 'Cloud Architecture', description: 'Expert in cloud-native architectures, microservices, and senior engineering roles.' }
  },
];

const users = [
  {
    name: 'Amit Kumar',
    email: 'amit@example.com',
    password: 'User@123',
    tags: ['tech', 'asks_a_lot_of_questions'],
    description: 'Software developer with 2 years experience looking to crack FAANG. Strong in JavaScript, learning system design.',
  },
  {
    name: 'Neha Singh',
    email: 'neha@example.com',
    password: 'User@123',
    tags: ['non_tech', 'good_communication'],
    description: 'MBA graduate looking to transition into product management. Strong communication skills, seeking guidance on PM interviews.',
  },
  {
    name: 'Ravi Teja',
    email: 'ravi@example.com',
    password: 'User@123',
    tags: ['tech'],
    description: 'Backend developer with Python & Django. Targeting ML engineering roles at top companies.',
  },
  {
    name: 'Pooja Desai',
    email: 'pooja@example.com',
    password: 'User@123',
    tags: ['tech', 'good_communication'],
    description: 'Full stack developer, 3 years experience. Looking to improve resume and negotiate better salary.',
  },
  {
    name: 'Kiran Rao',
    email: 'kiran@example.com',
    password: 'User@123',
    tags: ['non_tech'],
    description: 'Marketing professional looking to understand tech product roles and transition into growth marketing at tech companies.',
  },
  {
    name: 'Suresh Babu',
    email: 'suresh@example.com',
    password: 'User@123',
    tags: ['tech', 'asks_a_lot_of_questions'],
    description: 'Data scientist with 1 year experience. Looking for mock interviews for data science roles at big tech.',
  },
  {
    name: 'Divya Krishnan',
    email: 'divya@example.com',
    password: 'User@123',
    tags: ['tech'],
    description: 'Android developer targeting Google and other FAANG companies. Needs resume review and interview prep.',
  },
  {
    name: 'Mohit Agarwal',
    email: 'mohit@example.com',
    password: 'User@123',
    tags: ['non_tech', 'good_communication'],
    description: 'Sales professional looking to pivot into a customer success role at SaaS companies.',
  },
  {
    name: 'Ananya Iyer',
    email: 'ananya@example.com',
    password: 'User@123',
    tags: ['tech'],
    description: 'DevOps engineer with AWS expertise, targeting senior cloud architect roles.',
  },
  {
    name: 'Farhan Sheikh',
    email: 'farhan@example.com',
    password: 'User@123',
    tags: ['tech', 'asks_a_lot_of_questions'],
    description: 'Recent CS graduate looking for first full-time job. Needs comprehensive job market guidance and resume help.',
  },
];

async function seed() {
  console.log('🌱 Starting database seed...\n');

  try {
    // 1. Create Admin
    console.log('Creating admin...');
    const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', SALT_ROUNDS);
    const { error: adminErr } = await supabase.from('users').upsert({
      name: process.env.ADMIN_NAME || 'Super Admin',
      email: process.env.ADMIN_EMAIL || 'admin@mentorque.com',
      password_hash: adminHash,
      role: 'admin',
      tags: [],
      description: 'System administrator',
    }, { onConflict: 'email' });
    if (adminErr) console.error('Admin error:', adminErr.message);
    else console.log('✅ Admin created');

    // 2. Create Mentors
    console.log('\nCreating mentors...');
    for (const mentor of mentors) {
      const hash = await bcrypt.hash(mentor.password, SALT_ROUNDS);
      const { data: mentorData, error: mErr } = await supabase
        .from('users')
        .upsert({
          name: mentor.name,
          email: mentor.email,
          password_hash: hash,
          role: 'mentor',
          tags: mentor.tags,
          description: mentor.description,
        }, { onConflict: 'email' })
        .select('id')
        .single();

      if (mErr) { console.error(`Mentor ${mentor.name} error:`, mErr.message); continue; }

      // Add mentor metadata
      const { error: metaErr } = await supabase
        .from('mentor_metadata')
        .upsert({ ...mentor.metadata, mentor_id: mentorData.id }, { onConflict: 'mentor_id' });

      if (metaErr) console.error(`Metadata error for ${mentor.name}:`, metaErr.message);
      else console.log(`✅ Mentor: ${mentor.name}`);
    }

    // 3. Create Users
    console.log('\nCreating users...');
    for (const user of users) {
      const hash = await bcrypt.hash(user.password, SALT_ROUNDS);
      const { error: uErr } = await supabase
        .from('users')
        .upsert({
          name: user.name,
          email: user.email,
          password_hash: hash,
          role: 'user',
          tags: user.tags,
          description: user.description,
        }, { onConflict: 'email' });

      if (uErr) console.error(`User ${user.name} error:`, uErr.message);
      else console.log(`✅ User: ${user.name}`);
    }

    console.log('\n🎉 Seed completed successfully!\n');
    console.log('📋 Login Credentials:');
    console.log('─────────────────────────────');
    console.log('ADMIN:  admin@mentorque.com / Admin@123');
    console.log('MENTOR: arjun@mentorque.com / Mentor@123');
    console.log('USER:   amit@example.com / User@123');
    console.log('─────────────────────────────');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
