const User = require("../models/User");
const { generateToken } = require("../middleware/auth");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, institution, nationality, dateOfBirth } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: "User already exists" });
    }

    const userData = {
      name,
      email,
      password,
      role,
      nationality,
      dateOfBirth,
      avatar: name ? name.charAt(0).toUpperCase() : undefined,
    };

    if (role === "student") {
      userData.studentTier = "registered";
      userData.profileCompletion = 25;
    } else {
      userData.profileCompletion = 50;
      userData.institutionName = institution; // Store directly for non-students
    }

    const user = await User.create(userData);
    const token = generateToken(user._id);

    // Filter password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Please provide an email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password").populate('shortlist.itemId');
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
