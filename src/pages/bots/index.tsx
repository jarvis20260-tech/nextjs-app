import React from 'react';
import { PhoneVerificationGuard } from '../../components/guards/PhoneVerificationGuard';

export default function BotsPage() {
  return (
    <PhoneVerificationGuard>
      <div>
        <h2>Bots Page</h2>
        <p>Your bots will appear here.</p>
      </div>
    </PhoneVerificationGuard>
  );
}
