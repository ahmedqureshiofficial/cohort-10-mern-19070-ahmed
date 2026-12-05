import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Sparkles,
  CheckSquare,
  Layers,
  Tag,
} from 'lucide-react';
import './Login.css';

export interface LoginFormState {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginErrors {
  email?: string;
  password?: string;
}

export interface LoginProps {
  onLoginSuccess?: (data: LoginFormState) => void;
  onGoogleLogin?: () => void;
  onSwitchToSignup?: () => void;
  onForgotPassword?: (email: string) => void;
}

const BackgroundNotesCollage: React.FC = () => {
  return (
    <div className="bg-collage" aria-hidden="true">
      {/* Top-Left Tilted Workspace Card */}
      <div className="collage-card card-top-left">
        <div className="collage-card-header">
          <div className="badge-purple">
            <FileText size={16} />
          </div>
          <div>
            <div className="line-md" />
            <div className="line-sm" />
          </div>
        </div>
        <div className="collage-bars">
          <div className="bar" />
          <div className="bar w-85" />
          <div className="bar w-65" />
        </div>
        <div className="collage-tag-row">
          <span className="mini-tag">#ideas</span>
          <span className="mini-tag">#sprint</span>
        </div>
        <div className="collage-pill-btn" />
      </div>

      {/* Bottom-Left 3D Sticky Note Card */}
      <div className="collage-card card-bottom-left">
        <div className="sticky-label">
          <Sparkles size={14} />
          <span>Pinned Note</span>
        </div>
        <div className="collage-bars">
          <div className="bar-white w-90" />
          <div className="bar-white w-75" />
          <div className="bar-white w-80" />
        </div>
      </div>

      {/* Top-Right Checklist & Folders Card */}
      <div className="collage-card card-top-right">
        <div className="checklist-header">
          <CheckSquare size={18} color="#6C3CE9" />
          <div className="bar w-50" />
        </div>
        <div className="checklist-items">
          {[1, 2, 3].map((item) => (
            <div key={item} className="checklist-row">
              <div className="checkbox-mock checked" />
              <div className="bar" />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-Right Digital Canvas Mock */}
      <div className="collage-card card-bottom-right">
        <div className="split-preview">
          <div className="split-preview-left">
            <Layers size={20} color="#6C3CE9" />
          </div>
          <div className="split-preview-right">
            <div className="bar w-65" />
            <div className="bar" />
            <div className="bar w-85" />
          </div>
        </div>
      </div>
    </div>
  );
};

/* Custom 3D Digital Note Illustration for Left Panel */
const Digital3DNoteScene: React.FC = () => {
  return (
    <div className="scene-3d-container" aria-hidden="true">
      {/* Glowing Ambient Orbs */}
      <div className="orb-3d orb-top" />
      <div className="orb-3d orb-bottom" />

      {/* 3D Floating Stack */}
      <div className="iso-stage">
        {/* Back Tilted 3D Note Layer */}
        <div className="note-card-3d back-layer">
          <div className="note-3d-dots">
            <span />
            <span />
            <span />
          </div>
          <div className="note-3d-line w-60" />
          <div className="note-3d-line w-85" />
          <div className="note-3d-line w-70" />
        </div>

        {/* Main Glassmorphic 3D Digital Notepad */}
        <div className="note-card-3d main-layer">
          <div className="note-3d-header">
            <div className="note-3d-badge">
              <Sparkles size={14} color="#FBBF24" />
            </div>
            <div className="note-3d-title-group">
              <div className="note-3d-title-bar" />
              <div className="note-3d-sub-bar" />
            </div>
          </div>

          <div className="note-3d-checklist">
            <div className="note-3d-task">
              <span className="task-check done" />
              <div className="note-3d-line w-80" />
            </div>
            <div className="note-3d-task">
              <span className="task-check done" />
              <div className="note-3d-line w-65" />
            </div>
            <div className="note-3d-task">
              <span className="task-check" />
              <div className="note-3d-line w-75" />
            </div>
          </div>

          <div className="note-3d-footer">
            <span className="pill-3d">
              <Tag size={10} /> Design
            </span>
            <span className="pill-3d amber">Synced</span>
          </div>
        </div>

        {/* Floating 3D Sticky Note Cube */}
        <div className="floating-sticky-3d">
          <div className="sticky-fold" />
          <div className="sticky-line w-75" />
          <div className="sticky-line w-55" />
        </div>

        {/* Floating 3D Digital Stylus */}
        <div className="stylus-3d">
          <div className="stylus-cap" />
          <div className="stylus-body" />
          <div className="stylus-tip" />
        </div>
      </div>
    </div>
  );
};

export const Login: React.FC<LoginProps> = ({
  onLoginSuccess,
  onGoogleLogin,
  onSwitchToSignup,
  onForgotPassword,
}) => {
  const [formData, setFormData] = useState<LoginFormState>({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: LoginErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name as keyof LoginErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (statusMessage) setStatusMessage(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setStatusMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      setStatusMessage('Welcome back to NoteFlow!');
      onLoginSuccess?.(formData);
    }, 800);
  };

  const handleGoogleClick = () => {
    setIsGoogleLoading(true);
    setStatusMessage(null);

    setTimeout(() => {
      setIsGoogleLoading(false);
      setStatusMessage('Signed in with Google!');
      onGoogleLogin?.();
    }, 700);
  };

  const handleForgotClick = () => {
    if (onForgotPassword) {
      onForgotPassword(formData.email);
    } else {
      setStatusMessage(
        formData.email
          ? `Password reset link sent to ${formData.email}`
          : 'Enter your email above to reset password'
      );
    }
  };

  return (
    <div className="login-page">
      {/* Tilted Background Notes Cards */}
      <BackgroundNotesCollage />

      {/* Horizontal Tablet Bezel Frame */}
      <div className="tablet-frame">
        {/* Top Centered Tablet Notch */}
        <div className="tablet-notch" aria-hidden="true" />

        {/* Inner Split Card */}
        <div className="split-card">
          {/* Left Side: Digital 3D Note Visual */}
          <div className="visual-panel">
            <Digital3DNoteScene />
          </div>

          {/* Right Side: Clean Login Form Container */}
          <div className="form-panel">
            <div className="form-wrapper">
              {/* Brand Logo */}
              <div className="brand-header">
                <div className="brand-icon-box" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M7 18V9.5C7 6.73858 9.23858 4.5 12 4.5C14.7614 4.5 17 6.73858 17 9.5V18"
                      stroke="white"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="13.5" r="2.2" fill="white" />
                  </svg>
                  <span className="brand-dot" />
                </div>
                <h1 className="form-title">Welcome back</h1>
                <p className="form-subtitle">Sign in to access your notes</p>
              </div>

              {/* Status Banner */}
              {statusMessage && (
                <div role="alert" className="success-banner">
                  <CheckCircle2 size={14} />
                  <span>{statusMessage}</span>
                </div>
              )}

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isGoogleLoading || isLoading}
                className="google-btn"
              >
                {isGoogleLoading ? (
                  <Loader2 size={15} className="spin" />
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.01v3.14C3.05 21.23 7.24 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.01C.37 7.45 0 8.88 0 10.38s.37 2.93 1.01 4.2l4.02-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.77 1.01 6.82l4.02 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="divider">
                <span className="divider-line" />
                <span className="divider-text">Or</span>
                <span className="divider-line" />
              </div>

              {/* Login Form Fields */}
              <form onSubmit={handleSubmit} noValidate className="auth-form">
                <div className="input-group">
                  <label htmlFor="login-email" className="input-label">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    className={`input-field ${errors.email ? 'input-error' : ''}`}
                  />
                  {errors.email && (
                    <p className="error-text">
                      <AlertCircle size={11} /> {errors.email}
                    </p>
                  )}
                </div>

                <div className="input-group">
                  <label htmlFor="login-password" className="input-label">
                    Password
                  </label>
                  <div className="password-wrapper">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className={`input-field password-input ${
                        errors.password ? 'input-error' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="eye-btn"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="error-text">
                      <AlertCircle size={11} /> {errors.password}
                    </p>
                  )}
                </div>

                {/* Remember Me & Forgot Password Row */}
                <div className="login-options">
                  <label className="remember-label">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="remember-checkbox"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleForgotClick}
                    className="forgot-link"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Primary Pill CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="submit-btn"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={14} className="spin" />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <span>Login</span>
                  )}
                </button>
              </form>

              {/* Switch to Signup */}
              <p className="switch-text">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={onSwitchToSignup}
                  className="switch-link"
                >
                  Sign up
                </button>
              </p>

              {/* Social Icons */}
              <div className="social-links" aria-label="Social links">
                <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12c0-5.523-4.477-10-10-10Z" />
                  </svg>
                </a>
                <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23Z" />
                  </svg>
                </a>
                <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25ZM12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                  </svg>
                </a>
                <a href="#linkedin" onClick={(e) => e.preventDefault()} aria-label="LinkedIn">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
