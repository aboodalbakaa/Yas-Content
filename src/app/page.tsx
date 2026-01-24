import Link from 'next/link';
import Navbar from "@/components/navbar";
import { createClient } from "@/utils/supabase/server";
import { ArrowRight } from "lucide-react";
import HeroSection from '@/components/landing/hero-section';

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let role = null;
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    role = profile?.role;
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col">
        <HeroSection user={user} role={role} />
      </main>
    </>
  );
}
