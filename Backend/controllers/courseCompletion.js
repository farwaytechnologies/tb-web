const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const StudentReward = require('../models/StudentReward');

// Keep progress, enrollment and points together on Atlas. Local standalone
// MongoDB has no transactions; use the same guarded updates there.
async function withCompletionSession(work) {
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== 'isdbgrid') return work(null);
  // The pinned driver returns commit metadata rather than the callback value.
  let result;
  await mongoose.connection.transaction(async session => {
    result = await work(session);
  });
  result?.$session?.(null);
  return result;
}

async function changePoints(userId, courseId, points, reason, session) {
  const filter = { userId };
  if (points < 0) filter.points = { $gte: -points };
  await StudentReward.updateOne(filter, {
    $inc: { points },
    $push: { history: { points, reason, courseId, date: new Date() } },
  }, { upsert: points > 0, session });
}

async function completeCourse(enrollment, course, session) {
  const { userId, certificateId } = enrollment;
  const completedAt = enrollment.completedAt || new Date();
  const updated = await Enrollment.findOneAndUpdate(
    { _id: enrollment._id, completed: enrollment.completed, certificateId: certificateId ?? null },
    { $set: {
      completed: true,
      completedAt,
      certificateId: certificateId || `CERT-${Date.now()}-${randomBytes(6).toString('hex').toUpperCase()}`,
    } },
    { new: true, session }
  );
  // A retained ID marks a reactivation. Legacy auto-completions may already
  // have received the bonus without receiving a certificate.
  if (updated && !certificateId && !enrollment.completed) {
    const alreadyAwarded = await StudentReward.exists({
      userId, history: { $elemMatch: { courseId: course._id, reason: /^Course completed(:|$)/ } },
    }).session(session);
    if (!alreadyAwarded)
      await changePoints(userId, course._id, 100, `Course completed: ${course.title}`, session);
  }
  return updated;
}

module.exports = { withCompletionSession, changePoints, completeCourse };
