import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CHAPTER_LIGHTING_PROFILES,
  CHAPTERS,
  DIARY_META,
  computeShortestChapterDelta,
  getChapterById,
} from './diaryData';
import {
  ACADEMIC_PDF_FILENAME,
  getAcademicPdfUrl,
  isPdfMagicHeader,
} from '../utils/academicPdfDownload';
import { COMPLEMENTARY_VISUALS } from './financialModel';

test('EM PROCESSO metadata matches European Portuguese academic specification', () => {
  assert.equal(DIARY_META.title, 'EM PROCESSO');
  assert.equal(DIARY_META.author, 'Paloma Alexandra Jones Manuel');
  assert.equal(DIARY_META.studentNumber, '2251145');
  assert.equal(DIARY_META.className, 'D02');
  assert.equal(DIARY_META.course, 'CTeSP de Gestão de Negócios Internacionais');
  assert.equal(DIARY_META.institution, 'IPAM');
  assert.equal(DIARY_META.teacher, 'Mafalda Silva');
  assert.equal(DIARY_META.academicYear, '2026/2027');
  assert.equal(DIARY_META.language, 'pt-PT');
});

test('all 13 chapters exist with exact titles and represent all 57 source slides in order', () => {
  assert.equal(CHAPTERS.length, 13);

  const expectedTitles = [
    'Apresentação',
    'Identidade e expectativas',
    'A AlibiJá e o Design Thinking',
    'Investigação e definição do problema',
    'Ideação e responsabilidade',
    'Prototipagem, teste e iteração',
    'Colaboração e contributo individual',
    'Modelo de negócio e financiamento',
    'Internacionalização e viabilidade',
    'Curveball: diagnóstico e alternativas',
    'Curveball: decisão e adaptação',
    'Reflexão e evolução pessoal',
    'Arquivo, referências e conclusão',
  ];

  assert.deepEqual(
    CHAPTERS.map((c) => c.title),
    expectedTitles,
  );

  const allSlides = CHAPTERS.flatMap((c) => c.sections.map((s) => s.sourceSlide));
  assert.equal(allSlides.length, 57);
  for (let i = 0; i < 57; i++) {
    assert.equal(allSlides[i], i + 1);
  }
});

test('all 28 photographs and 8 videos exist on disk and are used once without cross-chapter repetition', () => {
  const allCurated = CHAPTERS.flatMap((c) => c.curatedMedia);
  const images = allCurated.filter((m) => m.type === 'image');
  const videos = allCurated.filter((m) => m.type === 'video');

  assert.equal(images.length, 28);
  assert.equal(videos.length, 8);

  const uniqueSrcs = new Set(allCurated.map((m) => m.src));
  assert.equal(uniqueSrcs.size, 36, 'No photograph or video may be repeated across chapters');

  for (const item of allCurated) {
    assert.ok(
      item.src.startsWith('/assets/aistudio/'),
      `Expected resolved public URL for ${item.sourcePath}, got ${item.src}`,
    );
    const diskPath = path.join(process.cwd(), 'public', item.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing media asset on disk: ${diskPath}`);
    assert.ok(
      !item.src.includes('Screen-Recording') && !item.src.includes('Screenshot'),
      'Reference recordings/mockups must never appear in diary media',
    );
  }
});

test('author identity: Paloma appears exclusively in 10 childhood photos and 1 childhood video; bus video is colleagues', () => {
  const allCurated = CHAPTERS.flatMap((c) => c.curatedMedia);
  const authorChildhoodPhotos = allCurated.filter(
    (m) => m.subjectCategory === 'author-childhood' && m.type === 'image',
  );
  const authorChildhoodVideos = allCurated.filter(
    (m) => m.subjectCategory === 'author-childhood' && m.type === 'video',
  );

  assert.deepEqual(
    authorChildhoodPhotos.map((m) => m.sourcePath).sort(),
    [
      'media/014.JPG',
      'media/034.JPG',
      'media/DSCN0085.JPG',
      'media/P3130392.JPG',
      'media/P3130432.JPG',
      'media/P3130442.jpg',
      'media/P3140489.jpg',
      'media/P3140490.jpg',
      'media/SAM_0124.jpg',
      'media/SAM_0125.jpg',
    ],
  );
  assert.deepEqual(
    authorChildhoodVideos.map((m) => m.sourcePath),
    ['media/paloma_infancia_loop.mp4'],
  );

  // Never identify any non-childhood photo/video as Paloma / autora
  for (const item of allCurated) {
    if (item.subjectCategory !== 'author-childhood') {
      assert.ok(
        !/paloma|autora/i.test(item.caption),
        `Colleague/academic/prototype media must not be labeled as author: ${item.sourcePath} -> ${item.caption}`,
      );
    }
  }

  // Chapter 02 quotidian video sequence: outdoor night video followed immediately by colleague bus video
  const ch02 = getChapterById('02');
  assert.ok(ch02);
  const ch02DailyVideos = ch02.curatedMedia
    .filter((m) => m.sequenceGroup === 'ch02-daily-videos')
    .sort((a, b) => a.originalFile.localeCompare(b.originalFile));
  assert.equal(ch02DailyVideos.length, 2);
  assert.ok(ch02DailyVideos[0].sourcePath.includes('16.23.53.mp4'));
  assert.ok(ch02DailyVideos[1].sourcePath.includes('04.58.10.mp4'));
  assert.equal(ch02DailyVideos[1].subjectCategory, 'colleagues');
  assert.ok(/colega/i.test(ch02DailyVideos[1].caption));
  assert.ok(!/autora|paloma/i.test(ch02DailyVideos[1].caption));
  assert.ok(!ch02DailyVideos[1].sequenceGroup?.includes('childhood'));

  // Childhood video lives strictly in Chapter 02 childhood section
  const ch02ChildhoodVideos = ch02.curatedMedia.filter(
    (m) => m.sequenceGroup === 'ch02-childhood-video',
  );
  assert.equal(ch02ChildhoodVideos.length, 1);
  assert.equal(ch02ChildhoodVideos[0].src, '/assets/aistudio/paloma_infancia_loop.mp4');

  const corridorVideo = allCurated.find((m) => m.sourcePath.includes('16.23.30.mp4'));
  assert.ok(corridorVideo && /corredor/i.test(corridorVideo.caption));
  assert.ok(!/sala de aula/i.test(corridorVideo.caption));

  const liftVideo = allCurated.find((m) => m.sourcePath.includes('16.21.55.mp4'));
  assert.ok(liftVideo && /fora das aulas|elevador|corredor/i.test(liftVideo.caption));
  assert.ok(!/sala de aula/i.test(liftVideo.caption));
});

test('Chapter 09 has no CAPEX label and Chapter 07/13 evidence lists are transparently aligned', () => {
  const ch09 = getChapterById('09');
  assert.ok(ch09);
  const ch09Text = JSON.stringify(ch09.sections);
  assert.ok(!/\bCAPEX\b/i.test(ch09Text), 'CAPEX label must be removed from Chapter 09');

  const ch07 = getChapterById('07');
  assert.ok(ch07);
  const ch07Text = JSON.stringify(ch07.sections);
  assert.ok(ch07Text.includes('EVIDÊNCIAS EFETIVAMENTE DISPONÍVEIS NO DIÁRIO'));
  assert.ok(ch07Text.includes('EVIDÊNCIAS MENCIONADAS, MAS NÃO ANEXADAS'));

  const ch02 = getChapterById('02');
  assert.ok(ch02);
  const ch02Text = JSON.stringify(ch02.sections);
  assert.ok(!ch02Text.includes('A primeira corrida do semestre'));
});

test('real academic PDF deliverable, complementary visual boards, and bespoke SVG favicon exist and are valid', () => {
  const pdfPath = path.join(process.cwd(), 'public', 'documents', ACADEMIC_PDF_FILENAME);
  assert.ok(fs.existsSync(pdfPath), 'Academic PDF deliverable must exist in public/documents/');
  const pdfBytes = fs.readFileSync(pdfPath);
  assert.ok(pdfBytes.byteLength > 80_000, 'Academic PDF must contain full multi-page academic work');
  assert.equal(isPdfMagicHeader(new Uint8Array(pdfBytes.subarray(0, 8))), true);
  assert.equal(isPdfMagicHeader(new TextEncoder().encode('<!DOCTYPE html>')), false);
  assert.ok(pdfBytes.subarray(pdfBytes.byteLength - 32).toString('ascii').includes('%%EOF'));

  assert.equal(getAcademicPdfUrl('/'), `/documents/${ACADEMIC_PDF_FILENAME}`);
  assert.equal(getAcademicPdfUrl('/em-processo'), `/em-processo/documents/${ACADEMIC_PDF_FILENAME}`);

  const faviconPath = path.join(process.cwd(), 'public/favicon.svg');
  assert.ok(fs.existsSync(faviconPath), 'Bespoke SVG favicon must exist');
  const svg = fs.readFileSync(faviconPath, 'utf8');
  assert.ok(svg.includes('<svg') && svg.includes('EP.'));

  const complementaryPaths = [
    COMPLEMENTARY_VISUALS.prototypeBoard.siteSrc,
    COMPLEMENTARY_VISUALS.prototypeBoard.docSrc,
    COMPLEMENTARY_VISUALS.competitiveEquivalence.siteSrc,
    COMPLEMENTARY_VISUALS.competitiveEquivalence.docSrc,
    COMPLEMENTARY_VISUALS.financialScenarios.siteSrc,
    COMPLEMENTARY_VISUALS.financialScenarios.docSrc,
    COMPLEMENTARY_VISUALS.curveballPlan14Days.siteSrc,
    COMPLEMENTARY_VISUALS.curveballPlan14Days.docSrc,
    COMPLEMENTARY_VISUALS.financialScenarios.csvSrc,
  ];
  for (const webPath of complementaryPaths) {
    const diskPath = path.join(process.cwd(), 'public', webPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing complementary file: ${diskPath}`);
  }
});

test('prototype demo video is assigned exclusively to Chapter 06 and professor photo to Chapter 03', () => {
  const ch06 = getChapterById('06');
  const ch03 = getChapterById('03');
  assert.ok(ch06 && ch03);

  assert.ok(
    ch06.curatedMedia.some(
      (m) => m.sourcePath.includes('07.52.39.mp4') && m.subjectCategory === 'prototype',
    ),
  );
  assert.ok(
    ch03.curatedMedia.some(
      (m) => m.sourcePath.includes('16.22.30.jpeg') && m.subjectCategory === 'teacher',
    ),
  );
});

test('all 13 chapters define exact specified luminous hex palette and perceptible cinema opacities', () => {
  const expectedHex: Record<string, string> = {
    '01': '#D5B895',
    '02': '#E0A64E',
    '03': '#679EC5',
    '04': '#68AFB2',
    '05': '#AF86CD',
    '06': '#78B58A',
    '07': '#D5A36D',
    '08': '#97AB73',
    '09': '#718FCB',
    '10': '#C35E54',
    '11': '#D69561',
    '12': '#BA92B8',
    '13': '#D9C6A0',
  };

  for (const ch of CHAPTERS) {
    const profile = CHAPTER_LIGHTING_PROFILES[ch.id];
    assert.ok(profile, `Missing lighting profile for chapter ${ch.id}`);
    assert.equal(profile.hex, expectedHex[ch.id]);
    assert.ok(
      profile.darkOpacity >= 0.18 && profile.darkOpacity <= 0.3,
      `Perceptible dark opacity expected (18–30%) for chapter ${ch.id}`,
    );
    assert.ok(ch.experience.music.piano > 0.5, `Piano stem must be active in chapter ${ch.id}`);
  }
});

test('computeShortestChapterDelta wraps cleanly across 13 chapters', () => {
  assert.equal(computeShortestChapterDelta(0, 1), 1);
  assert.equal(computeShortestChapterDelta(0, 12), -1);
  assert.equal(computeShortestChapterDelta(12, 0), 1);
  assert.equal(computeShortestChapterDelta(3, 7), 4);
  assert.equal(computeShortestChapterDelta(7, 2), -5);
});

test('public/documents exposes only the final PDF with native bookmarks and clickable TOC links, while internal HTML/GIF edition lives outside public/', () => {
  const publicDocsDir = path.join(process.cwd(), 'public', 'documents');
  const publicDocEntries = fs.readdirSync(publicDocsDir).sort();
  assert.deepEqual(
    publicDocEntries,
    [ACADEMIC_PDF_FILENAME],
    'public/documents/ must expose ONLY the final academic PDF (no HTML, gifs/, or frames/)',
  );

  const pdfRaw = fs.readFileSync(path.join(publicDocsDir, ACADEMIC_PDF_FILENAME));
  assert.ok(pdfRaw.includes(Buffer.from('/Outlines')), 'Final PDF must contain native Outline bookmarks');
  const linkMatches = pdfRaw.toString('latin1').match(/\/Subtype\s*\/Link/g) ?? [];
  assert.ok(linkMatches.length >= 13, `Final PDF must contain clickable TOC /Link annotations, found ${linkMatches.length}`);

  const manifestPath = path.join(process.cwd(), 'internal', 'academic-edition', 'gifs', 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'GIF manifest must exist in internal/academic-edition/gifs/');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Array<{
    id: string;
    chapter: string;
    gifPath: string;
    keyFramePath: string;
    stripFramePaths: string[];
    frames: number;
    width: number;
    height: number;
    videoDurationSec: number;
  }>;

  assert.equal(manifest.length, 8, 'All 8 original videos must have corresponding internal edition entries');

  const expectedChapterOrder = ['02', '02', '02', '04', '06', '07', '12', '13'];
  assert.deepEqual(
    manifest.map((g) => g.chapter),
    expectedChapterOrder,
  );
  assert.equal(manifest[1].id, 'ch02-quotidiano-noite');
  assert.equal(manifest[2].id, 'ch02-quotidiano-autocarro');
  assert.equal(manifest[4].id, 'ch06-prototipo-alibija');
  assert.ok(
    manifest[4].videoDurationSec > 45 && manifest[4].videoDurationSec < 47,
    `Prototype video duration must match real 46.1s recording, got ${manifest[4].videoDurationSec}`,
  );

  for (const item of manifest) {
    const gifDisk = path.join(process.cwd(), item.gifPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(gifDisk), `Missing internal GIF file: ${gifDisk}`);
    const header = fs.readFileSync(gifDisk).subarray(0, 6).toString('ascii');
    assert.equal(header, 'GIF89a', `Expected GIF89a header for ${item.id}, got ${header}`);
    assert.ok(item.frames >= 20, `GIF ${item.id} must be multi-frame animated`);

    const keyDisk = path.join(process.cwd(), item.keyFramePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(keyDisk), `Missing internal keyframe: ${keyDisk}`);

    assert.equal(item.stripFramePaths.length, 3);
    for (const sp of item.stripFramePaths) {
      const stripDisk = path.join(process.cwd(), sp.replace(/^\//, ''));
      assert.ok(fs.existsSync(stripDisk), `Missing internal strip frame: ${stripDisk}`);
    }
  }

  const htmlDocPath = path.join(
    process.cwd(),
    'internal',
    'academic-edition',
    '2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.html',
  );
  assert.ok(fs.existsSync(htmlDocPath), 'Internal companion HTML edition must exist in internal/academic-edition/');
  const htmlDoc = fs.readFileSync(htmlDocPath, 'utf8');
  for (const item of manifest) {
    assert.ok(
      htmlDoc.includes(`./gifs/${item.id}.gif`),
      `Internal companion HTML edition must embed animated GIF ${item.id}.gif`,
    );
  }
});

test('EditorialVideo enforces continuous silent non-interactive looping attributes with zero control handlers', () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'MediaElements.tsx'),
    'utf8',
  );
  assert.ok(src.includes('autoPlay'));
  assert.ok(src.includes('loop'));
  assert.ok(src.includes('muted'));
  assert.ok(src.includes('playsInline'));
  assert.ok(src.includes('disablePictureInPicture'));
  assert.ok(src.includes("pointerEvents: 'none'"));
  assert.ok(!src.includes('togglePlay'));
  assert.ok(!src.includes('toggleMute'));
  assert.ok(!src.includes('showCenterPlay'));
});

