import { useState } from "react";
import { useNavigate } from "react-router-dom";
import cbtApi from "../../config/cbtApi.js";
import { mapCbtError } from "../../lib/cbtErrors.js";
import { hapusSesiCbt, simpanSesiCbt } from "../../lib/sesiCbt.js";
import { peranDiizinkan } from "../../lib/otorisasiCbt.js";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";

const DAFTAR_PERAN = ["peserta", "instruktur"];

function tujuanPeran(peran) {
  return peran === "instruktur" ? "/dosen/cbt/ujian" : "/cbt";
}

export default function LoginCbtPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [memproses, setMemproses] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setPesanError("");
    setMemproses(true);
    // Upaya login selalu mengawali sesi bersih: gagal login tidak boleh
    // menyisakan cbt_token dari percobaan sebelumnya.
    hapusSesiCbt(window.localStorage);

    try {
      const { data: payload } = await cbtApi.post("/login", { email, password });
      const peran = payload?.data?.user?.role;

      if (
        payload?.success !== true ||
        typeof payload?.data?.token !== "string" ||
        !peranDiizinkan(peran, DAFTAR_PERAN)
      ) {
        setPesanError(mapCbtError({ response: { data: payload, status: 200 } }).message);
        return;
      }

      simpanSesiCbt(window.localStorage, { token: payload.data.token, peran });

      // /me dipanggil lewat interceptor Bearer: membuktikan token CBT dipakai.
      const profil = await cbtApi.get("/me");
      const peranProfil = profil?.data?.data?.role;

      // /me adalah sumber kebenaran peran. Guard rute membaca `cbt_peran` yang
      // disimpan saat login, jadi jika peran /me berbeda, tujuan navigasi akan
      // langsung dipantulkan guard. Hentikan, hapus sesi, laporkan peran invalid.
      if (
        !peranDiizinkan(peranProfil, DAFTAR_PERAN) ||
        peranProfil !== peran
      ) {
        hapusSesiCbt(window.localStorage);
        setPesanError("Peran CBT tidak valid.");
        return;
      }

      navigate(tujuanPeran(peranProfil), { replace: true });
    } catch (error) {
      hapusSesiCbt(window.localStorage);
      // cbtApi sudah memetakan error menjadi {message, status}; jangan dipetakan
      // dua kali karena pesan server akan hilang.
      const info =
        typeof error?.status === 'number' ? error : mapCbtError(error);
      setPesanError(info.message);
    } finally {
      setMemproses(false);
    }
  }

  return (
    <div className="bg-[#F8FAFA] w-[420px] rounded-[28px] shadow-2xl px-10 py-8 flex flex-col items-center">
      <div className="text-center mb-7">
        <h1 className="text-3xl font-black text-[#0E5C46] tracking-tight">
          u-Cademy
        </h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          Login CBT Internal
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full">
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="Masukkan email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={memproses}
        />
        <Input
          label="Kata sandi"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={memproses}
        />

        {pesanError && (
          <p
            role="alert"
            className="mt-1 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {pesanError}
          </p>
        )}

        <div className="mt-4">
          <Button type="submit" disabled={memproses}>
            {memproses ? "Memproses..." : "Masuk"}
          </Button>
        </div>
      </form>
    </div>
  );
}
