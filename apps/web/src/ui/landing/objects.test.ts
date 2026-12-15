import { CHAPTERS } from '@centum/content';
import { SUBJECTS } from '@centum/progress-store';
import { describe, expect, it } from 'vitest';
import { CAMERA_END_Z, CAMERA_START_Z, cameraZAt, LAST_OBJECT_Z, lateralScale, SECTION_STOPS, WORLD_OBJECTS, ZONE_START, zoneCameraZ } from './objects';

describe('the landing world’s objects', () => {
  it('gives every subject its own stretch of space, in the order of the subject table', () => {
    for (const s of SUBJECTS) {
      const mine = WORLD_OBJECTS.filter((o) => o.subject === s.id);
      expect(mine.length, s.id).toBeGreaterThanOrEqual(4);
      expect(mine.length, s.id).toBeLessThanOrEqual(6);
    }
    // Physics first, then Maths and Chemistry, Biology last, as the camera flies deeper.
    const depths = WORLD_OBJECTS.map((o) => o.position[2]);
    expect(depths).toEqual([...depths].sort((a, b) => b - a));
    const starts = SUBJECTS.map((s) => ZONE_START[s.id]);
    expect(starts).toEqual([...starts].sort((a, b) => b - a));
    expect(SUBJECTS[0]?.id).toBe('physics');
    expect(SUBJECTS.at(-1)?.id).toBe('biology');
  });

  it('keeps each zone’s objects inside its own stretch, before the next zone starts', () => {
    SUBJECTS.forEach((s, i) => {
      const next = SUBJECTS[i + 1];
      for (const o of WORLD_OBJECTS.filter((w) => w.subject === s.id)) {
        expect(o.position[2], o.kind).toBeLessThanOrEqual(ZONE_START[s.id]);
        if (next) expect(o.position[2], o.kind).toBeGreaterThan(ZONE_START[next.id]);
      }
    });
  });

  it('uses each object once, with a title and a caption', () => {
    const kinds = WORLD_OBJECTS.map((o) => o.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
    for (const o of WORLD_OBJECTS) {
      expect(o.title.length, o.kind).toBeGreaterThan(3);
      expect(o.caption.length, o.kind).toBeGreaterThan(8);
      expect(o.scale, o.kind).toBeGreaterThan(0);
    }
  });

  it('keeps objects off the flight path, so the camera never flies through one', () => {
    for (const o of WORLD_OBJECTS) expect(Math.abs(o.position[0]), o.kind).toBeGreaterThanOrEqual(3);
    for (const o of WORLD_OBJECTS) expect(Math.abs(o.position[1]), o.kind).toBeLessThanOrEqual(1);
  });

  it('puts the whole world between the camera’s start and end', () => {
    for (const o of WORLD_OBJECTS) {
      expect(o.position[2], o.kind).toBeLessThan(CAMERA_START_Z);
      expect(o.position[2], o.kind).toBeGreaterThan(CAMERA_END_Z);
    }
    for (const s of SUBJECTS) {
      expect(zoneCameraZ(s.id)).toBeGreaterThan(ZONE_START[s.id]);
      expect(zoneCameraZ(s.id)).toBeLessThan(CAMERA_START_Z);
    }
  });

  it('ties each Physics object to a live chapter of the registry, and the coming subjects to none', () => {
    const live = new Map(CHAPTERS.map((c) => [c.id, c.subject]));
    for (const o of WORLD_OBJECTS) {
      if (o.subject === 'physics') expect(live.get(o.chapter ?? ''), o.kind).toBe('physics');
      else expect(o.chapter, o.kind).toBeUndefined();
    }
  });
});

describe('the section stops', () => {
  it('has one stop per section of the page, each deeper than the one before', () => {
    const ids = SECTION_STOPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(['hero', ...SUBJECTS.map((s) => s.id), 'how', 'exams', 'private', 'begin']);
    const depths = SECTION_STOPS.map((s) => s.z);
    for (let i = 1; i < depths.length; i++) expect(depths[i], ids[i]).toBeLessThan(depths[i - 1]!);
    expect(depths[0]).toBe(CAMERA_START_Z);
    expect(depths.at(-1)).toBe(CAMERA_END_Z);
  });

  it('flies past every object before the text-heavy sections, so no label floats over them', () => {
    const deepest = Math.min(...WORLD_OBJECTS.map((o) => o.position[2]));
    expect(LAST_OBJECT_Z).toBe(deepest);
    for (const id of ['how', 'exams', 'private', 'begin']) {
      // Labels show only for objects ahead of the camera (scene.ts placeLabels), so a few units past is enough.
      expect(SECTION_STOPS.find((s) => s.id === id)!.z, id).toBeLessThan(deepest - 6);
    }
  });

  it('stops at each zone where the camera can see that zone', () => {
    for (const s of SUBJECTS) expect(SECTION_STOPS.find((stop) => stop.id === s.id)?.z).toBe(zoneCameraZ(s.id));
  });
});

describe('cameraZAt', () => {
  const stops = [
    { at: 0, z: 12 },
    { at: 1000, z: -40 },
    { at: 2000, z: -90 },
  ];

  it('holds the first and last stops beyond the ends', () => {
    expect(cameraZAt(-50, stops)).toBe(12);
    expect(cameraZAt(5000, stops)).toBe(-90);
  });

  it('arrives exactly at each stop and eases between them', () => {
    expect(cameraZAt(1000, stops)).toBe(-40);
    expect(cameraZAt(500, stops)).toBeCloseTo(-14, 5);
    // Easing: a quarter of the way in, it has moved less than a quarter of the distance.
    expect(12 - cameraZAt(250, stops)).toBeLessThan(13);
  });

  it('does not care what order the stops come in', () => {
    expect(cameraZAt(1500, [...stops].reverse())).toBeCloseTo(cameraZAt(1500, stops), 10);
  });

  it('starts at the beginning when there are no stops', () => {
    expect(cameraZAt(300, [])).toBe(CAMERA_START_Z);
  });
});

describe('lateralScale', () => {
  it('leaves wide screens alone and pulls objects in on phones, but not onto the path', () => {
    expect(lateralScale(16 / 9)).toBe(1);
    expect(lateralScale(375 / 812)).toBeLessThan(0.5);
    expect(lateralScale(0.1)).toBe(0.42);
  });
});
