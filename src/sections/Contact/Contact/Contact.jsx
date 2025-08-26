// src/sections/Contact/Contact.jsx
import React, { useState, useCallback, memo } from 'react';
import { Mail, Phone, MapPin, Send, Github, Linkedin } from 'lucide-react';
import { useViewport } from '../../../contexts/ViewportContext';
import { GlassCard } from '../../../components/UI';
import GlassButton from '../../../components/GlassButton/GlassButton'
import styles from './Contact.module.css';

const Contact = memo(() => {
  const { dimensions } = useViewport();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Form submitted:', formData);
    setIsSubmitting(false);
    
    // Reset form
    setFormData({ name: '', email: '', message: '' });
  }, [formData]);

  return (
    <div 
      className={styles.contactSection}
      style={{
        '--container-width': `${dimensions.width}px`,
        '--container-height': `${dimensions.height}px`,
        '--container-vw': `${dimensions.vw}px`,
        '--container-vh': `${dimensions.vh}px`,
      }}
    >
      <div className={styles.contactContainer}>
        <div className={styles.contactHeader}>
          <h2 className={styles.contactTitle}>Get In Touch</h2>
          <p className={styles.contactSubtitle}>
            Let's discuss opportunities and collaborations
          </p>
        </div>

        <div className={styles.contactContent}>
          {/* Contact Info */}
          <GlassCard className={styles.contactInfo}>
            <h3>Contact Information</h3>
            <div className={styles.contactItem}>
              <Mail size={20} />
              <span>ipstat.care@gmail.com</span>
            </div>
            <div className={styles.contactItem}>
              <MapPin size={20} />
              <span>Delhi, India</span>
            </div>
            
            <div className={styles.socialLinks}>
              <a href="https://github.com/K-Ore" target="_blank" rel="noopener noreferrer">
                <Github size={24} />
              </a>
              <a href="https://linkedin.com/in/vipul-sahdev-750312353" target="_blank" rel="noopener noreferrer">
                <Linkedin size={24} />
              </a>
            </div>
          </GlassCard>

          {/* Contact Form */}
          <GlassCard className={styles.contactForm}>
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className={styles.formInput}
                />
              </div>
              
              <div className={styles.formGroup}>
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className={styles.formInput}
                />
              </div>
              
              <div className={styles.formGroup}>
                <textarea
                  name="message"
                  placeholder="Your Message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className={styles.formTextarea}
                />
              </div>
              
              <GlassButton
                type="submit"
                disabled={isSubmitting}
                className={styles.submitButton}
              >
                <Send size={18} />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </GlassButton>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
});

Contact.displayName = 'Contact';

export default Contact;
