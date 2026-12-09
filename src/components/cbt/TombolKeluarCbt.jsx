import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { hapusSesiCbt } from '../../lib/sesiCbt.js';

/**
 * Mengakhiri sesi CBT lokal dan kembali ke halaman login CBT.
 * Sesi LMS (user_token/user_role) sengaja tidak disentuh.
 */
export default function TombolKeluarCbt({ className = '' }) {
  const navigate = useNavigate();

  const keluar = () => {
    hapusSesiCbt(window.localStorage);
    navigate('/cbt/login', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={keluar}
      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-[13px] font-semibold text-gray-600 hover:bg-gray-50 transition-colors ${className}`}
    >
      <LogOut size={14} />
      Keluar
    </button>
  );
}
