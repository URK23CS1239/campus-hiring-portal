import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const [loginType, setLoginType] = useState('student'); // 'student' or 'company'
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Please enter email and password.');
      return;
    }
    try {
      const res = await api.post(`/auth/${loginType}-login`, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.setItem('userType', loginType);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <h2>Welcome Back!</h2>
        <p>Please login to continue</p>
      </div>

      <div className="login-options">
        <button 
          className={`login-type-button ${loginType === 'student' ? 'active' : ''}`}
          onClick={() => setLoginType('student')}
        >
          Student Login
        </button>
        <button 
          className={`login-type-button ${loginType === 'company' ? 'active' : ''}`}
          onClick={() => setLoginType('company')}
        >
          Company Login
        </button>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email Address</label>
          <input 
            type="email" 
            name="email" 
            value={form.email} 
            onChange={handleChange}
            placeholder={`Enter your ${loginType === 'student' ? 'student' : 'company'} email`}
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            name="password" 
            value={form.password} 
            onChange={handleChange}
            placeholder="Enter your password"
          />
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <button type="submit" className="submit-button">
          Login as {loginType === 'student' ? 'Student' : 'Company'}
        </button>
      </form>

      <div className="register-link">
        Don't have an account? <Link to={`/register?type=${loginType}`}>Register as {loginType}</Link>
      </div>
    </div>
  );
}
