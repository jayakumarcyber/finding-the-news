import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { VerificationInput } from '../components/VerificationInput';
import { TrustSafetySection } from '../components/TrustSafetySection';
import { VerificationFlow } from '../components/VerificationFlow';
import { FeatureCard } from '../components/FeatureCard';

export const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleClaimSubmit = (claimText: string) => {
    // Navigate to /verify workspace with state
    navigate('/verify', { state: { claimText } });
  };

  return (
    <div className="space-y-4">
      <HeroSection />
      <VerificationInput onVerifySubmit={handleClaimSubmit} />
      <TrustSafetySection />
      <VerificationFlow />
      <FeatureCard />
    </div>
  );
};
