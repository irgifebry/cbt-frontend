import { Navigate } from 'react-router-dom';
import { bacaSesiCbt } from '../../lib/sesiCbt.js';
import { peranDiizinkan } from '../../lib/otorisasiCbt.js';

// Tujuan setelah peran tidak sesuai dengan rute yang diminta.
const HALAMAN_PERAN = {
  peserta: '/cbt',
  instruktur: '/dosen/cbt/ujian',
};

export default function ProtectedRouteCbt({ children, peran }) {
  const sesi = bacaSesiCbt(window.localStorage);

  if (!sesi) {
    return <Navigate to="/cbt/login" replace />;
  }

  const daftarPeran = Array.isArray(peran) ? peran : [peran];
  if (peranDiizinkan(sesi.peran, daftarPeran) === false) {
    return <Navigate to={HALAMAN_PERAN[sesi.peran] ?? '/cbt/login'} replace />;
  }

  return children;
}
