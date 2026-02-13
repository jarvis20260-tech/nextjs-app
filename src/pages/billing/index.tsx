import React from 'react';
import { PhoneVerificationGuard } from '../../components/guards/PhoneVerificationGuard';

export default function BillingPage() {
  return (
    <PhoneVerificationGuard>
      <div>
        <h2>Billing Page</h2>
        <p>Your billing information will appear here.</p>
      </div>
    </PhoneVerificationGuard>
  );
}
