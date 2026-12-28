const LearningProgress = require('../models/LearningProgress');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const { withCompletionSession, changePoints, completeCourse } = require('./courseCompletion');

const LESSON_POINTS = 10;

// GET /api/progress/:userId
exports.getUserProgress = async (req, res) => {
  try {
    const progress = await LearningProgress.find({ userId: req.params.userId })
      .populate('courseId', 'title image modules instructor level');
    res.json(progress);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/progress/:userId/:courseId
exports.getCourseProgress = async (req, res) => {
  try {
    const progress = await LearningProgress.findOne({
      userId: req.params.userId,
      courseId: req.params.courseId,
    });
    res.json(progress || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

async function updateLesson(req, res, mark) {
  const { userId, courseId, enrollmentId, lessonKey } = req.body;
  if (![userId, courseId, lessonKey].every(v => typeof v === 'string' && v) ||
      (mark && !enrollmentId) || (enrollmentId != null && typeof enrollmentId !== 'string'))
    return res.status(400).json({ error: 'Missing or invalid lesson fields' });

  try {
    const filter = { userId, courseId, status: 'Accepted' };
    if (enrollmentId != null) filter._id = enrollmentId;
    const result = await withCompletionSession(async session => {
      const enrollment = await Enrollment.findOne(filter).session(session);
      if (!enrollment) return { status: 403, error: 'Accepted enrollment required' };
      const course = await Course.findById(courseId).select('title modules.videos._id').session(session);
      if (!course) return { status: 404, error: 'Course not found' };

      // Match the module-video keys used by CourseModule.jsx. Never award a
      // certificate based on the lesson count supplied by a browser.
      const keys = new Set();
      course.modules.forEach((module, i) => module.videos.forEach((_, j) => keys.add(`${i}-${j}`)));
      if (!keys.has(lessonKey)) return { status: 400, error: 'Unknown lesson' };

      const previous = await LearningProgress.findOne({ userId, courseId }).session(session);
      if (!previous && !mark) return {};
      const completed = new Set((previous?.completedLessons || []).filter(key => keys.has(key)));
      const changed = completed.has(lessonKey) !== mark;
      if (mark) completed.add(lessonKey);
      else completed.delete(lessonKey);

      const finished = completed.size === keys.size;
      const now = new Date();
      const values = {
        enrollmentId: enrollment._id,
        completedLessons: [...completed],
        totalLessons: keys.size,
        progressPercent: finished ? 100 : Math.min(99, Math.round(completed.size * 100 / keys.size)),
        completedAt: finished ? previous?.completedAt || now : null,
        lastAccessedAt: now,
      };
      const progress = previous
        ? await LearningProgress.findOneAndUpdate(
          { _id: previous._id, __v: previous.__v },
          { $set: values, $inc: { __v: 1 } }, { new: true, session })
        : await new LearningProgress({ userId, courseId, ...values }).save({ session });
      if (!progress) return { status: 409, error: 'Progress changed. Refresh and try again.' };

      if (changed) {
        await changePoints(userId, courseId, mark ? LESSON_POINTS : -LESSON_POINTS,
          mark ? 'Lesson completed' : 'Lesson unmarked', session);
      }
      if (finished && (!enrollment.completed || !enrollment.certificateId)) {
        await completeCourse(enrollment, course, session);
      } else if (!finished && previous?.completedAt && enrollment.completed) {
        // Keep the original ID for reactivation. Listing and verification both
        // require completed:true, so the certificate is inactive while reopened.
        await Enrollment.updateOne({ _id: enrollment._id },
          { $set: { completed: false, completedAt: null } }, { session });
      }
      return progress;
    });
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json(result);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Progress changed. Refresh and try again.' });
    res.status(500).json({ error: 'Unable to save lesson progress' });
  }
}

exports.markLesson = (req, res) => updateLesson(req, res, true);
exports.unmarkLesson = (req, res) => updateLesson(req, res, false);
