import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ShoppingCart } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="h-16 w-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
        <p className="text-sm text-slate-500 max-w-sm">
          This area is restricted strictly to the <strong>Store Owner (Kanwar Ji)</strong>. Counter cashier accounts do not have permission to view distributor margins or wholesale costs.
        </p>
      </div>

      <div className="pt-2">
        <Button
          variant="primary"
          onClick={() => navigate('/pos')}
          className="gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Return to POS Terminal</span>
        </Button>
      </div>
    </div>
  );
};
