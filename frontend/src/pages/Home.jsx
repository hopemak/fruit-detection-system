import { Link } from "react-router-dom";
import {
  ArrowRight,
  ScanSearch,
  Camera,
  Image as ImageIcon,
  BrainCircuit,
  Leaf,
  ShieldCheck,
  Zap,
  Upload,
} from "lucide-react";
import "../App.css";

export default function Home() {
  return (
    <div className="website">
      <nav className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <Leaf size={23} />
          </span>
          SPOTLESS TECH
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <Link to="/recognize" className="nav-button">
          Get Started <ArrowRight size={17} />
        </Link>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot"></span>
            ARTIFICIAL INTELLIGENCE
          </div>

          <div className="hero-title">
            <span className="hero-brand">SPOTLESS TECH</span>
            <div className="title-frame">
              <h1>
                FRUITS & VEGETABLES
                <br />
                RECOGNITION
                <br />
                SYSTEM
              </h1>
            </div>
          </div>

          <p className="hero-description">
            Discover intelligent fruit and vegetable recognition powered by
            computer vision and machine learning.
          </p>

          <div className="hero-actions">
            <Link to="/recognize" className="primary-button">
              Start Recognition <ArrowRight size={18} />
            </Link>
            <a href="#how-it-works" className="secondary-button">
              Explore System
            </a>
          </div>

          <div className="hero-note">
            <ShieldCheck size={17} />
            AI-powered image recognition platform
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1000"
            alt="Fresh fruits and vegetables"
          />
          <div className="image-label">
            <ScanSearch size={20} />
            <div>
              <strong>SMART RECOGNITION</strong>
              <span>Computer Vision Technology</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features section" id="features">
        <div className="section-heading">
          <span className="section-label">WHAT WE OFFER</span>
          <h2>Intelligence meets freshness.</h2>
          <p>
            Powerful tools for identifying and understanding fruits and
            vegetables.
          </p>
        </div>

        <div className="feature-grid">
          <Feature
            icon={<ScanSearch size={25} />}
            title="AI Recognition"
            description="Identify fruits and vegetables using a trained machine learning model."
          />
          <Feature
            icon={<Camera size={25} />}
            title="Live Camera"
            description="Capture images directly using your device camera for recognition."
          />
          <Feature
            icon={<ImageIcon size={25} />}
            title="Image Upload"
            description="Upload an image from your device and analyze its contents."
          />
          <Feature
            icon={<BrainCircuit size={25} />}
            title="Smart Classification"
            description="Receive predicted categories and model confidence scores."
          />
        </div>
      </section>

      <section className="how-section section" id="how-it-works">
        <div className="section-heading">
          <span className="section-label">SIMPLE PROCESS</span>
          <h2>How the system works</h2>
          <p>Three steps towards intelligent recognition.</p>
        </div>

        <div className="steps">
          <Step
            number="01"
            icon={<Upload size={25} />}
            title="Upload Image"
            description="Select a fruit or vegetable image from your device."
          />
          <Step
            number="02"
            icon={<BrainCircuit size={25} />}
            title="AI Analysis"
            description="The trained computer vision model processes the image."
          />
          <Step
            number="03"
            icon={<ScanSearch size={25} />}
            title="Get Results"
            description="View the predicted class and confidence score."
          />
        </div>
      </section>

      <section className="recognize-section" id="recognize">
        <div>
          <span className="section-label">READY TO EXPLORE?</span>
          <h2>Let AI recognize your fruits.</h2>
          <p>Start exploring intelligent fruit and vegetable classification.</p>
        </div>

        <Link to="/recognize" className="primary-button">
          Start Recognition <ArrowRight size={18} />
        </Link>
      </section>

      <section className="about section" id="about">
        <div className="about-icon">
          <Zap size={30} />
        </div>
        <div>
          <span className="section-label">ABOUT SPOTLESS TECH</span>
          <h2>Technology for smarter recognition.</h2>
          <p>
            SPOTLESS TECH is an intelligent recognition platform designed to
            demonstrate how artificial intelligence and computer vision can
            identify and classify fruits and vegetables.
          </p>
        </div>
      </section>

      <footer className="footer">
        <a href="#home" className="brand">
          <Leaf size={21} /> SPOTLESS TECH
        </a>
        <p>© {new Date().getFullYear()} SPOTLESS TECH. All rights reserved.</p>
      </footer>
    </div>
  );
}

function Feature({ icon, title, description }) {
  return (
    <article className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function Step({ number, icon, title, description }) {
  return (
    <article className="step-card">
      <span className="step-number">{number}</span>
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
