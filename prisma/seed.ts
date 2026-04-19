import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.activity.deleteMany();
  await prisma.splitApproval.deleteMany();
  await prisma.splitAuditLog.deleteMany();
  await prisma.masterSplit.deleteMany();
  await prisma.compositionSplit.deleteMany();
  await prisma.approval.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.file.deleteMany();
  await prisma.collaborator.deleteMany();
  await prisma.releaseMetadata.deleteMany();
  await prisma.track.deleteMany();
  await prisma.project.deleteMany();
  await prisma.workspaceInvitation.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 12);

  // ===========================
  // INDIE ARTIST WORKSPACE
  // ===========================

  // Create indie artist user
  const indieArtist = await prisma.user.create({
    data: {
      email: 'nova@example.com',
      name: 'Nova Chen',
      passwordHash,
    },
  });

  // Create collaborator users
  const producer1 = await prisma.user.create({
    data: {
      email: 'alex@example.com',
      name: 'Alex Rivera',
      passwordHash,
    },
  });

  const engineer1 = await prisma.user.create({
    data: {
      email: 'sam@example.com',
      name: 'Sam Okafor',
      passwordHash,
    },
  });

  // Create indie workspace
  const indieWorkspace = await prisma.workspace.create({
    data: {
      name: "Nova's Studio",
      slug: 'nova-studio',
      description: 'AI-native indie artist workspace',
      members: {
        create: [
          { userId: indieArtist.id, role: 'OWNER' },
          { userId: producer1.id, role: 'CONTRIBUTOR' },
          { userId: engineer1.id, role: 'CONTRIBUTOR' },
        ],
      },
    },
  });

  // Create indie project 1 - Summer EP
  const summerEP = await prisma.project.create({
    data: {
      workspaceId: indieWorkspace.id,
      title: 'Summer Frequencies EP',
      artistName: 'Nova Chen',
      status: 'IN_PROGRESS',
      notes: 'Four-track EP exploring AI-generated melodic elements fused with organic instrumentation.',
    },
  });

  // Track 1 - Released single
  const track1 = await prisma.track.create({
    data: {
      projectId: summerEP.id,
      workingTitle: 'Digital Sunrise',
      bpm: 128,
      musicalKey: 'A Minor',
      tags: ['electronic', 'ambient', 'melodic'],
      mood: 'Uplifting',
      status: 'RELEASED',
    },
  });

  await prisma.releaseMetadata.create({
    data: {
      trackId: track1.id,
      primaryArtist: 'Nova Chen',
      songwriterCredits: 'Nova Chen, Alex Rivera',
      producerCredits: 'Alex Rivera',
      isExplicit: false,
      genre: 'Electronic',
      language: 'English',
      releaseDate: new Date('2024-06-15'),
      isrc: 'USRC12400001',
      hasArtwork: true,
      hasMaster: true,
      splitsFinalized: true,
      creditsCompleted: true,
      hasLyrics: true,
    },
  });

  // Add collaborators to track 1
  const collab1a = await prisma.collaborator.create({
    data: {
      trackId: track1.id,
      name: 'Nova Chen',
      email: 'nova@example.com',
      role: 'ARTIST',
      contributionType: 'Vocals, Toplining',
    },
  });

  const collab1b = await prisma.collaborator.create({
    data: {
      trackId: track1.id,
      name: 'Alex Rivera',
      email: 'alex@example.com',
      role: 'PRODUCER',
      contributionType: 'Production, Arrangement',
    },
  });

  // Add splits for track 1
  await prisma.masterSplit.createMany({
    data: [
      { trackId: track1.id, collaboratorId: collab1a.id, percentage: 60, approvalStatus: 'APPROVED' },
      { trackId: track1.id, collaboratorId: collab1b.id, percentage: 40, approvalStatus: 'APPROVED' },
    ],
  });

  await prisma.compositionSplit.createMany({
    data: [
      { trackId: track1.id, collaboratorId: collab1a.id, percentage: 50, approvalStatus: 'APPROVED' },
      { trackId: track1.id, collaboratorId: collab1b.id, percentage: 50, approvalStatus: 'APPROVED' },
    ],
  });

  // Track 2 - In review
  const track2 = await prisma.track.create({
    data: {
      projectId: summerEP.id,
      workingTitle: 'Neon Dreams',
      bpm: 122,
      musicalKey: 'F Major',
      tags: ['synth-pop', 'dreamy', 'nostalgic'],
      mood: 'Nostalgic',
      status: 'REVIEW',
    },
  });

  await prisma.releaseMetadata.create({
    data: {
      trackId: track2.id,
      primaryArtist: 'Nova Chen',
      genre: 'Pop',
      language: 'English',
      hasArtwork: true,
      hasMaster: true,
      splitsFinalized: false,
      creditsCompleted: false,
      hasLyrics: true,
    },
  });

  const collab2a = await prisma.collaborator.create({
    data: {
      trackId: track2.id,
      name: 'Nova Chen',
      email: 'nova@example.com',
      role: 'ARTIST',
      contributionType: 'Vocals, Lyrics',
    },
  });

  const collab2b = await prisma.collaborator.create({
    data: {
      trackId: track2.id,
      name: 'Sam Okafor',
      email: 'sam@example.com',
      role: 'ENGINEER',
      contributionType: 'Mixing',
    },
  });

  await prisma.masterSplit.createMany({
    data: [
      { trackId: track2.id, collaboratorId: collab2a.id, percentage: 70, approvalStatus: 'PENDING' },
      { trackId: track2.id, collaboratorId: collab2b.id, percentage: 30, approvalStatus: 'PENDING' },
    ],
  });

  // Track 3 - In progress
  const track3 = await prisma.track.create({
    data: {
      projectId: summerEP.id,
      workingTitle: 'Untitled Demo 3',
      bpm: 95,
      musicalKey: 'C Minor',
      tags: ['lo-fi', 'chill'],
      mood: 'Melancholic',
      status: 'IN_PROGRESS',
    },
  });

  await prisma.releaseMetadata.create({
    data: { trackId: track3.id },
  });

  // Track 4 - Idea
  const track4 = await prisma.track.create({
    data: {
      projectId: summerEP.id,
      workingTitle: 'Closing Track (TBD)',
      status: 'IDEA',
    },
  });

  await prisma.releaseMetadata.create({
    data: { trackId: track4.id },
  });

  // Add comments
  await prisma.comment.create({
    data: {
      trackId: track2.id,
      authorId: producer1.id,
      content: '@nova the vocal mix is sounding great! Just need some final tweaks on the low end.',
      mentions: ['nova'],
    },
  });

  await prisma.comment.create({
    data: {
      trackId: track2.id,
      authorId: indieArtist.id,
      content: "Thanks @alex! I'll review tonight and let you know.",
      mentions: ['alex'],
    },
  });

  // Add files
  await prisma.file.create({
    data: {
      trackId: track1.id,
      uploadedById: indieArtist.id,
      fileName: 'Digital_Sunrise_Master_v3.wav',
      category: 'AUDIO',
      version: 3,
      isCurrent: true,
      fileSize: 52428800,
      mimeType: 'audio/wav',
      storageKey: 'nova-studio/track1/audio_v3.wav',
      notes: 'Final master approved for release',
    },
  });

  await prisma.file.create({
    data: {
      trackId: track1.id,
      uploadedById: indieArtist.id,
      fileName: 'Digital_Sunrise_Cover.jpg',
      category: 'ARTWORK',
      version: 1,
      isCurrent: true,
      fileSize: 2097152,
      mimeType: 'image/jpeg',
      storageKey: 'nova-studio/track1/artwork_v1.jpg',
    },
  });

  await prisma.file.create({
    data: {
      trackId: track2.id,
      uploadedById: engineer1.id,
      fileName: 'Neon_Dreams_Mix_v2.wav',
      category: 'AUDIO',
      version: 2,
      isCurrent: true,
      fileSize: 48000000,
      mimeType: 'audio/wav',
      storageKey: 'nova-studio/track2/audio_v2.wav',
      notes: 'Updated mix with revised low end',
    },
  });

  // Add approval
  await prisma.approval.create({
    data: {
      trackId: track1.id,
      userId: indieArtist.id,
      status: 'APPROVED',
      notes: 'Sounds perfect!',
    },
  });

  // ===========================
  // SMALL LABEL WORKSPACE
  // ===========================

  // Create label users
  const labelOwner = await prisma.user.create({
    data: {
      email: 'label@example.com',
      name: 'Jordan Taylor',
      passwordHash,
    },
  });

  const labelAandR = await prisma.user.create({
    data: {
      email: 'anr@example.com',
      name: 'Morgan Lee',
      passwordHash,
    },
  });

  const artist1 = await prisma.user.create({
    data: {
      email: 'artist1@example.com',
      name: 'Skylar Moon',
      passwordHash,
    },
  });

  const artist2 = await prisma.user.create({
    data: {
      email: 'artist2@example.com',
      name: 'River James',
      passwordHash,
    },
  });

  // Create label workspace
  const labelWorkspace = await prisma.workspace.create({
    data: {
      name: 'Frequency Records',
      slug: 'frequency-records',
      description: 'Independent electronic music label',
      members: {
        create: [
          { userId: labelOwner.id, role: 'OWNER' },
          { userId: labelAandR.id, role: 'ADMIN' },
          { userId: artist1.id, role: 'CONTRIBUTOR' },
          { userId: artist2.id, role: 'CONTRIBUTOR' },
        ],
      },
    },
  });

  // Label Project 1 - Compilation
  const compilation = await prisma.project.create({
    data: {
      workspaceId: labelWorkspace.id,
      title: 'Frequency Vol. 1 - Various Artists',
      artistName: 'Various Artists',
      status: 'RELEASE_PREP',
      notes: 'Label compilation featuring new signings',
    },
  });

  // Compilation Track 1
  const compTrack1 = await prisma.track.create({
    data: {
      projectId: compilation.id,
      workingTitle: 'Midnight Protocol',
      bpm: 140,
      musicalKey: 'E Minor',
      tags: ['techno', 'dark', 'driving'],
      mood: 'Intense',
      status: 'APPROVED',
    },
  });

  await prisma.releaseMetadata.create({
    data: {
      trackId: compTrack1.id,
      primaryArtist: 'Skylar Moon',
      songwriterCredits: 'Skylar Moon',
      producerCredits: 'Skylar Moon',
      isExplicit: false,
      genre: 'Electronic',
      language: 'Instrumental',
      hasArtwork: true,
      hasMaster: true,
      splitsFinalized: true,
      creditsCompleted: true,
      hasLyrics: false,
    },
  });

  const compCollab1 = await prisma.collaborator.create({
    data: {
      trackId: compTrack1.id,
      name: 'Skylar Moon',
      email: 'artist1@example.com',
      role: 'ARTIST',
      contributionType: 'Production',
    },
  });

  await prisma.masterSplit.create({
    data: {
      trackId: compTrack1.id,
      collaboratorId: compCollab1.id,
      percentage: 100,
      approvalStatus: 'APPROVED',
    },
  });

  await prisma.compositionSplit.create({
    data: {
      trackId: compTrack1.id,
      collaboratorId: compCollab1.id,
      percentage: 100,
      approvalStatus: 'APPROVED',
    },
  });

  // Compilation Track 2
  const compTrack2 = await prisma.track.create({
    data: {
      projectId: compilation.id,
      workingTitle: 'Velvet Hours',
      bpm: 118,
      musicalKey: 'G Major',
      tags: ['house', 'deep', 'groovy'],
      mood: 'Smooth',
      status: 'REVIEW',
    },
  });

  await prisma.releaseMetadata.create({
    data: {
      trackId: compTrack2.id,
      primaryArtist: 'River James',
      genre: 'Electronic',
      hasArtwork: true,
      hasMaster: false,
      splitsFinalized: false,
    },
  });

  const compCollab2 = await prisma.collaborator.create({
    data: {
      trackId: compTrack2.id,
      name: 'River James',
      email: 'artist2@example.com',
      role: 'ARTIST',
      contributionType: 'Production, Vocals',
    },
  });

  await prisma.masterSplit.create({
    data: {
      trackId: compTrack2.id,
      collaboratorId: compCollab2.id,
      percentage: 100,
      approvalStatus: 'PENDING',
    },
  });

  // Label Project 2 - Single Release
  const singleProject = await prisma.project.create({
    data: {
      workspaceId: labelWorkspace.id,
      title: 'River James - Daydream Single',
      artistName: 'River James',
      status: 'IN_PROGRESS',
    },
  });

  const singleTrack = await prisma.track.create({
    data: {
      projectId: singleProject.id,
      workingTitle: 'Daydream',
      bpm: 108,
      musicalKey: 'D Major',
      tags: ['indie', 'electronic', 'vocal'],
      mood: 'Dreamy',
      status: 'IN_PROGRESS',
    },
  });

  await prisma.releaseMetadata.create({
    data: {
      trackId: singleTrack.id,
      primaryArtist: 'River James',
      releaseDate: new Date('2024-09-01'),
    },
  });

  // Add files to label tracks
  await prisma.file.create({
    data: {
      trackId: compTrack1.id,
      uploadedById: artist1.id,
      fileName: 'Midnight_Protocol_Final.wav',
      category: 'AUDIO',
      version: 1,
      isCurrent: true,
      fileSize: 45000000,
      mimeType: 'audio/wav',
      storageKey: 'frequency-records/comp1/audio_v1.wav',
    },
  });

  // Add activities
  await prisma.activity.createMany({
    data: [
      {
        type: 'PROJECT_CREATED',
        userId: indieArtist.id,
        projectId: summerEP.id,
        metadata: { title: summerEP.title },
      },
      {
        type: 'TRACK_CREATED',
        userId: indieArtist.id,
        projectId: summerEP.id,
        trackId: track1.id,
        metadata: { title: track1.workingTitle },
      },
      {
        type: 'TRACK_STATUS_CHANGED',
        userId: indieArtist.id,
        projectId: summerEP.id,
        trackId: track1.id,
        metadata: { from: 'APPROVED', to: 'RELEASED' },
      },
      {
        type: 'PROJECT_CREATED',
        userId: labelOwner.id,
        projectId: compilation.id,
        metadata: { title: compilation.title },
      },
      {
        type: 'FILE_UPLOADED',
        userId: artist1.id,
        projectId: compilation.id,
        trackId: compTrack1.id,
        metadata: { fileName: 'Midnight_Protocol_Final.wav' },
      },
    ],
  });

  console.log('Seed data created successfully!');
  console.log('\nDemo accounts:');
  console.log('- Indie Artist: nova@example.com / password123');
  console.log('- Label Owner: label@example.com / password123');
  console.log('- Producer: alex@example.com / password123');
  console.log('- A&R: anr@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
