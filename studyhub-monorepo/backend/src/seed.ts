import { connect, connection, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 
  'mongodb://studyhub:studyhub_secret@localhost:27017/studyhub?authSource=admin';

async function seed() {
  console.log('🌱 Starting database seeding...');
  
  try {
    await connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }

    // Clear existing data
    await db.collection('users').deleteMany({});
    await db.collection('grades').deleteMany({});
    await db.collection('subjects').deleteMany({});
    await db.collection('chapters').deleteMany({});
    await db.collection('resources').deleteMany({});
    await db.collection('questions').deleteMany({});
    await db.collection('answers').deleteMany({});
    await db.collection('bookings').deleteMany({});
    await db.collection('payouts').deleteMany({});
    console.log('✅ Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const tutorPassword = await bcrypt.hash('Tutor123!', 10);
    const contributorPassword = await bcrypt.hash('Contributor123!', 10);
    const studentPassword = await bcrypt.hash('Student123!', 10);
    const modPassword = await bcrypt.hash('Moderator123!', 10);

    const adminId = new Types.ObjectId();
    const tutorId = new Types.ObjectId();
    const contributorId = new Types.ObjectId();
    const studentId = new Types.ObjectId();
    const modId = new Types.ObjectId();

    await db.collection('users').insertMany([
      {
        _id: adminId,
        email: 'admin@studyhub.com',
        password: hashedPassword,
        role: 'Admin',
        subscriptionPlan: 'Premium',
        isVerified: true,
        firstName: 'Admin',
        lastName: 'User',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: tutorId,
        email: 'tutor@studyhub.com',
        password: tutorPassword,
        role: 'Tutor',
        subscriptionPlan: 'Premium',
        isVerified: true,
        firstName: 'John',
        lastName: 'Tutor',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: contributorId,
        email: 'contributor@studyhub.com',
        password: contributorPassword,
        role: 'Contributor',
        subscriptionPlan: 'Base',
        isVerified: true,
        firstName: 'Jane',
        lastName: 'Contributor',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: studentId,
        email: 'student@studyhub.com',
        password: studentPassword,
        role: 'Student',
        subscriptionPlan: 'Base',
        isVerified: false,
        firstName: 'Alex',
        lastName: 'Student',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: modId,
        email: 'moderator@studyhub.com',
        password: modPassword,
        role: 'Moderator',
        subscriptionPlan: 'Premium',
        isVerified: true,
        firstName: 'Mod',
        lastName: 'Erator',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log('✅ Created users');

    // Create grades
    const grade10Id = new Types.ObjectId();
    const grade11Id = new Types.ObjectId();
    const grade12Id = new Types.ObjectId();

    await db.collection('grades').insertMany([
      { _id: grade10Id, name: 'Grade 10', description: 'Sophomore year', order: 1, createdAt: new Date(), updatedAt: new Date() },
      { _id: grade11Id, name: 'Grade 11', description: 'Junior year', order: 2, createdAt: new Date(), updatedAt: new Date() },
      { _id: grade12Id, name: 'Grade 12', description: 'Senior year', order: 3, createdAt: new Date(), updatedAt: new Date() },
    ]);
    console.log('✅ Created grades');

    // Create subjects
    const mathId = new Types.ObjectId();
    const physicsId = new Types.ObjectId();
    const chemistryId = new Types.ObjectId();
    const biologyId = new Types.ObjectId();

    await db.collection('subjects').insertMany([
      { _id: mathId, name: 'Mathematics', description: 'Algebra, Geometry, Calculus', gradeId: grade10Id, order: 1, createdAt: new Date(), updatedAt: new Date() },
      { _id: physicsId, name: 'Physics', description: 'Mechanics, Thermodynamics, Optics', gradeId: grade10Id, order: 2, createdAt: new Date(), updatedAt: new Date() },
      { _id: chemistryId, name: 'Chemistry', description: 'Organic and Inorganic Chemistry', gradeId: grade11Id, order: 1, createdAt: new Date(), updatedAt: new Date() },
      { _id: biologyId, name: 'Biology', description: 'Cell Biology, Genetics, Ecology', gradeId: grade11Id, order: 2, createdAt: new Date(), updatedAt: new Date() },
    ]);
    console.log('✅ Created subjects');

    // Create chapters
    const algebraId = new Types.ObjectId();
    const geometryId = new Types.ObjectId();
    const mechanicsId = new Types.ObjectId();

    await db.collection('chapters').insertMany([
      { _id: algebraId, name: 'Algebra Fundamentals', description: 'Linear equations and inequalities', subjectId: mathId, order: 1, createdAt: new Date(), updatedAt: new Date() },
      { _id: geometryId, name: 'Euclidean Geometry', description: 'Points, lines, and shapes', subjectId: mathId, order: 2, createdAt: new Date(), updatedAt: new Date() },
      { _id: mechanicsId, name: 'Classical Mechanics', description: 'Newton\'s laws and motion', subjectId: physicsId, order: 1, createdAt: new Date(), updatedAt: new Date() },
    ]);
    console.log('✅ Created chapters');

    // Create resources
    await db.collection('resources').insertMany([
      {
        _id: new Types.ObjectId(),
        title: 'Algebra Practice Test',
        description: 'Comprehensive practice test covering linear equations',
        gradeId: grade10Id,
        subjectId: mathId,
        chapterId: algebraId,
        type: 'Test',
        filePath: '/uploads/algebra-test.pdf',
        contributorId: contributorId,
        status: 'Approved',
        engagementCount: 150,
        isReported: false,
        isPremium: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new Types.ObjectId(),
        title: 'Geometry Notes',
        description: 'Detailed notes on Euclidean geometry concepts',
        gradeId: grade10Id,
        subjectId: mathId,
        chapterId: geometryId,
        type: 'Note',
        filePath: '/uploads/geometry-notes.pdf',
        contributorId: contributorId,
        status: 'Approved',
        engagementCount: 230,
        isReported: false,
        isPremium: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new Types.ObjectId(),
        title: 'Physics Mind Map',
        description: 'Visual overview of classical mechanics',
        gradeId: grade10Id,
        subjectId: physicsId,
        chapterId: mechanicsId,
        type: 'MindMap',
        filePath: '/uploads/physics-mindmap.png',
        contributorId: contributorId,
        status: 'Pending',
        engagementCount: 0,
        isReported: false,
        isPremium: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log('✅ Created resources');

    // Create questions
    const questionId = new Types.ObjectId();
    await db.collection('questions').insertMany([
      {
        _id: questionId,
        title: 'How to solve quadratic equations?',
        content: 'I am struggling with solving quadratic equations using the quadratic formula. Can someone explain the steps?',
        authorId: studentId,
        subjectId: mathId,
        chapterId: algebraId,
        upvotes: 5,
        upvotedBy: [],
        isReported: false,
        isResolved: false,
        isPriority: false,
        tags: ['algebra', 'quadratic'],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log('✅ Created questions');

    // Create answers
    await db.collection('answers').insertOne({
      _id: new Types.ObjectId(),
      content: 'The quadratic formula is x = (-b ± √(b²-4ac)) / 2a. First identify a, b, and c from your equation ax² + bx + c = 0, then substitute these values into the formula.',
      questionId: questionId,
      authorId: tutorId,
      upvotes: 3,
      upvotedBy: [],
      isAccepted: true,
      isReported: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created answers');

    // Create a sample booking
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    
    await db.collection('bookings').insertOne({
      _id: new Types.ObjectId(),
      studentId: studentId,
      tutorId: tutorId,
      sessionDateTime: futureDate,
      status: 'Confirmed',
      notes: 'Help with algebra homework',
      durationMinutes: 60,
      subjectId: mathId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created sample booking');

    console.log('\n🎉 Database seeding completed successfully!\n');
    console.log('Test accounts:');
    console.log('  Admin:       admin@studyhub.com / Admin123!');
    console.log('  Moderator:   moderator@studyhub.com / Moderator123!');
    console.log('  Tutor:       tutor@studyhub.com / Tutor123!');
    console.log('  Contributor: contributor@studyhub.com / Contributor123!');
    console.log('  Student:     student@studyhub.com / Student123!');
    
    await connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await connection.close();
    process.exit(1);
  }
}

seed();

