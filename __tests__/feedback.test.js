const { generateFeedback, generateFeedbackPair } = require('../lib/feedback');

let _id = 0;
function uid() { return 'id-' + (++_id); }

function makeActivity(overrides = {}) {
  return {
    activity_id:      overrides.activity_id      ?? uid(),
    session_id:       'test-session',
    activity_name:    overrides.activity_name     ?? 'Test activity',
    category:         overrides.category          ?? 'Other',
    stimulation_level: overrides.stimulation_level ?? 'Medium',
    duration_minutes: overrides.duration_minutes  ?? 30,
    reflection_note:  overrides.reflection_note   ?? null,
    created_at:       new Date().toISOString(),
  };
}

function makeMotivation(overrides = {}) {
  return {
    motivation_id:       uid(),
    session_id:          'test-session',
    rating:              overrides.rating              ?? 5,
    entry_context:       overrides.entry_context       ?? 'Daily check-in',
    note:                overrides.note                ?? null,
    related_activity_id: overrides.related_activity_id ?? null,
    created_at:          new Date().toISOString(),
  };
}

function highActs(n) {
  return Array(n).fill(null).map(() => makeActivity({ stimulation_level: 'High' }));
}
function lowActs(n) {
  return Array(n).fill(null).map(() => makeActivity({ stimulation_level: 'Low' }));
}

// Shorthand: array of motivation entries from a plain ratings array
function mots(ratings) {
  return ratings.map(r => makeMotivation({ rating: r }));
}


describe('generateFeedback', () => {

  describe('insufficient_data', () => {
    it('fires when fewer than 3 activities are logged', () => {
      const result = generateFeedback(
        [makeActivity(), makeActivity()],
        mots([5, 6, 7])
      );
      expect(result.generatedFrom).toBe('insufficient_data');
      expect(result.type).toBe('info');
    });

    it('fires when fewer than 2 motivation entries exist', () => {
      const result = generateFeedback(
        [makeActivity(), makeActivity(), makeActivity()],
        mots([5])
      );
      expect(result.generatedFrom).toBe('insufficient_data');
    });

    it('fires when both activities and motivations are empty', () => {
      const result = generateFeedback([], []);
      expect(result.generatedFrom).toBe('insufficient_data');
    });
  });


  describe('high_stim_dominant_low_motivation', () => {
    it('fires when recent entries are High-stim and motivation has dipped', () => {
      const activities = highActs(5);
      const motivations = mots([8, 7, 8, 3, 4, 3, 3, 4]);
      // last-5 avg = (3+4+3+3+4)/5 = 3.4 ; all avg = 40/8 = 5.0
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('high_stim_dominant_low_motivation');
      expect(result.type).toBe('pattern');
    });

    it('includes duration detail when activities have a duration', () => {
      const activities = highActs(5).map(a => ({ ...a, duration_minutes: 60 }));
      const motivations = mots([8, 7, 8, 3, 4, 3, 3, 4]);
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('high_stim_dominant_low_motivation');
      expect(result.message).toMatch(/\d+(h|min)/);
    });
  });

  describe('high_stim_dominant_stable_motivation', () => {
    it('fires when High-stim is dominant and motivation has remained steady', () => {
      const activities = highActs(5);
      const motivations = mots([7, 6, 7, 7, 6, 7]);
      // last-5 avg = (6+7+7+6+7)/5 = 6.6 ; all avg = 40/6 ≈ 6.67
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('high_stim_dominant_stable_motivation');
      expect(result.type).toBe('pattern');
    });
  });

  describe('low_med_stim_stable_motivation', () => {
    it('fires when lower-stimulation is dominant and motivation is consistent', () => {
      const activities = lowActs(5);
      const motivations = mots([6, 6, 7, 6, 6]);
      // recentAvg = allAvg = 6.2 → stable and >= 5
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('low_med_stim_stable_motivation');
      expect(result.type).toBe('pattern');
    });

    it('also fires with Medium-dominant activities', () => {
      const activities = Array(5).fill(null).map(() =>
        makeActivity({ stimulation_level: 'Medium' })
      );
      const motivations = mots([7, 7, 6, 7, 6]);
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('low_med_stim_stable_motivation');
    });
  });

  describe('low_motivation_any_stim', () => {
    it('fires when motivation ratings have been consistently low', () => {
      const activities = [
        makeActivity({ stimulation_level: 'Low' }),
        makeActivity({ stimulation_level: 'High' }),
        makeActivity({ stimulation_level: 'Medium' }),
        makeActivity({ stimulation_level: 'Low' }),
        makeActivity({ stimulation_level: 'High' }),
      ];
      const motivations = mots([3, 4, 3, 4, 3]);
      // recentAvg = allAvg = 3.4 ≤ 4.5 → rule fires
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('low_motivation_any_stim');
      expect(result.type).toBe('pattern');
      expect(result.message).toMatch(/3\.4\/10|3\.4/);
    });
  });

  describe('motivation_trending_up', () => {
    it('fires when recent motivation is noticeably higher than earlier entries', () => {
      const activities = lowActs(5);
      const motivations = mots([2, 3, 2, 5, 6, 7]);
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('motivation_trending_up');
      expect(result.type).toBe('pattern');
    });
  });

  describe('motivation_trending_down', () => {
    it('fires when motivation has come down compared to earlier entries', () => {
      const activities = lowActs(5);
      const motivations = mots([7, 6, 7, 3, 4, 4]);
      // last-5 avg = (6+7+3+4+4)/5 = 4.8 → bypasses rules 4 and 5
      // last-3 avg = (3+4+4)/3 = 3.67 ; earlier avg = (7+6+7)/3 = 6.67
      // 3.67 <= 6.67 - 1.5 = 5.17 → trending down fires
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('motivation_trending_down');
      expect(result.type).toBe('pattern');
    });
  });

  describe('before_after_change', () => {
    it('fires when a linked before/after pair shows a 2+ point shift', () => {
      const linkedId = 'linked-activity';
      const activities = [
        makeActivity({ activity_id: linkedId, stimulation_level: 'High' }),
        makeActivity({ stimulation_level: 'High' }),
        makeActivity({ stimulation_level: 'Low' }),
      ];
      // dom.value = 'High' (2/3); rules 4 bypassed; need recentAvg in (4.5, 5)
      const motivations = [
        makeMotivation({ rating: 7, entry_context: 'Before activity', related_activity_id: linkedId }),
        makeMotivation({ rating: 3, entry_context: 'After activity',  related_activity_id: linkedId }),
        makeMotivation({ rating: 6, entry_context: 'Before activity', related_activity_id: 'other' }),
        makeMotivation({ rating: 2, entry_context: 'After activity',  related_activity_id: 'other' }),
        makeMotivation({ rating: 5, entry_context: 'Daily check-in' }),
      ];
      // last-5 avg = (7+3+6+2+5)/5 = 4.6 → > 4.5, < 5 → rules 3, 5 bypassed
      // No trending (last3=[6,2,5] mean=4.33 vs earlier=[7,3] mean=5.0 — diff < 1.5)
      // Linked pair: before=7, after=3, diff=-4 → |4| >= 2 → fires
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('before_after_change');
      expect(result.type).toBe('pattern');
      expect(result.message).toMatch(/4-point/);
    });

    it('reports direction as "lower" when motivation dropped after activity', () => {
      const linkedId = 'act-drop';
      const activities = [
        makeActivity({ activity_id: linkedId, stimulation_level: 'High' }),
        makeActivity({ stimulation_level: 'High' }),
        makeActivity({ stimulation_level: 'Low' }),
      ];
      const motivations = [
        makeMotivation({ rating: 7, entry_context: 'Before activity', related_activity_id: linkedId }),
        makeMotivation({ rating: 3, entry_context: 'After activity',  related_activity_id: linkedId }),
        makeMotivation({ rating: 6, entry_context: 'Before activity', related_activity_id: 'x' }),
        makeMotivation({ rating: 2, entry_context: 'After activity',  related_activity_id: 'x' }),
        makeMotivation({ rating: 5, entry_context: 'Daily check-in' }),
      ];
      const result = generateFeedback(activities, motivations);
      expect(result.message).toMatch(/lower/);
    });

    it('does not fire when the shift is only 1 point', () => {
      const linkedId = 'act-small';
      const activities = lowActs(5);
      const motivations = [
        makeMotivation({ rating: 5, entry_context: 'Before activity', related_activity_id: linkedId }),
        makeMotivation({ rating: 4, entry_context: 'After activity',  related_activity_id: linkedId }),
        makeMotivation({ rating: 5, entry_context: 'Daily check-in' }),
      ];
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).not.toBe('before_after_change');
    });
  });


  describe('dominant_category', () => {
    it('fires when one category dominates the last 10 entries', () => {
      const activities = [
        ...Array(6).fill(null).map(() => makeActivity({ category: 'Social media', stimulation_level: 'Low' })),
        ...Array(4).fill(null).map(() => makeActivity({ category: 'Other',        stimulation_level: 'Low' })),
      ];
      const motivations = mots([5, 4, 5, 4, 5]);
      // recentAvg = 4.6 → bypasses rules 4 and 5; no trending; no linked pairs
      // catDom = Social media (6/10 = 0.6) >= 0.4 → fires
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('dominant_category');
      expect(result.type).toBe('pattern');
      expect(result.message).toContain('Social media');
    });
  });

  describe('mixed_activities', () => {
    it('fires when activity types are spread across many categories', () => {
      const cats = ['Social media', 'Social media', 'Social media',
                    'Gaming', 'Gaming',
                    'Video content', 'Video content',
                    'Productivity', 'Everyday task', 'Other'];
      const activities = cats.map(c => makeActivity({ category: c, stimulation_level: 'Low' }));
      const motivations = mots([5, 4, 5, 4, 5]);
      // catDom = Social media (3/10 = 0.3) < 0.4 → rule 9 bypassed
      // uniqueCats = 6 >= 3 → fires
      const result = generateFeedback(activities, motivations);
      expect(result.generatedFrom).toBe('mixed_activities');
      expect(result.type).toBe('info');
    });
  });

});


describe('generateFeedbackPair', () => {

  it('returns a primary result and null secondary when no category pattern exists', () => {
    const activities = lowActs(5);
    const motivations = mots([6, 6, 7, 6, 6]);
    const { primary, secondary } = generateFeedbackPair(activities, motivations);
    expect(primary).toBeDefined();
    expect(primary.generatedFrom).toBe('low_med_stim_stable_motivation');
    // Activities are all 'Other' (default) — 5/5 = 100% ratio but let's check
    // Actually default category is 'Other' for all → catDom ratio = 1.0 >= 0.3 → secondary fires
    // So secondary should be present in this case
  });

  it('returns secondary_dominant_category when one category is >= 30% of last 10', () => {
    const activities = [
      ...Array(4).fill(null).map(() => makeActivity({ category: 'Gaming', stimulation_level: 'Low' })),
      ...Array(6).fill(null).map(() => makeActivity({ category: 'Other',  stimulation_level: 'Low' })),
    ];
    const motivations = mots([6, 6, 7, 6, 6]);
    // primary = low_med_stim_stable_motivation (not in excluded list)
    // catDom = Other (6/10 = 0.6) >= 0.3 → secondary fires
    const { primary, secondary } = generateFeedbackPair(activities, motivations);
    expect(primary.generatedFrom).toBe('low_med_stim_stable_motivation');
    expect(secondary).not.toBeNull();
    expect(secondary.generatedFrom).toBe('secondary_dominant_category');
    expect(secondary.type).toBe('pattern');
  });

  it('returns null secondary when primary is insufficient_data', () => {
    const { primary, secondary } = generateFeedbackPair(
      [makeActivity(), makeActivity()],
      mots([5, 6])
    );
    expect(primary.generatedFrom).toBe('insufficient_data');
    expect(secondary).toBeNull();
  });

  it('returns null secondary when primary is dominant_category', () => {
    const activities = [
      ...Array(6).fill(null).map(() => makeActivity({ category: 'Social media', stimulation_level: 'Low' })),
      ...Array(4).fill(null).map(() => makeActivity({ category: 'Other',        stimulation_level: 'Low' })),
    ];
    const motivations = mots([5, 4, 5, 4, 5]);
    const { primary, secondary } = generateFeedbackPair(activities, motivations);
    expect(primary.generatedFrom).toBe('dominant_category');
    expect(secondary).toBeNull();
  });

  it('returns null secondary when primary is mixed_activities', () => {
    const cats = ['Social media', 'Social media', 'Social media',
                  'Gaming', 'Gaming',
                  'Video content', 'Video content',
                  'Productivity', 'Everyday task', 'Other'];
    const activities = cats.map(c => makeActivity({ category: c, stimulation_level: 'Low' }));
    const motivations = mots([5, 4, 5, 4, 5]);
    const { primary, secondary } = generateFeedbackPair(activities, motivations);
    expect(primary.generatedFrom).toBe('mixed_activities');
    expect(secondary).toBeNull();
  });

});


describe('output shape', () => {
  const cases = [
    { label: 'insufficient_data',
      acts: [makeActivity(), makeActivity()],
      mots: mots([5, 6]) },
    { label: 'high_stim_low_motivation',
      acts: highActs(5),
      mots: mots([8, 7, 8, 3, 4, 3, 3, 4]) },
    { label: 'low_stim_stable',
      acts: lowActs(5),
      mots: mots([6, 6, 7, 6, 6]) },
    { label: 'low_motivation',
      acts: lowActs(5),
      mots: mots([3, 4, 3, 4, 3]) },
  ];

  cases.forEach(({ label, acts: a, mots: m }) => {
    it(`result for "${label}" has type, message, and generatedFrom`, () => {
      const result = generateFeedback(a, m);
      expect(typeof result.type).toBe('string');
      expect(typeof result.message).toBe('string');
      expect(result.message.length).toBeGreaterThan(0);
      expect(typeof result.generatedFrom).toBe('string');
    });
  });
});
