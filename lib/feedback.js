function dominantValue(arr) {
  if (!arr.length) return null;
  const tally = {};
  for (const v of arr) {
    tally[v] = (tally[v] || 0) + 1;
  }
  let top = null, topCount = 0;
  for (const [k, v] of Object.entries(tally)) {
    if (v > topCount) { top = k; topCount = v; }
  }
  return { value: top, count: topCount, ratio: topCount / arr.length };
}

function mean(arr) {
  if (!arr.length) return 0;
  let sum = 0;
  arr.forEach(n => { sum += n; });
  return sum / arr.length;
}

function generateFeedback(activities, motivations) {
  if (activities.length < 3 || motivations.length < 2) {
    return {
      type: 'info',
      message: 'Not enough data to show a pattern yet. Keep logging and check back.',
      generatedFrom: 'insufficient_data'
    };
  }

  const recent = activities.slice(-5);
  const mots = motivations.slice(-5);
  const recentAvg = mean(mots.map(m => m.rating));
  const allAvg = mean(motivations.map(m => m.rating));
  const dom = dominantValue(recent.map(a => a.stimulation_level));

  if (dom && dom.value === 'High' && recentAvg < allAvg - 0.5) {
    let highMins = 0;
    recent.forEach(a => {
      if (a.stimulation_level === 'High') highMins += a.duration_minutes || 0;
    });
    let dur = '';
    if (highMins > 0) {
      const h = Math.floor(highMins / 60), m = highMins % 60;
      if (h === 0) dur = ` totalling ${m} min`;
      else if (m === 0) dur = ` totalling ${h}h`;
      else dur = ` totalling ${h}h ${m}m`;
    }
    const catDom = dominantValue(recent.map(a => a.category));
    const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
    return {
      type: 'pattern',
      message: `Recent entries lean toward high-stimulation activity${cat}${dur}, and motivation has dipped compared to your earlier ratings. It could be worth reflecting on whether the two are connected.`,
      generatedFrom: 'high_stim_dominant_low_motivation'
    };
  }

  if (dom && dom.value === 'High' && recentAvg >= allAvg - 0.5 && recentAvg >= 5) {
    let highMins = 0;
    recent.forEach(a => {
      if (a.stimulation_level === 'High') highMins += a.duration_minutes || 0;
    });
    let dur = '';
    if (highMins > 0) {
      const h = Math.floor(highMins / 60), m = highMins % 60;
      if (h === 0) dur = ` totalling ${m} min`;
      else if (m === 0) dur = ` totalling ${h}h`;
      else dur = ` totalling ${h}h ${m}m`;
    }
    const catDom = dominantValue(recent.map(a => a.category));
    const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
    return {
      type: 'pattern',
      message: `High-stimulation activities${cat}${dur} have made up most of your recent entries. Motivation has held fairly steady over the same period, something to keep an eye on as you log more.`,
      generatedFrom: 'high_stim_dominant_stable_motivation'
    };
  }

  if (dom && dom.value !== 'High' && recentAvg >= allAvg - 0.5 && recentAvg >= 5) {
    const catDom = dominantValue(recent.map(a => a.category));
    const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
    return {
      type: 'pattern',
      message: `Motivation looks fairly consistent alongside your recent lower-stimulation entries${cat}. Might be worth continuing to track as more data comes in.`,
      generatedFrom: 'low_med_stim_stable_motivation'
    };
  }

  if (recentAvg <= 4.5) {
    let stimLabel = 'a mix of stimulation levels';
    if (dom && dom.ratio >= 0.4) stimLabel = `predominantly ${dom.value.toLowerCase()}-stimulation`;
    const catDom = dominantValue(recent.map(a => a.category));
    const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
    const avg = Math.round(recentAvg * 10) / 10;
    return {
      type: 'pattern',
      message: `Motivation ratings have been running fairly low recently, around ${avg}/10. Activity-wise, things have been ${stimLabel}${cat}. It might be worth considering whether these are connected.`,
      generatedFrom: 'low_motivation_any_stim'
    };
  }

  if (motivations.length >= 5) {
    const last3 = motivations.slice(-3).map(m => m.rating);
    const earlier = motivations.slice(0, -3).map(m => m.rating);
    if (mean(last3) >= mean(earlier) + 1.5) {
      let stimLabel = 'a mix of stimulation levels';
      if (dom && dom.ratio >= 0.4) stimLabel = `predominantly ${dom.value.toLowerCase()}-stimulation`;
      const catDom = dominantValue(recent.map(a => a.category));
      const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
      return {
        type: 'pattern',
        message: `Motivation looks noticeably higher in your more recent entries compared to earlier. Recent activity has been ${stimLabel}${cat}.`,
        generatedFrom: 'motivation_trending_up'
      };
    }
    if (mean(last3) <= mean(earlier) - 1.5) {
      let stimLabel = 'a mix of stimulation levels';
      if (dom && dom.ratio >= 0.4) stimLabel = `predominantly ${dom.value.toLowerCase()}-stimulation`;
      const catDom = dominantValue(recent.map(a => a.category));
      const cat = catDom && catDom.ratio >= 0.35 ? `, primarily ${catDom.value}` : '';
      return {
        type: 'pattern',
        message: `Looking at the trend, motivation has come down compared to earlier ratings. Recent activity has been ${stimLabel}${cat}. Might be worth reflecting on what's changed.`,
        generatedFrom: 'motivation_trending_down'
      };
    }
  }

  const linked = motivations.filter(m => m.related_activity_id);
  if (linked.length >= 2) {
    const byActivity = {};
    for (const m of linked) {
      if (!byActivity[m.related_activity_id]) byActivity[m.related_activity_id] = [];
      byActivity[m.related_activity_id].push(m);
    }
    let notablePair = null;
    for (const entries of Object.values(byActivity)) {
      const before = entries.find(m => m.entry_context === 'Before activity');
      const after = entries.find(m => m.entry_context === 'After activity');
      if (before && after && Math.abs(after.rating - before.rating) >= 2) {
        notablePair = { before, after, diff: after.rating - before.rating };
      }
    }
    if (notablePair) {
      const dir = notablePair.diff > 0 ? 'higher' : 'lower';
      const pts = Math.abs(notablePair.diff);
      return {
        type: 'pattern',
        message: `There's a ${pts}-point ${dir}ward shift in motivation around the linked activity (${notablePair.before.rating} → ${notablePair.after.rating}). Worth thinking about what might have driven that.`,
        generatedFrom: 'before_after_change'
      };
    }
  }

  const last10 = activities.slice(-10);
  if (last10.length >= 3) {
    const catDom = dominantValue(last10.map(a => a.category));
    if (catDom && catDom.ratio >= 0.4) {
      return {
        type: 'pattern',
        message: `${catDom.value} makes up ${catDom.count} of your last ${last10.length} logged entries. It could be interesting to see how motivation ratings sit alongside that.`,
        generatedFrom: 'dominant_category'
      };
    }
    const uniqueCats = new Set(last10.map(a => a.category));
    if (uniqueCats.size >= 3) {
      return {
        type: 'info',
        message: 'Activity types have been fairly spread out lately. A few more entries should help bring clearer patterns into view.',
        generatedFrom: 'mixed_activities'
      };
    }
  }

  return {
    type: 'info',
    message: 'Keep adding entries. Patterns will start to show once there\'s a bit more data to work with.',
    generatedFrom: 'default'
  };
}

function generateFeedbackPair(activities, motivations) {
  const primary = generateFeedback(activities, motivations);

  if (['dominant_category', 'mixed_activities', 'insufficient_data'].includes(primary.generatedFrom) || activities.length < 3) {
    return { primary, secondary: null };
  }

  const last10 = activities.slice(-10);
  const catDom = dominantValue(last10.map(a => a.category));
  if (catDom && catDom.ratio >= 0.3) {
    return {
      primary,
      secondary: {
        type: 'pattern',
        message: `${catDom.value} shows up in ${catDom.count} of your last ${last10.length} entries. Comparing this with your motivation ratings over the same stretch might reveal something useful.`,
        generatedFrom: 'secondary_dominant_category'
      }
    };
  }

  return { primary, secondary: null };
}

module.exports = { generateFeedback, generateFeedbackPair };
