import PrepActivity from '../models/PrepActivity.model.js';

export const recordAssessmentActivity = async ({ userId, activityKey, category, correct, total, weakAreas, strengths }) =>
  PrepActivity.create({
    userId,
    activityKey,
    kind: 'assessment',
    category,
    title: `${category[0].toUpperCase()}${category.slice(1)} practice`,
    score: total === 100 ? correct : Math.round((correct / total) * 100),
    correct,
    total,
    weakAreas: weakAreas.slice(0, 10),
    strengths: strengths.slice(0, 10),
  });

export const recordInterviewActivity = async ({ userId, role, category, score, strengths, weakAreas }) =>
  PrepActivity.create({
    userId,
    kind: 'interview',
    category,
    title: `${role} mock interview`,
    score,
    strengths: strengths.slice(0, 10),
    weakAreas: weakAreas.slice(0, 10),
  });

export const getRecentPrepActivities = async (userId, limit = 20) =>
  PrepActivity.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();

export const getDashboardProgress = async (userId) => {
  const activities = await getRecentPrepActivities(userId, 50);
  const assessments = activities.filter((activity) => activity.kind === 'assessment');
  const interviews = activities.filter((activity) => activity.kind === 'interview');
  const average = (items) => items.length
    ? Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length)
    : null;
  const weakAreaCounts = new Map();
  for (const activity of activities) {
    for (const area of activity.weakAreas) weakAreaCounts.set(area, (weakAreaCounts.get(area) || 0) + 1);
  }

  return {
    sample_size: activities.length,
    assessments: { count: assessments.length, average_score: average(assessments) },
    interviews: { count: interviews.length, average_score: average(interviews) },
    top_weak_areas: [...weakAreaCounts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 4)
      .map(([topic, count]) => ({ topic, count })),
    recent_activities: activities.slice(0, 5),
  };
};
