const JobApplication = require('../models/JobApplication');
const resumes = require('./resumeStorage');

// Submit job application
exports.submitApplication = async (req, res) => {
  try {
    const { jobId, name, email, experience, course, coverLetter } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required.' });
    }

    const newApplication = new JobApplication({
      jobId, name, email, experience, course, coverLetter,
      resumeUrl: resumes.createUrl(req.file),
    });
    await newApplication.validate();
    await resumes.save(newApplication.resumeUrl, req.file.buffer);
    await newApplication.save();
    res.status(201).json({ message: 'Application submitted successfully.' });
  } catch (error) {
    console.error('Application submission failed; check storage reconciliation.');
    res.status(500).json({ message: 'Failed to submit application.' });
  }
};

// Get all applications (admin)
exports.getAllApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find().sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications.' });
  }
};

// Delete application (admin)
exports.deleteApplication = async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    await resumes.remove(application.resumeUrl);
    await JobApplication.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application deleted.' });
  } catch (error) {
    console.error('Application removal failed; check storage reconciliation.');
    res.status(500).json({ message: 'Error deleting application.' });
  }
};
