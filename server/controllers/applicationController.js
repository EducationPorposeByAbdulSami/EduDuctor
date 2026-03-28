const Application = require("../models/Application");
const Program = require("../models/Program");
const Scholarship = require("../models/Scholarship");

// @desc    Get all applications for current student
// @route   GET /api/applications/me
// @access  Private (Student)
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ studentId: req.user.id }).sort("-createdAt");
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all applications sent to current institution
// @route   GET /api/applications/institution
// @access  Private (University / Scholarship Org)
exports.getInstitutionApplications = async (req, res) => {
  try {
    const applications = await Application.find({ targetOwnerId: req.user.id }).sort("-createdAt");
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private (Owner or Target Institution)
exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    // Check ownership
    const isOwner = application.studentId.toString() === req.user.id;
    const isTarget = application.targetOwnerId.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isTarget && !isAdmin) {
      return res.status(401).json({ success: false, error: "Not authorized to access this application" });
    }

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new application
// @route   POST /api/applications
// @access  Private (Student)
exports.createApplication = async (req, res) => {
  try {
    // Expects targetId, targetType ('program' or 'scholarship'), documents array
    const { targetId, targetType, documents } = req.body;

    // Validate target exists and get targetOwnerId and title
    let target;
    if (targetType === "program") {
      target = await Program.findById(targetId);
    } else if (targetType === "scholarship") {
      target = await Scholarship.findById(targetId);
    }

    if (!target) {
      return res.status(404).json({ success: false, error: "Target not found" });
    }

    // Check if user already applied
    const existing = await Application.findOne({
      studentId: req.user.id,
      targetId: targetId,
    });

    if (existing) {
      return res.status(400).json({ success: false, error: "You have already applied to this program/scholarship" });
    }

    let cgpa = undefined;
    if (req.user.academicInfo && req.user.academicInfo.length > 0) {
      cgpa = req.user.academicInfo[0].cgpa;
    }

    const application = await Application.create({
      studentId: req.user.id,
      targetType,
      targetId,
      targetOwnerId: target.ownerId,
      studentName: req.user.name,
      studentEmail: req.user.email,
      studentCgpa: cgpa,
      targetTitle: target.title,
      documents: documents || [],
    });

    // Update analytics counters
    target.applicationsCount += 1;
    target.pendingCount += 1;
    await target.save();

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    console.error("Create Application Error:", error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (University / Scholarship Org)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    let application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ success: false, error: "Application not found" });
    }

    if (application.targetOwnerId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(401).json({ success: false, error: "Not authorized to update this application" });
    }

    const oldStatus = application.status;
    application.status = status;
    await application.save();

    // Adjust analytics if moving from pending -> accepted/rejected
    let target;
    if (application.targetType === "program") target = await Program.findById(application.targetId);
    else target = await Scholarship.findById(application.targetId);

    if (target) {
      if (oldStatus === "pending") target.pendingCount = Math.max(0, target.pendingCount - 1);
      if (oldStatus === "accepted") target.acceptedCount = Math.max(0, target.acceptedCount - 1);
      if (oldStatus === "rejected") target.rejectedCount = Math.max(0, target.rejectedCount - 1);

      if (status === "pending") target.pendingCount += 1;
      if (status === "accepted") target.acceptedCount += 1;
      if (status === "rejected") target.rejectedCount += 1;
      await target.save();
    }

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
