const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Company = require('../models/Company');

// Student Register
router.post('/student-register', async (req, res) => {
  try {
    const { full_name, email, password, roll_number, department, year_of_graduation, cgpa } = req.body;
    
    // Validate required fields
    if (!full_name || !email || !password || !roll_number || !department || !year_of_graduation || !cgpa) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    // Check for existing student
    let existing = await User.findOne({ $or: [{ email }, { roll_number }] });
    if (existing) {
      if (existing.email === email) return res.status(400).json({ message: 'Email already in use.' });
      if (existing.roll_number === roll_number) return res.status(400).json({ message: 'Roll number already registered.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    
    const user = new User({
      full_name,
      email,
      password: hashed,
      roll_number,
      department,
      year_of_graduation,
      cgpa,
      skills: req.body.skills || []
    });

    await user.save();
    return res.status(201).json({ message: 'Student registered successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// Company Register
router.post('/company-register', async (req, res) => {
  try {
    const { company_name, email, password, industry, company_size, location } = req.body;
    
    // Validate required fields
    if (!company_name || !email || !password || !industry || !company_size || !location) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    // Check for existing company
    let existing = await Company.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already in use.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    
    const company = new Company({
      company_name,
      email,
      password: hashed,
      industry,
      company_size,
      location,
      website: req.body.website,
      description: req.body.description
    });

    await company.save();
    return res.status(201).json({ message: 'Company registered successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// Student Login
router.post('/student-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const payload = { id: user._id, type: 'student' };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '12h' });

    return res.json({
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        roll_number: user.roll_number,
        department: user.department,
        year_of_graduation: user.year_of_graduation,
        cgpa: user.cgpa
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// Company Login
router.post('/company-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const company = await Company.findOne({ email });
    if (!company) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, company.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const payload = { id: company._id, type: 'company' };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '12h' });

    return res.json({
      token,
      user: {
        id: company._id,
        company_name: company.company_name,
        email: company.email,
        industry: company.industry,
        location: company.location
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
